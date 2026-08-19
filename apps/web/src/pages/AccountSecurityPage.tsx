import { useState } from "react";
import { LockKeyhole, ShieldCheck } from "lucide-react";
import { useChangePasswordMutation } from "../features/api/api";
import { PageHeader } from "../components/ui/PageHeader";
import { Card, CardContent, CardHeader } from "../components/ui/Card";
import { Button } from "../components/ui/Button";
import { useDispatch } from "react-redux";
import { logoutLocal } from "../features/auth/authSlice";
import { useNavigate } from "react-router-dom";
export function AccountSecurityPage() {
  const [currentPassword, setCurrent] = useState("");
  const [newPassword, setNew] = useState("");
  const [confirm, setConfirm] = useState("");
  const [change, { isLoading, error }] = useChangePasswordMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (newPassword !== confirm) return;
    try {
      await change({ currentPassword, newPassword }).unwrap();
      dispatch(logoutLocal());
      navigate("/login", { replace: true });
    } catch {}
  };
  return (
    <div>
      <PageHeader
        eyebrow="Account"
        title="Security & Password"
        description="Change your password and invalidate the current refresh session."
      />
      <Card className="max-w-2xl">
        <CardHeader>
          <div className="flex items-center gap-3">
            <ShieldCheck className="text-teal" />
            <div>
              <div className="font-semibold">Password security</div>
              <div className="text-xs text-slate-500">
                Use at least 10 characters and avoid reused passwords.
              </div>
            </div>
          </div>
        </CardHeader>
        <CardContent>
          <form onSubmit={submit} className="space-y-4">
            <Field
              label="Current password"
              value={currentPassword}
              onChange={setCurrent}
            />
            <Field label="New password" value={newPassword} onChange={setNew} />
            <Field
              label="Confirm new password"
              value={confirm}
              onChange={setConfirm}
            />
            {confirm && newPassword !== confirm && (
              <div className="text-xs text-red-600">
                New passwords do not match.
              </div>
            )}
            {error && (
              <div className="rounded-xl bg-red-50 p-3 text-sm text-red-700">
                {(error as any)?.data?.message || "Password change failed."}
              </div>
            )}
            <Button
              disabled={
                isLoading || newPassword.length < 10 || newPassword !== confirm
              }
            >
              <LockKeyhole size={16} />
              {isLoading ? "Changing…" : "Change password"}
            </Button>
          </form>
        </CardContent>
      </Card>
    </div>
  );
}
function Field({
  label,
  value,
  onChange,
}: {
  label: string;
  value: string;
  onChange: (v: string) => void;
}) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">
        {label}
      </span>
      <input
        type="password"
        required
        minLength={8}
        className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none focus:border-teal"
        value={value}
        onChange={(e) => onChange(e.target.value)}
      />
    </label>
  );
}
