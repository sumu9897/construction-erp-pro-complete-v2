import { useEffect, useState } from "react";
import {
  Activity,
  Building2,
  Pencil,
  Plus,
  Save,
  Settings2,
  Trash2,
} from "lucide-react";
import {
  useActivityTemplatesQuery,
  useCreateActivityTemplateMutation,
  useDeleteActivityTemplateMutation,
  useOrganizationQuery,
  useUpdateActivityTemplateMutation,
  useUpdateOrganizationMutation,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { LoadingPanel, ErrorPanel } from "../components/ui/State";
export function SettingsPage() {
  const org = useOrganizationQuery();
  const templates = useActivityTemplatesQuery();
  const [updateOrg, { isLoading: savingOrg }] = useUpdateOrganizationMutation();
  const [createTemplate] = useCreateActivityTemplateMutation();
  const [updateTemplate] = useUpdateActivityTemplateMutation();
  const [deleteTemplate] = useDeleteActivityTemplateMutation();
  const [editing, setEditing] = useState(false);
  const [form, setForm] = useState<any>({
    name: "",
    code: "",
    currency: "BDT",
    timezone: "Asia/Dhaka",
    retentionDefault: 5,
    advanceDefault: 10,
    address: "",
    phone: "",
    email: "",
    website: "",
  });
  useEffect(() => {
    if (org.data?.data) setForm({ ...form, ...org.data.data });
  }, [org.data]);
  if (org.isLoading) return <LoadingPanel />;
  if (org.isError) return <ErrorPanel />;
  const save = async () => {
    await updateOrg(form).unwrap();
    setEditing(false);
  };
  const addTemplate = async () => {
    const name = window.prompt("Activity template name");
    if (!name) return;
    const category = window.prompt("Category", "Civil") || "General";
    await createTemplate({
      name,
      category,
      sequence: (templates.data?.data.length || 0) + 1,
      defaultDurationDays: 1,
      defaultUnit: "LS",
    }).unwrap();
  };
  const editTemplate = async (t: any) => {
    const name = window.prompt("Template name", t.name);
    if (name) await updateTemplate({ id: t._id, body: { name } });
  };
  return (
    <div>
      <PageHeader
        eyebrow="Configuration"
        title="Organization Settings"
        description="Business defaults, numbering boundaries and activity templates remain configurable rather than hard-coded."
      />
      <div className="grid gap-4 xl:grid-cols-[.9fr_1.1fr]">
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Building2 size={18} />
              <div>
                <div className="font-semibold">Company profile</div>
                <div className="text-xs text-slate-500">
                  Organization-wide defaults
                </div>
              </div>
            </div>
            <Button
              variant="secondary"
              onClick={() => (editing ? save() : setEditing(true))}
              disabled={savingOrg}
            >
              {editing ? (
                <>
                  <Save size={15} />
                  Save
                </>
              ) : (
                <>
                  <Pencil size={15} />
                  Edit
                </>
              )}
            </Button>
          </CardHeader>
          <CardContent>
            {editing ? (
              <div className="grid gap-3 md:grid-cols-2">
                <F label="Organization">
                  <input
                    className="input-basic"
                    value={form.name || ""}
                    onChange={(e) => setForm({ ...form, name: e.target.value })}
                  />
                </F>
                <F label="Code">
                  <input
                    className="input-basic"
                    value={form.code || ""}
                    onChange={(e) => setForm({ ...form, code: e.target.value })}
                  />
                </F>
                <F label="Currency">
                  <input
                    className="input-basic"
                    value={form.currency || ""}
                    onChange={(e) =>
                      setForm({ ...form, currency: e.target.value })
                    }
                  />
                </F>
                <F label="Timezone">
                  <input
                    className="input-basic"
                    value={form.timezone || ""}
                    onChange={(e) =>
                      setForm({ ...form, timezone: e.target.value })
                    }
                  />
                </F>
                <F label="Retention %">
                  <input
                    type="number"
                    className="input-basic"
                    value={form.retentionDefault ?? 5}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        retentionDefault: Number(e.target.value),
                      })
                    }
                  />
                </F>
                <F label="Advance %">
                  <input
                    type="number"
                    className="input-basic"
                    value={form.advanceDefault ?? 10}
                    onChange={(e) =>
                      setForm({
                        ...form,
                        advanceDefault: Number(e.target.value),
                      })
                    }
                  />
                </F>
                <F label="Phone">
                  <input
                    className="input-basic"
                    value={form.phone || ""}
                    onChange={(e) =>
                      setForm({ ...form, phone: e.target.value })
                    }
                  />
                </F>
                <F label="Email">
                  <input
                    className="input-basic"
                    value={form.email || ""}
                    onChange={(e) =>
                      setForm({ ...form, email: e.target.value })
                    }
                  />
                </F>
                <F label="Address">
                  <input
                    className="input-basic"
                    value={form.address || ""}
                    onChange={(e) =>
                      setForm({ ...form, address: e.target.value })
                    }
                  />
                </F>
                <F label="Website">
                  <input
                    className="input-basic"
                    value={form.website || ""}
                    onChange={(e) =>
                      setForm({ ...form, website: e.target.value })
                    }
                  />
                </F>
              </div>
            ) : (
              <div className="space-y-3">
                {[
                  ["Organization", form.name || "—"],
                  ["Code", form.code || "—"],
                  ["Currency", form.currency || "BDT"],
                  ["Timezone", form.timezone || "Asia/Dhaka"],
                  ["Default retention", `${form.retentionDefault ?? 5}%`],
                  ["Default advance", `${form.advanceDefault ?? 10}%`],
                ].map(([k, v]) => (
                  <div
                    key={k}
                    className="flex justify-between rounded-xl bg-slate-50 px-3 py-3 text-sm"
                  >
                    <span className="text-slate-500">{k}</span>
                    <b>{v}</b>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
        <Card>
          <CardHeader>
            <div className="flex items-center gap-3">
              <Activity size={18} />
              <div>
                <div className="font-semibold">Activity templates</div>
                <div className="text-xs text-slate-500">
                  Admin-configurable construction sequence
                </div>
              </div>
            </div>
            <Button variant="secondary" onClick={addTemplate}>
              <Plus size={15} />
              Add
            </Button>
          </CardHeader>
          <CardContent>
            <div className="grid gap-2 md:grid-cols-2">
              {templates.data?.data.map((t: any) => (
                <div
                  key={t._id}
                  className="rounded-xl border border-slate-200 p-3"
                >
                  <div className="flex items-start justify-between gap-2">
                    <div>
                      <div className="text-sm font-semibold">
                        {t.sequence}. {t.name}
                      </div>
                      <div className="mt-1 text-xs text-slate-500">
                        {t.category || "General"} ·{" "}
                        {t.defaultDurationDays || "—"} day ·{" "}
                        {t.defaultUnit || "—"}
                      </div>
                    </div>
                    <div className="flex">
                      <Button variant="ghost" onClick={() => editTemplate(t)}>
                        <Pencil size={14} />
                      </Button>
                      <Button
                        variant="ghost"
                        onClick={() =>
                          window.confirm("Deactivate this template?") &&
                          deleteTemplate(t._id)
                        }
                      >
                        <Trash2 size={14} />
                      </Button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </CardContent>
        </Card>
      </div>
      <Card className="mt-4">
        <CardHeader>
          <div className="flex items-center gap-3">
            <Settings2 size={18} />
            <div>
              <div className="font-semibold">
                Financial configuration safety
              </div>
              <div className="text-xs text-slate-500">
                Only authorized admin roles can change organization-wide
                defaults.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <p className="text-sm leading-6 text-slate-600">
            Project users cannot bypass backend rules by changing browser
            values. Advance, retention, BOQ quantity, payment and stock controls
            are revalidated on the API.
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
function F({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <label className="text-xs font-semibold text-slate-600">
      {label}
      {children}
    </label>
  );
}
