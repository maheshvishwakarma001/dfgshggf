import { useMutation } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { apiUrl } from "../lib/api";

export function ForgotPasswordPage() {
  const [email, setEmail] = useState("");
  const [token, setToken] = useState("");
  const [newPassword, setNewPassword] = useState("");
  const [step, setStep] = useState<"request" | "confirm" | "done">("request");

  const requestMut = useMutation({
    mutationFn: async () => {
      const res = await fetch(apiUrl("/api/v1/auth/password-reset/request"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ email }),
      });
      if (!res.ok) throw new Error("Could not queue password reset");
    },
    onSuccess: () => setStep("confirm"),
  });

  const confirmMut = useMutation({
    mutationFn: async () => {
      const res = await fetch(apiUrl("/api/v1/auth/password-reset/confirm"), {
        method: "POST",
        headers: { "Content-Type": "application/json" },
        body: JSON.stringify({ token, new_password: newPassword }),
      });
      if (!res.ok) {
        const body = (await res.json().catch(() => ({}))) as { error?: { message?: string } };
        throw new Error(body.error?.message || "Invalid or expired reset token");
      }
    },
    onSuccess: () => setStep("done"),
  });

  function handleRequest(e: FormEvent) {
    e.preventDefault();
    requestMut.mutate();
  }

  function handleConfirm(e: FormEvent) {
    e.preventDefault();
    confirmMut.mutate();
  }

  return (
    <div className="flex min-h-screen flex-col justify-center bg-[#F8FAFC] px-4 py-12 text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      <div className="mx-auto w-full max-w-md">
        <div className="mb-6 flex items-center justify-between">
          <Link to="/" className="flex items-center gap-2">
            <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#172554] text-white">
              <ShieldCheck className="h-5 w-5 text-[#10B981]" />
            </div>
            <span className="text-lg font-bold">RentSafe</span>
          </Link>
          <ThemeToggle />
        </div>

        <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
          {step === "done" ? (
            <div className="text-center">
              <CheckCircle2 className="mx-auto h-10 w-10 text-[#10B981]" />
              <h1 className="mt-3 text-xl font-bold">Password updated</h1>
              <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">
                All previous sessions have been revoked. You can now sign in.
              </p>
              <Link
                to="/login"
                className="mt-5 inline-block rounded-xl bg-[#172554] px-5 py-2.5 text-sm font-semibold text-white"
              >
                Back to Sign in
              </Link>
            </div>
          ) : step === "request" ? (
            <form onSubmit={handleRequest} className="space-y-4">
              <h1 className="text-xl font-bold">Reset your password</h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                Enter your account email to request a single-use password reset token.
              </p>
              <input
                type="email"
                required
                value={email}
                onChange={(e) => setEmail(e.target.value)}
                placeholder="you@example.com"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              {requestMut.isError && (
                <p className="text-xs text-red-600">{requestMut.error.message}</p>
              )}
              <button
                type="submit"
                disabled={requestMut.isPending}
                className="w-full rounded-xl bg-[#172554] px-4 py-2.5 text-sm font-semibold text-white hover:bg-[#1e3a8a]"
              >
                {requestMut.isPending ? "Sending..." : "Request Reset Token"}
              </button>
            </form>
          ) : (
            <form onSubmit={handleConfirm} className="space-y-4">
              <h1 className="text-xl font-bold">Enter reset token</h1>
              <p className="text-sm text-[#64748B] dark:text-slate-400">
                If an account exists for {email}, a reset token has been generated.
              </p>
              <input
                type="text"
                required
                minLength={16}
                value={token}
                onChange={(e) => setToken(e.target.value)}
                placeholder="Paste reset token"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              <input
                type="password"
                required
                minLength={8}
                value={newPassword}
                onChange={(e) => setNewPassword(e.target.value)}
                placeholder="New password (min 8 chars)"
                className="w-full rounded-xl border border-slate-300 px-3.5 py-2.5 text-sm dark:border-slate-700"
              />
              {confirmMut.isError && (
                <p className="text-xs text-red-600">{confirmMut.error.message}</p>
              )}
              <button
                type="submit"
                disabled={confirmMut.isPending}
                className="w-full rounded-xl bg-[#172554] px-4 py-2.5 text-sm font-semibold text-white"
              >
                {confirmMut.isPending ? "Updating..." : "Update Password"}
              </button>
            </form>
          )}
        </div>
      </div>
    </div>
  );
}
