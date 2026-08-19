import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { useResetPasswordMutation } from "../features/api/api";
import { Button } from "../components/ui/Button";
import { AuthCard, AuthShell } from "../components/auth/AuthShell";
export function ResetPasswordPage() {
  const [params] = useSearchParams();
  const [token, setToken] = useState(params.get("token") || "");
  const [password, setPassword] = useState("");
  const [confirm, setConfirm] = useState("");
  const [reset, { isLoading, data, error }] = useResetPasswordMutation();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (password !== confirm) return;
    try {
      await reset({ token, password }).unwrap();
    } catch {}
  };
  return (
    <AuthShell>
      <AuthCard>
        <div className="text-xs font-bold uppercase tracking-[.18em] text-teal">
          Account recovery
        </div>
        <h2 className="mt-2 text-3xl font-bold">Set a new password</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Reset tokens expire after 30 minutes and are invalidated after a
          successful change.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Reset token
            </span>
            <textarea
              required
              rows={3}
              className="w-full rounded-xl border border-slate-200 p-3 text-xs outline-none"
              value={token}
              onChange={(e) => setToken(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              New password
            </span>
            <input
              required
              minLength={10}
              type="password"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none"
              value={password}
              onChange={(e) => setPassword(e.target.value)}
            />
          </label>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Confirm password
            </span>
            <input
              required
              minLength={10}
              type="password"
              className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none"
              value={confirm}
              onChange={(e) => setConfirm(e.target.value)}
            />
            {confirm && password !== confirm && (
              <span className="mt-1 block text-xs text-red-600">
                Passwords do not match.
              </span>
            )}
          </label>
          <Button
            className="w-full"
            disabled={isLoading || password !== confirm}
          >
            {isLoading ? "Resetting…" : "Reset password"}
          </Button>
        </form>
        {data && (
          <div className="mt-4 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-700">
            {data.message}{" "}
            <Link to="/login" className="font-bold underline">
              Sign in
            </Link>
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {(error as any)?.data?.message || "Reset failed."}
          </div>
        )}
        <Link
          to="/login"
          className="mt-6 block text-center text-sm font-semibold text-teal"
        >
          Back to sign in
        </Link>
      </AuthCard>
    </AuthShell>
  );
}
