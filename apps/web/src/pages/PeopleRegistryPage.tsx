import { useState } from "react";
import { HardHat, Plus, Trash2, Users } from "lucide-react";
import {
  useCreateEmployeeMutation,
  useCreateSubcontractorMutation,
  useDeleteEmployeeMutation,
  useDeleteSubcontractorMutation,
  useEmployeesQuery,
  useSubcontractorsQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";
export function PeopleRegistryPage({
  mode,
}: {
  mode: "employees" | "subcontractors";
}) {
  const employees = useEmployeesQuery(undefined, {
    skip: mode !== "employees",
  });
  const subs = useSubcontractorsQuery(undefined, {
    skip: mode !== "subcontractors",
  });
  const [createEmp, { isLoading: ce }] = useCreateEmployeeMutation();
  const [createSub, { isLoading: cs }] = useCreateSubcontractorMutation();
  const [delEmp] = useDeleteEmployeeMutation();
  const [delSub] = useDeleteSubcontractorMutation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    phone: "",
    email: "",
    designation: "Site Worker",
    dailyWage: "800",
    company: "",
    workType: "Civil",
  });
  const q = mode === "employees" ? employees : subs;
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (mode === "employees")
      await createEmp({
        name: form.name,
        phone: form.phone,
        email: form.email,
        designation: form.designation,
        dailyWage: Number(form.dailyWage),
        type: "Worker",
      }).unwrap();
    else
      await createSub({
        name: form.name,
        phone: form.phone,
        company: form.company,
        workType: form.workType,
      }).unwrap();
    setOpen(false);
    setForm({ ...form, name: "", phone: "", email: "" });
  };
  const title = mode === "employees" ? "Employees & Workers" : "Subcontractors";
  return (
    <div>
      <PageHeader
        eyebrow="People & delivery partners"
        title={title}
        description={
          mode === "employees"
            ? "Employee and worker master records for labor costing."
            : "Subcontractor master records for project work and billing."
        }
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            <Plus size={16} />
            Add {mode === "employees" ? "employee" : "subcontractor"}
          </Button>
        }
      />
      {open && (
        <Card className="mb-5">
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-3">
              <label className="text-xs font-semibold">
                Name
                <input
                  required
                  className="input-basic"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </label>
              <label className="text-xs font-semibold">
                Phone
                <input
                  className="input-basic"
                  value={form.phone}
                  onChange={(e) => setForm({ ...form, phone: e.target.value })}
                />
              </label>
              {mode === "employees" ? (
                <>
                  <label className="text-xs font-semibold">
                    Email
                    <input
                      type="email"
                      className="input-basic"
                      value={form.email}
                      onChange={(e) =>
                        setForm({ ...form, email: e.target.value })
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Designation
                    <input
                      className="input-basic"
                      value={form.designation}
                      onChange={(e) =>
                        setForm({ ...form, designation: e.target.value })
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Daily wage
                    <input
                      type="number"
                      className="input-basic"
                      value={form.dailyWage}
                      onChange={(e) =>
                        setForm({ ...form, dailyWage: e.target.value })
                      }
                    />
                  </label>
                </>
              ) : (
                <>
                  <label className="text-xs font-semibold">
                    Company
                    <input
                      className="input-basic"
                      value={form.company}
                      onChange={(e) =>
                        setForm({ ...form, company: e.target.value })
                      }
                    />
                  </label>
                  <label className="text-xs font-semibold">
                    Work type
                    <input
                      className="input-basic"
                      value={form.workType}
                      onChange={(e) =>
                        setForm({ ...form, workType: e.target.value })
                      }
                    />
                  </label>
                </>
              )}
              <div className="flex items-end">
                <Button disabled={ce || cs}>Save</Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-2">
            {mode === "employees" ? <Users size={18} /> : <HardHat size={18} />}
            <b>{title} register</b>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {q.data?.data.length ? (
            <div className="divide-y divide-slate-100">
              {q.data.data.map((r: any) => (
                <div
                  key={r._id}
                  className="grid gap-3 px-5 py-4 md:grid-cols-[1fr_1fr_1fr_auto] md:items-center"
                >
                  <div>
                    <b>{r.name}</b>
                    <div className="text-xs text-slate-400">
                      {r.employeeCode || r.subcontractorCode}
                    </div>
                  </div>
                  <div className="text-sm text-slate-600">
                    {mode === "employees" ? r.designation : r.company || "—"}
                  </div>
                  <div className="text-sm text-slate-600">{r.phone || "—"}</div>
                  <Button
                    variant="ghost"
                    onClick={() =>
                      window.confirm("Archive this record?") &&
                      (mode === "employees" ? delEmp(r._id) : delSub(r._id))
                    }
                  >
                    <Trash2 size={15} />
                  </Button>
                </div>
              ))}
            </div>
          ) : (
            <div className="p-5">
              <EmptyState />
            </div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}
