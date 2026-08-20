import { useState } from "react";
import { useForm } from "react-hook-form";
import { z } from "zod";
import { zodResolver } from "@hookform/resolvers/zod";
import { Link } from "react-router-dom";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { AuthCard, AuthShell } from "../components/auth/AuthShell";
import { Button } from "../components/ui/Button";
import { useRegisterMutation } from "../features/api/api";

const schema = z
  .object({
    name: z.string().min(2, "Enter your full name").max(120),
    email: z.string().email("Enter a valid work email"),
    profession: z.string().min(2, "Enter your profession or job title").max(120),
    department: z.string().max(120).optional(),
    phone: z.string().max(40).optional(),
    contribution: z.string().max(500).optional(),
    password: z.string().min(10, "Use at least 10 characters").max(128),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    message: "Passwords do not match",
    path: ["confirmPassword"],
  });

type Form = z.infer<typeof schema>;
const errorMessage = (error: any) =>
  error?.data?.message || error?.error || "Unable to submit your registration.";

export function RegisterPage() {
  const [registerAccount, { isLoading, error }] = useRegisterMutation();
  const [submitted, setSubmitted] = useState(false);
  const {
    register,
    handleSubmit,
    formState: { errors },
  } = useForm<Form>({ resolver: zodResolver(schema) });

  const submit = async ({ confirmPassword: _confirm, ...values }: Form) => {
    try {
      await registerAccount(values).unwrap();
      setSubmitted(true);
    } catch {}
  };

  return (
    <AuthShell>
      <AuthCard>
        {submitted ? (
          <div className="py-4 text-center">
            <div className="mx-auto grid h-14 w-14 place-items-center rounded-2xl bg-emerald-50 text-emerald-600">
              <CheckCircle2 size={28} />
            </div>
            <div className="mt-5 text-xs font-bold uppercase tracking-[.18em] text-teal">
              Access request submitted
            </div>
            <h2 className="mt-2 text-3xl font-bold tracking-tight">Registration received</h2>
            <p className="mt-3 text-sm leading-6 text-slate-500">
              An administrator will review your profile, assign your ERP role and project access, then approve your account.
            </p>
            <div className="mt-5 rounded-2xl border border-slate-200 bg-slate-50 p-4 text-left text-xs leading-5 text-slate-600">
              <div className="flex gap-2 font-semibold text-slate-800">
                <ShieldCheck size={16} className="mt-0.5 text-teal" />
                Secure access workflow
              </div>
              <p className="mt-2">You cannot access project or financial information until an administrator approves the account.</p>
            </div>
            <Link to="/login" className="mt-6 inline-flex text-sm font-semibold text-teal hover:underline">
              Return to sign in
            </Link>
          </div>
        ) : (
          <>
            <div className="mb-6">
              <div className="text-xs font-bold uppercase tracking-[.18em] text-teal">Request ERP access</div>
              <h2 className="mt-2 text-3xl font-bold tracking-tight">Create your account</h2>
              <p className="mt-2 text-sm leading-6 text-slate-500">
                Create your profile. Your administrator controls your role, project scope and permissions.
              </p>
            </div>
            <form className="space-y-4" onSubmit={handleSubmit(submit)}>
              <Field label="Full name" error={errors.name?.message}>
                <input {...register("name")} autoComplete="name" className="input-basic" placeholder="Your full name" />
              </Field>
              <Field label="Work email" error={errors.email?.message}>
                <input {...register("email")} type="email" autoComplete="email" className="input-basic" placeholder="name@company.com" />
              </Field>
              <Field label="Profession / job title" error={errors.profession?.message}>
                <input {...register("profession")} className="input-basic" placeholder="e.g. Site Engineer" />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Department / trade" error={errors.department?.message}>
                  <input {...register("department")} className="input-basic" placeholder="Engineering" />
                </Field>
                <Field label="Phone (optional)" error={errors.phone?.message}>
                  <input {...register("phone")} autoComplete="tel" className="input-basic" placeholder="+880…" />
                </Field>
              </div>
              <Field label="Expected contribution (optional)" error={errors.contribution?.message}>
                <textarea {...register("contribution")} rows={3} className="input-basic h-auto py-3" placeholder="Briefly describe your responsibility or contribution to projects." />
              </Field>
              <div className="grid gap-4 sm:grid-cols-2">
                <Field label="Password" error={errors.password?.message}>
                  <input {...register("password")} type="password" autoComplete="new-password" className="input-basic" />
                </Field>
                <Field label="Confirm password" error={errors.confirmPassword?.message}>
                  <input {...register("confirmPassword")} type="password" autoComplete="new-password" className="input-basic" />
                </Field>
              </div>
              {error && <div className="rounded-xl border border-red-100 bg-red-50 p-3 text-xs leading-5 text-red-700">{errorMessage(error)}</div>}
              <Button className="w-full" disabled={isLoading}>{isLoading ? "Submitting…" : "Submit access request"}</Button>
            </form>
            <p className="mt-5 text-center text-xs text-slate-500">
              Already authorized? <Link to="/login" className="font-semibold text-teal hover:underline">Sign in</Link>
            </p>
          </>
        )}
      </AuthCard>
    </AuthShell>
  );
}

function Field({ label, error, children }: { label: string; error?: string; children: React.ReactNode }) {
  return (
    <label className="block">
      <span className="mb-1.5 block text-xs font-semibold text-slate-600">{label}</span>
      {children}
      {error && <span className="mt-1 block text-xs text-red-600">{error}</span>}
    </label>
  );
}
