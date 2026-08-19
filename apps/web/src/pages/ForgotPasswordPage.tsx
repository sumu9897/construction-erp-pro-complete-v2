import { useState } from "react";
import { Link } from "react-router-dom";
import { KeyRound, Mail } from "lucide-react";
import { useForgotPasswordMutation } from "../features/api/api";
import { Button } from "../components/ui/Button";
import { AuthCard, AuthShell } from "../components/auth/AuthShell";
export function ForgotPasswordPage() {
  const [email, setEmail] = useState("admin@abcconstruction.com");
  const [forgot, { isLoading, data, error }] = useForgotPasswordMutation();
  const submit = async (e: React.FormEvent) => {
    e.preventDefault();
    try {
      await forgot({ email }).unwrap();
    } catch {}
  };
  const token = data?.data.resetToken;
  return (
    <AuthShell>
      <AuthCard>
        <div className="text-xs font-bold uppercase tracking-[.18em] text-teal">
          Account recovery
        </div>
        <h2 className="mt-2 text-3xl font-bold">Forgot password</h2>
        <p className="mt-2 text-sm leading-6 text-slate-500">
          Enter your account email. When SMTP is configured, the ERP emails a
          30-minute reset link. Development can also expose a one-time token for
          local testing.
        </p>
        <form onSubmit={submit} className="mt-6 space-y-4">
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Email address
            </span>
            <div className="flex h-11 items-center gap-2 rounded-xl border border-slate-200 px-3">
              <Mail size={16} className="text-slate-400" />
              <input
                type="email"
                required
                className="w-full outline-none"
                value={email}
                onChange={(e) => setEmail(e.target.value)}
              />
            </div>
          </label>
          <Button className="w-full" disabled={isLoading}>
            <KeyRound size={16} />
            {isLoading ? "Preparing reset…" : "Continue"}
          </Button>
        </form>
        {data && (
          <div className="mt-5 rounded-xl bg-emerald-50 p-3 text-sm text-emerald-800">
            <div className="font-semibold">Reset request accepted</div>
            <div className="mt-1 text-xs leading-5">{data.message}</div>
            {data.data.emailDeliveryConfigured === false && (
              <div className="mt-2 text-xs text-amber-700">
                SMTP is not configured in this development environment, so use
                the development reset form below.
              </div>
            )}
            {token && (
              <Link
                to={`/reset-password?token=${encodeURIComponent(token)}`}
                className="mt-3 inline-flex rounded-lg bg-emerald-700 px-3 py-2 text-xs font-semibold text-white"
              >
                Open development reset form
              </Link>
            )}
          </div>
        )}
        {error && (
          <div className="mt-4 rounded-xl bg-red-50 p-3 text-sm text-red-700">
            {(error as any)?.data?.message || "Password reset request failed."}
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
