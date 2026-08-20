import { useMemo, useState } from "react";
import {
  CheckCircle2,
  Clock3,
  KeyRound,
  Plus,
  Save,
  Shield,
  ShieldCheck,
  Trash2,
  UserRoundCheck,
  Users,
} from "lucide-react";
import {
  useAdminResetPasswordMutation,
  useCreateUserMutation,
  useDeleteUserMutation,
  useUpdateUserMutation,
  useUsersQuery,
} from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { LoadingPanel, ErrorPanel, EmptyState } from "../components/ui/State";

const ROLES = [
  "Super Admin",
  "Admin",
  "Project Manager",
  "Site Engineer",
  "Site Supervisor",
  "Accountant",
  "Store Manager",
  "Purchase Manager",
  "HR",
  "Viewer",
];

const ACCESS_STATUSES = ["Pending", "Approved", "Suspended", "Rejected"] as const;

const ROLE_SUMMARIES: Record<string, string> = {
  "Super Admin": "Full system ownership and unrestricted administration.",
  Admin: "Organization-wide operational and administration access.",
  "Project Manager": "Project delivery, BOQ, work, documents and team coordination.",
  "Site Engineer": "Site execution, measurement, work updates and project documents.",
  "Site Supervisor": "Field work updates, labor visibility and site documentation.",
  Accountant: "Billing, payments, expenses, advances, retention and reports.",
  "Store Manager": "Materials, warehouses and stock transactions.",
  "Purchase Manager": "Purchasing, suppliers, materials and warehouse visibility.",
  HR: "Labor, users visibility and subcontractor information.",
  Viewer: "Read-only project, report and document access within assigned scope.",
};

