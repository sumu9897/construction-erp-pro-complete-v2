import { useMemo, useState } from "react";
import type { ColumnDef } from "@tanstack/react-table";
import { Building2, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  useClientsQuery,
  useCreateClientMutation,
  useDeleteClientMutation,
  useUpdateClientMutation,
} from "../features/api/api";
import type { Client } from "../types/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { StatusBadge } from "../components/ui/Badge";
import { LoadingPanel, ErrorPanel } from "../components/ui/State";
const empty = {
  clientType: "Corporate",
  companyName: "",
  contactPerson: "",
  phone: "",
  email: "",
  city: "Dhaka",
  status: "Active",
};
export function ClientsPage() {
  const [search, setSearch] = useState("");
  const [open, setOpen] = useState(false);
  const [editing, setEditing] = useState<Client | null>(null);
  const { data, isLoading, isError } = useClientsQuery({ search });
  const [create, { isLoading: creating }] = useCreateClientMutation();
  const [update, { isLoading: updating }] = useUpdateClientMutation();
  const [remove] = useDeleteClientMutation();
  const [form, setForm] = useState(empty);
  const startEdit = (c: Client) => {
    setEditing(c);
    setOpen(true);
    setForm({
      clientType: c.clientType,
      companyName: c.companyName,
      contactPerson: c.contactPerson || "",
      phone: c.phone || "",
      email: c.email || "",
      city: c.city || "",
      status: c.status,
    });
  };
  const cols = useMemo<ColumnDef<Client>[]>(
    () => [
      {
        header: "Client",
        cell: ({ row }) => (
          <div>
            <div className="font-semibold text-slate-900">
              {row.original.companyName}
            </div>
            <div className="text-xs text-slate-500">
              {row.original.clientCode}
            </div>
          </div>
        ),
      },
      { header: "Type", accessorKey: "clientType" },
      {
        header: "Contact",
        cell: ({ row }) => (
          <div>
            <div>{row.original.contactPerson || "—"}</div>
            <div className="text-xs text-slate-400">
              {row.original.phone || row.original.email || ""}
            </div>
          </div>
        ),
      },
      { header: "City", accessorKey: "city" },
      {
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button variant="ghost" onClick={() => startEdit(row.original)}>
              <Pencil size={14} />
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                window.confirm(`Archive ${row.original.companyName}?`) &&
                remove(row.original._id)
              }
            >
              <Trash2 size={14} />
            </Button>
          </div>
        ),
      },
    ],
    [],
  );
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (editing) await update({ id: editing._id, body: form }).unwrap();
    else await create(form).unwrap();
    setOpen(false);
    setEditing(null);
    setForm(empty);
  };
  if (isLoading) return <LoadingPanel />;
  if (isError) return <ErrorPanel />;
  return (
    <div>
      <PageHeader
        eyebrow="CRM & contracts"
        title="Clients"
        description="Corporate, company, government, developer and individual clients with full create/read/update/archive operations."
        actions={
          <Button
            onClick={() => {
              setOpen((v) => !v);
              setEditing(null);
              setForm(empty);
            }}
          >
            <Plus size={17} />
            {open ? "Close form" : "Add Client"}
          </Button>
        }
      />
      {open && (
        <Card className="mb-5">
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
              <label className="text-xs font-semibold text-slate-600">
                Client type
                <select
                  className="input-basic"
                  value={form.clientType}
                  onChange={(e) =>
                    setForm({ ...form, clientType: e.target.value })
                  }
                >
                  {[
                    "Corporate",
                    "Company",
                    "Individual",
                    "Government",
                    "Developer",
                    "Real Estate",
                    "Other",
                  ].map((v) => (
                    <option key={v}>{v}</option>
                  ))}
                </select>
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Company / client name
                <input
                  required
                  className="input-basic"
                  value={form.companyName}
                  onChange={(e) =>
                    setForm({ ...form, companyName: e.target.value })
                  }
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Contact person
                <input
                  className="input-basic"
                  value={form.contactPerson}
                  onChange={(e) =>
                    setForm({ ...form, contactPerson: e.target.value })
                  }
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Phone
                <input
                  className="input-basic"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Email
                <input
                  type="email"
                  className="input-basic"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                City
                <input
                  className="input-basic"
                  value={form.city}
                  onChange={(e) => setForm({ ...form, city: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold text-slate-600">
                Status
                <select
                  className="input-basic"
                  value={form.status}
                  onChange={(e) => setForm({ ...form, status: e.target.value })}
                >
                  <option>Active</option>
                  <option>Inactive</option>
                </select>
              </label>
              <div className="md:col-span-3 flex justify-end">
                <Button disabled={creating || updating}>
                  {editing ? "Save Changes" : "Create Client"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Building2 size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">Client register</div>
              <div className="text-xs text-slate-500">
                Auto-numbered master records with soft archive
              </div>
            </div>
          </div>
          <div className="flex w-72 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search size={16} className="text-slate-400" />
            <input
              className="w-full text-sm outline-none"
              placeholder="Search clients…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable data={data?.data ?? []} columns={cols} />
        </CardContent>
      </Card>
    </div>
  );
}
