import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link, Navigate, useNavigate } from "react-router-dom";
import {
  AlertTriangle,
  CheckCircle2,
  Database,
  RefreshCw,
  Server,
  WifiOff,
} from "lucide-react";
import {
  useAuthStatusQuery,
  useLoginMutation,
  useRepairDemoAdminMutation,
} from "../features/api/api";
import { useDispatch, useSelector } from "react-redux";
import { setCredentials } from "../features/auth/authSlice";
import type { RootState } from "../store";
import { Button } from "../components/ui/Button";
import { AuthCard, AuthShell } from "../components/auth/AuthShell";
const schema = z.object({
  email: z.string().email(),
  password: z.string().min(8),
});
type Form = z.infer<typeof schema>;
const errorMessage = (error: any) =>
  error?.data?.message || error?.error || "Unable to sign in.";
export function LoginPage() {
  const token = useSelector((s: RootState) => s.auth.accessToken);
  const status = useAuthStatusQuery();
  const [login, { isLoading, error }] = useLoginMutation();
  const [
    repair,
    { isLoading: repairing, data: repairResult, error: repairError },
  ] = useRepairDemoAdminMutation();
  const dispatch = useDispatch();
  const navigate = useNavigate();
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({
    resolver: zodResolver(schema),
    defaultValues: { email: "", password: "" },
  });
  if (token) return <Navigate to="/dashboard" replace />;
  const submit = async (values: Form) => {
    try {
      const res = await login(values).unwrap();
      dispatch(setCredentials(res.data));
      navigate("/dashboard");
    } catch {}
  };
  const s = status.data?.data;
  const connectionProblem = status.isError || s?.databaseConnected === false;
  return (
    <AuthShell>
      <AuthCard>
        <div className="mb-7">
          <div className="text-xs font-bold uppercase tracking-[.18em] text-teal">
            Secure workspace
          </div>
          <h2 className="mt-2 text-3xl font-bold tracking-tight">
            Welcome back
          </h2>
          <p className="mt-2 text-sm leading-6 text-slate-500">
            Sign in with an authorized construction ERP account.
          </p>
        </div>
        <div className="mb-5 rounded-2xl border border-slate-200 bg-slate-50 p-3 text-xs">
          <div className="flex items-center justify-between gap-3">
            <div className="flex items-center gap-2 font-semibold text-slate-700">
              {status.isError ? (
                <WifiOff size={16} className="text-red-500" />
              ) : s?.databaseConnected ? (
                <CheckCircle2 size={16} className="text-emerald-600" />
              ) : (
                <Database size={16} className="text-amber-600" />
              )}
              System status
            </div>
            <button
              className="text-slate-500 hover:text-slate-900"
              onClick={() => status.refetch()}
            >
              <RefreshCw size={15} />
            </button>
          </div>
          <div className="mt-2 leading-5 text-slate-500">
            {status.isLoading
              ? "Checking API and database…"
              : status.isError
                ? "API is not reachable. Start the API server or configure VITE_API_URL."
                : !s?.databaseConnected
                  ? "API is online, but MongoDB is disconnected. Configure MONGODB_URI; use MongoDB Atlas on StackBlitz."
                  : "API and database are ready for secure access."}
          </div>
        </div>
        <form className="space-y-4" onSubmit={handleSubmit(submit)}>
          <label className="block">
            <span className="mb-1.5 block text-xs font-semibold text-slate-600">
              Email address
            </span>
            <input
              {...register("email")}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/10"
            />
            {errors.email && (
              <span className="mt-1 text-xs text-red-600">
                {errors.email.message}
              </span>
            )}
          </label>
          <label className="block">
            <div className="mb-1.5 flex items-center justify-between">
              <span className="text-xs font-semibold text-slate-600">
                Password
              </span>
              <Link
                to="/forgot-password"
                className="text-xs font-semibold text-teal hover:underline"
              >
                Forgot password?
              </Link>
            </div>
            <input
              type="password"
              {...register("password")}
              className="h-11 w-full rounded-xl border border-slate-200 px-3 outline-none transition focus:border-teal focus:ring-2 focus:ring-teal/10"
            />
            {errors.password && (
              <span className="mt-1 text-xs text-red-600">
                {errors.password.message}
              </span>
            )}
          </label>
          {error && (
            <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-sm text-red-700">
              <div className="flex gap-2">
                <AlertTriangle size={17} className="mt-0.5 shrink-0" />
                <div>
                  <div className="font-semibold">Sign-in failed</div>
                  <div className="mt-1 text-xs leading-5">
                    {connectionProblem
                      ? "The browser cannot reach a working API/database connection."
                      : errorMessage(error)}
                  </div>
                </div>
              </div>
            </div>
          )}
          <Button
            disabled={
              isLoading || status.isLoading || s?.databaseConnected === false
            }
            className="mt-2 w-full"
          >
            {isLoading ? "Signing in…" : "Sign in to ERP"}
          </Button>
        </form>
        <div className="mt-5 border-t border-slate-100 pt-5 text-center">
          <p className="text-xs text-slate-500">Need access to the ERP?</p>
          <Link to="/register" className="mt-1 inline-flex text-sm font-semibold text-teal hover:underline">
            Create an account request
          </Link>
        </div>
        {/* <div className="mt-5 rounded-xl bg-slate-50 p-3 text-xs leading-5 text-slate-500">
          <strong className="text-slate-700">Development seed:</strong>{" "}
          admin@abcconstruction.com / Admin@12345
        </div> */}
        {s?.devBootstrapAvailable && (
          <div className="mt-3">
            <Button
              type="button"
              variant="secondary"
              className="w-full"
              disabled={repairing || !s.databaseConnected}
              onClick={() => repair()}
            >
              <Server size={16} />
              {repairing ? "Repairing…" : "Repair / create demo admin"}
            </Button>
            {repairResult && (
              <div className="mt-2 rounded-lg bg-emerald-50 p-2 text-xs text-emerald-700">
                Demo admin repaired. Sign in with the seed credentials.
              </div>
            )}
            {repairError && (
              <div className="mt-2 rounded-lg bg-red-50 p-2 text-xs text-red-700">
                {errorMessage(repairError)}
              </div>
            )}
          </div>
        )}
        <p className="mt-5 text-center text-[11px] leading-5 text-slate-400">
          Development repair is disabled automatically in production.
        </p>
      </AuthCard>
    </AuthShell>
  );
}