export function UsersPage() {
  const q = useUsersQuery();
  const [create, { isLoading: creating }] = useCreateUserMutation();
  const [update] = useUpdateUserMutation();
  const [remove] = useDeleteUserMutation();
  const [reset] = useAdminResetPasswordMutation();
  const [open, setOpen] = useState(false);
  const [form, setForm] = useState({
    name: "",
    email: "",
    password: "ChangeMe@123",
    role: "Viewer",
    accessStatus: "Approved",
    profession: "",
    department: "",
    contribution: "",
    allProjects: false,
  });

  const users = q.data?.data ?? [];
  const summary = useMemo(
    () => ({
      pending: users.filter((u: any) => (u.accessStatus ?? "Approved") === "Pending").length,
      approved: users.filter((u: any) => (u.accessStatus ?? "Approved") === "Approved" && u.isActive !== false).length,
      restricted: users.filter((u: any) => ["Suspended", "Rejected"].includes(u.accessStatus) || u.isActive === false).length,
    }),
    [users],
  );

  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;

  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create(form).unwrap();
    setOpen(false);
    setForm({ ...form, name: "", email: "", profession: "", department: "", contribution: "", password: "ChangeMe@123" });
  };

  const resetPassword = async (u: any) => {
    const password = window.prompt(`New password for ${u.name}`, "ChangeMe@123");
    if (password && password.length >= 10) await reset({ id: u._id, password }).unwrap();
  };

  return (
    <div>
      <PageHeader
        eyebrow="Identity & access management"
        title="Users, Roles & Approval"
        description="Public registrations remain blocked from ERP data until an administrator reviews the profile, assigns a role and approves access. Project-specific responsibilities are managed from each Project → Team tab."
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            <Plus size={16} />
            Add authorized user
          </Button>
        }
      />

      <div className="mb-5 grid gap-3 md:grid-cols-3">
        <SummaryCard icon={Clock3} label="Awaiting review" value={summary.pending} note="Registered, no ERP access" />
        <SummaryCard icon={UserRoundCheck} label="Approved users" value={summary.approved} note="Authorized accounts" />
        <SummaryCard icon={ShieldCheck} label="Restricted" value={summary.restricted} note="Suspended, rejected or inactive" />
      </div>

      {open && (
        <Card className="mb-5">
          <CardHeader>
            <div>
              <div className="font-semibold">Create an authorized account</div>
              <div className="text-xs text-slate-500">For staff you trust, administrators can create and approve the account directly.</div>
            </div>
          </CardHeader>
          <CardContent>
            <form onSubmit={submit} className="grid gap-4 md:grid-cols-2 lg:grid-cols-4">
              <Field label="Name"><input required className="input-basic" value={form.name} onChange={(e) => setForm({ ...form, name: e.target.value })} /></Field>
              <Field label="Email"><input required type="email" className="input-basic" value={form.email} onChange={(e) => setForm({ ...form, email: e.target.value })} /></Field>
              <Field label="Profession / job title"><input className="input-basic" value={form.profession} onChange={(e) => setForm({ ...form, profession: e.target.value })} placeholder="Site Engineer" /></Field>
              <Field label="Department"><input className="input-basic" value={form.department} onChange={(e) => setForm({ ...form, department: e.target.value })} placeholder="Engineering" /></Field>
              <Field label="Temporary password"><input required minLength={10} className="input-basic" value={form.password} onChange={(e) => setForm({ ...form, password: e.target.value })} /></Field>
              <Field label="Organization role">
                <select className="input-basic" value={form.role} onChange={(e) => setForm({ ...form, role: e.target.value })}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
              </Field>
              <Field label="Access status">
                <select className="input-basic" value={form.accessStatus} onChange={(e) => setForm({ ...form, accessStatus: e.target.value })}>{ACCESS_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
              </Field>
              <label className="flex items-end gap-2 pb-3 text-sm font-semibold"><input type="checkbox" checked={form.allProjects} onChange={(e) => setForm({ ...form, allProjects: e.target.checked })} />All projects</label>
              <div className="md:col-span-2 lg:col-span-4">
                <Field label="Responsibility / contribution note"><textarea rows={2} className="input-basic h-auto py-3" value={form.contribution} onChange={(e) => setForm({ ...form, contribution: e.target.value })} placeholder="Describe the person's expected responsibility." /></Field>
              </div>
              <div className="md:col-span-2 lg:col-span-4"><Button disabled={creating}>{creating ? "Creating…" : "Create authorized user"}</Button></div>
            </form>
          </CardContent>
        </Card>
      )}

      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">Access directory</div>
              <div className="text-xs text-slate-500">Review registrations, define professional responsibility, approve access and control organization-level scope.</div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {users.length ? (
            <div className="divide-y divide-slate-100">
              {users.map((u: any) => (
                <UserRow
                  key={u._id}
                  user={u}
                  onSave={(body) => update({ id: u._id, body }).unwrap()}
                  onDelete={() => window.confirm(`Deactivate ${u.name}?`) && remove(u._id).unwrap()}
                  onReset={() => resetPassword(u)}
                />
              ))}
            </div>
          ) : (
            <div className="p-5"><EmptyState /></div>
          )}
        </CardContent>
      </Card>
    </div>
  );
}

