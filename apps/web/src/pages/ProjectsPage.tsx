import { useMemo, useState } from "react";
import { Link } from "react-router-dom";
import type { ColumnDef } from "@tanstack/react-table";
import { MapPin, Pencil, Plus, Search, Trash2 } from "lucide-react";
import {
  useClientsQuery,
  useCreateProjectMutation,
  useDeleteProjectMutation,
  useProjectsQuery,
  useUpdateProjectMutation,
} from "../features/api/api";
import type { Project } from "../types/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Button } from "../components/ui/Button";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { DataTable } from "../components/ui/DataTable";
import { StatusBadge } from "../components/ui/Badge";
import { Progress } from "../components/ui/Progress";
import { LoadingPanel, ErrorPanel } from "../components/ui/State";
import { money, pct, shortDate } from "../utils/format";
const blank = {
  clientId: "",
  projectName: "",
  projectType: "Residential",
  location: "",
  startDate: "",
  plannedEndDate: "",
  contractValue: "0",
  originalBudget: "0",
  status: "Planning",
  priority: "Medium",
};
export function ProjectsPage() {
  const [search, setSearch] = useState("");
  const [show, setShow] = useState(false);
  const [editing, setEditing] = useState<Project | null>(null);
  const { data, isLoading, isError } = useProjectsQuery({ search });
  const clients = useClientsQuery({ page: 1 });
  const [createProject, { isLoading: isCreating }] = useCreateProjectMutation();
  const [updateProject, { isLoading: isUpdating }] = useUpdateProjectMutation();
  const [deleteProject] = useDeleteProjectMutation();
  const [form, setForm] = useState(blank);
  const edit = (p: Project) => {
    setEditing(p);
    setShow(true);
    setForm({
      clientId:
        typeof p.clientId === "object" ? p.clientId._id : String(p.clientId),
      projectName: p.projectName,
      projectType: p.projectType || "Residential",
      location: p.location || "",
      startDate: p.startDate?.slice(0, 10) || "",
      plannedEndDate: p.plannedEndDate?.slice(0, 10) || "",
      contractValue: String(p.contractValue || 0),
      originalBudget: String(p.originalBudget || 0),
      status: p.status,
      priority: p.priority || "Medium",
    });
  };
  const columns = useMemo<ColumnDef<Project>[]>(
    () => [
      {
        header: "Project",
        cell: ({ row }) => (
          <div>
            <Link
              to={`/projects/${row.original._id}/overview`}
              className="font-semibold text-slate-900 hover:text-teal"
            >
              {row.original.projectName}
            </Link>
            <div className="mt-1 text-xs text-slate-500">
              {row.original.projectCode}
            </div>
          </div>
        ),
      },
      {
        header: "Client",
        cell: ({ row }) => (
          <span>
            {typeof row.original.clientId === "object"
              ? row.original.clientId.companyName
              : "—"}
          </span>
        ),
      },
      {
        header: "Location",
        cell: ({ row }) => (
          <span className="flex items-center gap-1.5">
            <MapPin size={14} className="text-slate-400" />
            {row.original.location || "—"}
          </span>
        ),
      },
      {
        header: "Schedule",
        cell: ({ row }) => (
          <div>
            <div>{shortDate(row.original.startDate)}</div>
            <div className="text-xs text-slate-400">
              to {shortDate(row.original.plannedEndDate)}
            </div>
          </div>
        ),
      },
      {
        header: "Progress",
        cell: ({ row }) => (
          <div className="w-32">
            <div className="mb-1 flex justify-between text-xs">
              <span className="text-slate-500">Actual</span>
              <b>{pct(row.original.progressPercentage)}</b>
            </div>
            <Progress value={row.original.progressPercentage} />
          </div>
        ),
      },
      {
        header: "Contract",
        cell: ({ row }) => <b>{money(row.original.contractValue)}</b>,
      },
      {
        header: "Status",
        cell: ({ row }) => <StatusBadge status={row.original.status} />,
      },
      {
        header: "Actions",
        cell: ({ row }) => (
          <div className="flex gap-1">
            <Button variant="ghost" onClick={() => edit(row.original)}>
              <Pencil size={14} />
            </Button>
            <Button
              variant="ghost"
              onClick={() =>
                window.confirm(`Archive ${row.original.projectName}?`) &&
                deleteProject(row.original._id)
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
    const body = {
      clientId: form.clientId,
      projectName: form.projectName,
      projectType: form.projectType,
      location: form.location,
      startDate: form.startDate || undefined,
      plannedEndDate: form.plannedEndDate || undefined,
      contractValue: Number(form.contractValue),
      originalBudget: Number(form.originalBudget),
      status: form.status,
      priority: form.priority,
    };
    if (editing) await updateProject({ id: editing._id, body }).unwrap();
    else await createProject(body).unwrap();
    setShow(false);
    setEditing(null);
    setForm(blank);
  };
  if (isLoading) return <LoadingPanel />;
  if (isError) return <ErrorPanel />;
  return (
    <div>
      <PageHeader
        eyebrow="Portfolio"
        title="Projects"
        description="Manage project delivery, finance, team access and historical site activity from one workspace."
        actions={
          <Button
            onClick={() => {
              setShow((v) => !v);
              setEditing(null);
              setForm(blank);
            }}
          >
            <Plus size={17} />
            {show ? "Close form" : "Create Project"}
          </Button>
        }
      />
      {show && (
        <Card className="mb-5">
          <CardContent>
            <form
              onSubmit={submit}
              className="grid gap-4 md:grid-cols-2 xl:grid-cols-4"
            >
              <Field label="Client">
                <select
                  value={form.clientId}
                  onChange={(e) =>
                    setForm({ ...form, clientId: e.target.value })
                  }
                  required
                  className="input-basic"
                >
                  <option value="">Select client</option>
                  {clients.data?.data?.map((c) => (
                    <option key={c._id} value={c._id}>
                      {c.companyName}
                    </option>
                  ))}
                </select>
              </Field>
              <Field label="Project name">
                <input
                  required
                  className="input-basic"
                  value={form.projectName}
                  onChange={(e) =>
                    setForm({ ...form, projectName: e.target.value })
                  }
                />
              </Field>
              <Field label="Project type">
                <input
                  className="input-basic"
                  value={form.projectType}
                  onChange={(e) =>
                    setForm({ ...form, projectType: e.target.value })
                  }
                />
              </Field>
              <Field label="Location">
                <input
                  className="input-basic"
                  value={form.location}
                  onChange={(e) =>
                    setForm({ ...form, location: e.target.value })
                  }
                />
              </Field>
              <Field label="Start date">
                <input
                  type="date"
                  className="input-basic"
                  value={form.startDate}
                  onChange={(e) =>
                    setForm({ ...form, startDate: e.target.value })
                  }
                />
              </Field>
              <Field label="Planned end">
                <input
                  type="date"
                  className="input-basic"
                  value={form.plannedEndDate}
                  onChange={(e) =>
                    setForm({ ...form, plannedEndDate: e.target.value })
                  }
                />
              </Field>
              <Field label="Contract value">
                <input
                  type="number"
                  className="input-basic"
                  value={form.contractValue}
                  onChange={(e) =>
                    setForm({ ...form, contractValue: e.target.value })
                  }
                />
              </Field>
              <Field label="Budget">
                <input
                  type="number"
                  className="input-basic"
                  value={form.originalBudget}
                  onChange={(e) =>
                    setForm({ ...form, originalBudget: e.target.value })
                  }
                />
              </Field>
              {editing && (
                <>
                  <Field label="Status">
                    <select
                      className="input-basic"
                      value={form.status}
                      onChange={(e) =>
                        setForm({ ...form, status: e.target.value })
                      }
                    >
                      {[
                        "Planning",
                        "Not Started",
                        "Running",
                        "On Hold",
                        "Delayed",
                        "Completed",
                        "Cancelled",
                      ].map((x) => (
                        <option key={x}>{x}</option>
                      ))}
                    </select>
                  </Field>
                  <Field label="Priority">
                    <select
                      className="input-basic"
                      value={form.priority}
                      onChange={(e) =>
                        setForm({ ...form, priority: e.target.value })
                      }
                    >
                      <option>Low</option>
                      <option>Medium</option>
                      <option>High</option>
                      <option>Critical</option>
                    </select>
                  </Field>
                </>
              )}
              <div className="xl:col-span-4 flex justify-end">
                <Button disabled={isCreating || isUpdating}>
                  {editing ? "Save project" : "Create project"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div>
            <div className="font-semibold">Project portfolio</div>
            <div className="text-xs text-slate-500">
              Server-side searchable, indexed project records
            </div>
          </div>
          <div className="flex w-72 items-center gap-2 rounded-xl border border-slate-200 px-3 py-2">
            <Search size={16} />
            <input
              className="w-full text-sm outline-none"
              placeholder="Search projects…"
              value={search}
              onChange={(e) => setSearch(e.target.value)}
            />
          </div>
        </CardHeader>
        <CardContent className="p-0">
          <DataTable data={data?.data ?? []} columns={columns} />
        </CardContent>
      </Card>
    </div>
  );
}
function Field({
  label,
  children,
}: {
  label: string;
  children: React.ReactNode;
}) {
  return (
    <label className="text-xs font-semibold text-slate-600">
      {label}
      {children}
    </label>
  );
}
