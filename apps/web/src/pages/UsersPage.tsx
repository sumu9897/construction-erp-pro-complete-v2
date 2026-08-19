import { useState } from "react";
import { KeyRound, Plus, Save, Shield, Trash2, Users } from "lucide-react";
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
    allProjects: false,
  });
  if (q.isLoading) return <LoadingPanel />;
  if (q.isError) return <ErrorPanel />;
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    await create(form).unwrap();
    setOpen(false);
    setForm({ ...form, name: "", email: "", password: "ChangeMe@123" });
  };
  const resetPassword = async (u: any) => {
    const password = window.prompt(
      `New password for ${u.name}`,
      "ChangeMe@123",
    );
    if (password && password.length >= 10)
      await reset({ id: u._id, password }).unwrap();
  };
  return (
    <div>
      <PageHeader
        eyebrow="Access control"
        title="Users & Roles"
        description="Organization roles are combined with project-specific multi-role assignments. Passwords and token hashes never leave the API."
        actions={
          <Button onClick={() => setOpen((v) => !v)}>
            <Plus size={16} />
            Create user
          </Button>
        }
      />
      {open && (
        <Card className="mb-5">
          <CardHeader>
            <div>
              <div className="font-semibold">Create authorized user</div>
              <div className="text-xs text-slate-500">
                Project-specific roles can be assigned from each Project → Team
                tab.
              </div>
            </div>
          </CardHeader>
          <CardContent>
            <form
              onSubmit={submit}
              className="grid gap-4 md:grid-cols-2 lg:grid-cols-5"
            >
              <Field label="Name">
                <input
                  required
                  className="input-basic"
                  value={form.name}
                  onChange={(e) => setForm({ ...form, name: e.target.value })}
                />
              </Field>
              <Field label="Email">
                <input
                  required
                  type="email"
                  className="input-basic"
                  value={form.email}
                  onChange={(e) => setForm({ ...form, email: e.target.value })}
                />
              </Field>
              <Field label="Temporary password">
                <input
                  required
                  minLength={10}
                  className="input-basic"
                  value={form.password}
                  onChange={(e) =>
                    setForm({ ...form, password: e.target.value })
                  }
                />
              </Field>
              <Field label="Organization role">
                <select
                  className="input-basic"
                  value={form.role}
                  onChange={(e) => setForm({ ...form, role: e.target.value })}
                >
                  {ROLES.map((r) => (
                    <option key={r}>{r}</option>
                  ))}
                </select>
              </Field>
              <label className="flex items-end gap-2 pb-3 text-sm font-semibold">
                <input
                  type="checkbox"
                  checked={form.allProjects}
                  onChange={(e) =>
                    setForm({ ...form, allProjects: e.target.checked })
                  }
                />
                All projects
              </label>
              <div className="lg:col-span-5">
                <Button disabled={creating}>
                  {creating ? "Creating…" : "Create user"}
                </Button>
              </div>
            </form>
          </CardContent>
        </Card>
      )}
      <Card>
        <CardHeader>
          <div className="flex items-center gap-3">
            <Users size={18} className="text-slate-400" />
            <div>
              <div className="font-semibold">Authorized users</div>
              <div className="text-xs text-slate-500">
                Edit global role, activate/deactivate, reset password, or manage
                project roles.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent className="p-0">
          {q.data?.data.length ? (
            <div className="divide-y divide-slate-100">
              {q.data.data.map((u: any) => (
                <UserRow
                  key={u._id}
                  user={u}
                  onSave={(body) => update({ id: u._id, body })}
                  onDelete={() =>
                    window.confirm(`Deactivate ${u.name}?`) && remove(u._id)
                  }
                  onReset={() => resetPassword(u)}
                />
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
function UserRow({
  user,
  onSave,
  onDelete,
  onReset,
}: {
  user: any;
  onSave: (b: any) => unknown;
  onDelete: () => unknown;
  onReset: () => unknown;
}) {
  const [role, setRole] = useState(user.role);
  const [allProjects, setAll] = useState(Boolean(user.allProjects));
  const assignmentCount =
    user.projectAssignments?.length || user.projectIds?.length || 0;
  return (
    <div className="grid gap-3 px-5 py-4 xl:grid-cols-[1.2fr_1.4fr_220px_140px_160px_auto] xl:items-center">
      <div>
        <div className="font-semibold">{user.name}</div>
        <div
          className={`mt-1 text-xs ${user.isActive === false ? "text-red-500" : "text-emerald-600"}`}
        >
          {user.isActive === false ? "Inactive" : "Active"}
        </div>
      </div>
      <div className="text-sm text-slate-500">{user.email}</div>
      <select
        className="h-9 rounded-lg border border-slate-200 px-2 text-xs"
        value={role}
        onChange={(e) => setRole(e.target.value)}
      >
        {ROLES.map((r) => (
          <option key={r}>{r}</option>
        ))}
      </select>
      <label className="flex items-center gap-2 text-xs">
        <input
          type="checkbox"
          checked={allProjects}
          onChange={(e) => setAll(e.target.checked)}
        />
        All projects
      </label>
      <div className="text-xs text-slate-500">
        <Shield size={13} className="mr-1 inline" />
        {allProjects
          ? "Organization-wide"
          : `${assignmentCount} project assignments`}
      </div>
      <div className="flex justify-end gap-1">
        <Button
          variant="ghost"
          title="Save role"
          onClick={() => onSave({ role, allProjects })}
        >
          <Save size={15} />
        </Button>
        <Button variant="ghost" title="Reset password" onClick={onReset}>
          <KeyRound size={15} />
        </Button>
        <Button variant="ghost" title="Deactivate user" onClick={onDelete}>
          <Trash2 size={15} />
        </Button>
      </div>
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