function UserRow({ user, onSave, onDelete, onReset }: { user: any; onSave: (b: any) => Promise<unknown>; onDelete: () => unknown; onReset: () => unknown }) {
  const [role, setRole] = useState(user.role || "Viewer");
  const [accessStatus, setAccessStatus] = useState(user.accessStatus ?? "Approved");
  const [allProjects, setAll] = useState(Boolean(user.allProjects));
  const [profession, setProfession] = useState(user.profession ?? "");
  const [department, setDepartment] = useState(user.department ?? "");
  const [contribution, setContribution] = useState(user.contribution ?? "");
  const [saving, setSaving] = useState(false);
  const assignmentCount = user.projectAssignments?.length || user.projectIds?.length || 0;

  const save = async () => {
    setSaving(true);
    try {
      await onSave({ role, accessStatus, allProjects, profession, department, contribution });
    } finally {
      setSaving(false);
    }
  };

  const statusClass = accessStatus === "Approved" ? "bg-emerald-50 text-emerald-700" : accessStatus === "Pending" ? "bg-amber-50 text-amber-700" : "bg-red-50 text-red-700";

  return (
    <div className={`p-5 ${accessStatus === "Pending" ? "bg-amber-50/30" : ""}`}>
      <div className="grid gap-5 xl:grid-cols-[1.15fr_1fr_1fr_1fr_auto] xl:items-start">
        <div>
          <div className="flex flex-wrap items-center gap-2">
            <div className="font-semibold text-slate-900">{user.name}</div>
            <span className={`rounded-full px-2 py-1 text-[10px] font-bold uppercase tracking-wide ${statusClass}`}>{accessStatus}</span>
            {user.isActive === false && <span className="rounded-full bg-slate-100 px-2 py-1 text-[10px] font-bold uppercase text-slate-500">Inactive</span>}
          </div>
          <div className="mt-1 text-sm text-slate-500">{user.email}</div>
          <div className="mt-3 text-xs leading-5 text-slate-500">
            <Shield size={13} className="mr-1 inline" />
            {allProjects ? "Organization-wide project scope" : `${assignmentCount} project assignment${assignmentCount === 1 ? "" : "s"}`}
          </div>
        </div>

        <div className="space-y-3">
          <Field label="Role">
            <select className="input-basic" value={role} onChange={(e) => setRole(e.target.value)}>{ROLES.map((r) => <option key={r}>{r}</option>)}</select>
          </Field>
          <p className="text-[11px] leading-4 text-slate-400">{ROLE_SUMMARIES[role]}</p>
        </div>

        <div className="space-y-3">
          <Field label="Profession / title"><input className="input-basic" value={profession} onChange={(e) => setProfession(e.target.value)} placeholder="Not provided" /></Field>
          <Field label="Department"><input className="input-basic" value={department} onChange={(e) => setDepartment(e.target.value)} placeholder="Not provided" /></Field>
        </div>

        <div className="space-y-3">
          <Field label="Access decision">
            <select className="input-basic" value={accessStatus} onChange={(e) => setAccessStatus(e.target.value)}>{ACCESS_STATUSES.map((s) => <option key={s}>{s}</option>)}</select>
          </Field>
          <label className="flex items-center gap-2 text-xs font-semibold text-slate-600"><input type="checkbox" checked={allProjects} onChange={(e) => setAll(e.target.checked)} />Grant all-project access</label>
        </div>

        <div className="flex gap-1 xl:justify-end">
          <Button variant="ghost" title="Save access profile" disabled={saving} onClick={save}>{accessStatus === "Pending" ? <CheckCircle2 size={16} /> : <Save size={16} />}</Button>
          <Button variant="ghost" title="Reset password" onClick={onReset}><KeyRound size={15} /></Button>
          <Button variant="ghost" title="Deactivate user" onClick={onDelete}><Trash2 size={15} /></Button>
        </div>
      </div>

      <div className="mt-4 rounded-xl border border-slate-100 bg-slate-50/70 p-3">
        <label className="text-[11px] font-bold uppercase tracking-wide text-slate-500">Responsibility / contribution</label>
        <textarea className="mt-2 min-h-16 w-full resize-y bg-transparent text-sm leading-5 text-slate-700 outline-none" value={contribution} onChange={(e) => setContribution(e.target.value)} placeholder="No responsibility note provided. Add what this person is expected to contribute." />
      </div>
    </div>
  );
}

function SummaryCard({ icon: Icon, label, value, note }: { icon: any; label: string; value: number; note: string }) {
  return <Card><CardContent className="flex items-center gap-4 p-4"><div className="grid h-10 w-10 place-items-center rounded-xl bg-slate-100 text-slate-600"><Icon size={18} /></div><div><div className="text-2xl font-bold text-slate-900">{value}</div><div className="text-xs font-semibold text-slate-700">{label}</div><div className="text-[11px] text-slate-400">{note}</div></div></CardContent></Card>;
}

function Field({ label, children }: { label: string; children: React.ReactNode }) {
  return <label className="block text-xs font-semibold text-slate-600">{label}{children}</label>;
}
