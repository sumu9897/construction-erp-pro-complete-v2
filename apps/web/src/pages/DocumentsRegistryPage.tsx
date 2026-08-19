import { useState } from "react";
import { ExternalLink, FileText, Plus, Trash2 } from "lucide-react";
import {
  useAllDocumentsQuery,
  useCreateDocumentMutation,
  useDeleteDocumentMutation,
  useProjectsQuery,
  useUpdateDocumentMutation,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
const categories = [
  "Contract",
  "Work Order",
  "BOQ",
  "Drawing",
  "Measurement",
  "Invoice",
  "Payment Receipt",
  "Purchase",
  "Tax/VAT",
  "Photos",
  "Completion Certificate",
  "Other",
];
export function DocumentsRegistryPage() {
  const q = useAllDocumentsQuery();
  const projects = useProjectsQuery({ page: 1, limit: 100 });
  const [create, { isLoading }] = useCreateDocumentMutation();
  const [update] = useUpdateDocumentMutation();
  const [remove] = useDeleteDocumentMutation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    projectId: "",
    category: "Drawing",
    name: "",
    url: "",
    description: "",
  });
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!form.projectId) return;
    await create({
      projectId: form.projectId,
      body: {
        category: form.category,
        name: form.name,
        url: form.url,
        description: form.description,
      },
    }).unwrap();
    setOpen(false);
    setForm({ ...form, name: "", url: "", description: "" });
  };
  return (
    <div>
      <PageHeader
        eyebrow="Document control"
        title="Document Center"
        description="Organization-wide register limited to projects your account can access. Source files should use private Cloudinary/S3 URLs in production."
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            <Plus size={16} />
            Register document
          </Button>
        }
      />
      {open && (
        <Card className="mb-5">
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-2">
              <label className="text-xs font-semibold">
                Project
                <select
                  required
                  className="input-basic"
                  value={form.projectId}
                  onChange={(e) =>
                    setForm({ ...form, projectId: e.target.value })
                  }
                >
                  <option value="">Select project</option>
                  {projects.data?.data.map((p) => (
                    <option key={p._id} value={p._id}>
                      {p.projectCode} · {p.projectName}
                    </option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Category
                <select
                  className="input-basic"
                  value={form.category}
                  onChange={(e) =>
                    setForm({ ...form, category: e.target.value })
                  }
                >
                  {categories.map((c) => (
                    <option key={c}>{c}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold">
                Document name
                <input
                  required
                  className="input-basic"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold">
                Secure file URL
                <input
                  required
                  type="url"
                  className="input-basic"
                  value={form.url}
                  onChange={(e) => setForm({ ...form, url: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold md:col-span-2">
                Description
                <input
                  className="input-basic"
                  value={form.description}
                  onChange={(e) =>
                    setForm({ ...form, description: e.target.value })
                  }
                />
              </label>
              <div className="md:col-span-2">
                <Button disabled={isLoading}>Save document</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            <FileText size={18} />
            <div>
              <b>Authorized document register</b>
              <div className="text-xs text-slate-500">
                Create, read, edit metadata, and archive while preserving audit
                history.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {q.data?.data.length ? (
            <div className="divide-y divide-slate-100">
              {q.data.data.map((d: any) => (
                <div
                  key={d._id}
                  className="grid gap-3 px-5 py-4 lg:grid-cols-[150px_1.4fr_1fr_auto] lg:items-center"
                >
                  <span className="rounded-lg bg-slate-100 px-2 py-1 text-xs font-semibold">
                    {d.category}
                  </span>
                  <div>
                    <b>{d.name}</b>
                    <div className="text-xs text-slate-400">
                      {d.documentCode} · {d.uploadedBy?.name || "ERP user"}
                    </div>
                  </div>
                  <div className="text-xs text-slate-500">
                    {d.projectId?.projectCode} · {d.projectId?.projectName}
                  </div>
                  <div className="flex items-center justify-end gap-2">
                    <a
                      href={d.url}
                      target="_blank"
                      rel="noreferrer"
                      className="inline-flex items-center gap-1 text-xs font-semibold text-teal"
                    >
                      Open <ExternalLink size={13} />
                    </a>
                    <button
                      className="text-xs font-semibold text-slate-600"
                      onClick={async () => {
                        const name = prompt("Document name", d.name);
                        if (!name) return;
                        await update({ id: d._id, body: { name } }).unwrap();
                      }}
                    >
                      Edit
                    </button>
                    <Button
                      variant="ghost"
                      onClick={() =>
                        window.confirm("Archive this document record?") &&
                        remove(d._id)
                      }
                    >
                      <Trash2 size={15} />
                    </Button>
                  </div>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState
                title="No documents"
                description="Register documents against an authorized project."
              />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
