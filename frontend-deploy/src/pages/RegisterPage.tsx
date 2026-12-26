import { useMutation } from "@tanstack/react-query";
import { AlertCircle, ArrowRight, CheckCircle2, Eye, EyeOff, ShieldCheck } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { ThemeToggle } from "../components/ThemeToggle";
import { registerUser, type RegisterPayload } from "../lib/api";
import { useAuthStore } from "../store/authStore";

const ROLES: Array<{ value: RegisterPayload["role"]; label: string }> = [
  { value: "tenant", label: "Tenant" },
  { value: "landlord", label: "Landlord / Owner" },
  { value: "broker", label: "Broker" },
  { value: "property_manager", label: "Property Manager" },
];

export function RegisterPage() {
  const navigate = useNavigate();
  const setSession = useAuthStore((s) => s.setSession);

  const [fullName, setFullName] = useState("");
  const [email, setEmail] = useState("");
  const [password, setPassword] = useState("");
  const [showPassword, setShowPassword] = useState(false);
  const [role, setRole] = useState<RegisterPayload["role"]>("tenant");
  const [city, setCity] = useState("");

  const mutation = useMutation({
    mutationFn: registerUser,
    onSuccess: (data) => {
      setSession(data.access_token, data.refresh_token, data.user);
      const isManager =
        data.user.role === "landlord" ||
        data.user.role === "broker" ||
        data.user.role === "property_manager";
      navigate(isManager ? "/properties" : "/marketplace");
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    mutation.mutate({
      email,
      password,
      full_name: fullName,
      role,
      city: city.trim() || undefined,
    });
  }

  return (
    <div className="grid min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100 lg:grid-cols-12">
      {/* Left Trust Panel */}
      <div className="hidden flex-col justify-between bg-[#243B64] p-12 text-white lg:col-span-5 lg:flex">
        <Link to="/" className="flex items-center gap-2.5">
          <div className="flex h-10 w-10 items-center justify-center rounded-xl bg-white/10">
            <ShieldCheck className="h-5 w-5 text-[#10B981]" />
          </div>
          <span className="text-xl font-bold tracking-tight">RentSafe</span>
        </Link>

        <div>
          <span className="rounded-full bg-[#10B981]/20 px-3 py-1 text-xs font-semibold text-emerald-300">
            Role-Based Onboarding
          </span>
          <h2 className="mt-5 text-3xl font-bold leading-snug">
            One unified platform for tenants, landlords, brokers, and property managers.
          </h2>
          <ul className="mt-6 space-y-3 text-sm text-slate-200">
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              Dedicated tenant & landlord dashboards
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              Move-in & move-out inspection logs
            </li>
            <li className="flex items-center gap-2">
              <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
              AI-assisted agreements & maintenance
            </li>
          </ul>
        </div>

        <p className="text-xs text-slate-300">
          © {new Date().getFullYear()} RentSafe. Built for Indian rental compliance.
        </p>
      </div>

      {/* Right Form Panel */}
      <div className="flex flex-col justify-center px-4 py-12 sm:px-8 lg:col-span-7">
        <div className="mx-auto w-full max-w-md">
          <div className="mb-8 flex items-center justify-between">
            <Link to="/" className="flex items-center gap-2 lg:hidden">
              <div className="flex h-9 w-9 items-center justify-center rounded-xl bg-[#243B64] text-white">
                <ShieldCheck className="h-5 w-5 text-[#10B981]" />
              </div>
              <span className="text-lg font-bold">RentSafe</span>
            </Link>
            <div className="ml-auto">
              <ThemeToggle />
            </div>
          </div>

          <div className="rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-sm dark:border-slate-800 dark:bg-slate-900">
            <h1 className="text-2xl font-bold tracking-tight">Create your RentSafe account</h1>
            <p className="mt-1.5 text-sm text-[#64748B] dark:text-slate-400">
              Select your role to set up your rental lifecycle workspace.
            </p>

            {mutation.isError && (
              <div className="mt-5 flex items-start gap-2.5 rounded-xl border border-red-200 bg-red-50 p-3 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{mutation.error.message}</span>
              </div>
            )}

            <form onSubmit={handleSubmit} className="mt-6 space-y-4">
              <div>
                <label htmlFor="fullName" className="block text-sm font-medium">
                  Full name
                </label>
                <input
                  id="fullName"
                  type="text"
                  required
                  minLength={2}
                  value={fullName}
                  onChange={(e) => setFullName(e.target.value)}
                  placeholder="Aarav Mehta"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#243B64] focus:ring-2 focus:ring-[#243B64]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="role" className="block text-sm font-medium">
                  Account role
                </label>
                <select
                  id="role"
                  value={role}
                  onChange={(e) => setRole(e.target.value as RegisterPayload["role"])}
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#243B64] focus:ring-2 focus:ring-[#243B64]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                >
                  {ROLES.map((r) => (
                    <option key={r.value} value={r.value}>
                      {r.label}
                    </option>
                  ))}
                </select>
              </div>

              <div>
                <label htmlFor="email" className="block text-sm font-medium">
                  Email address
                </label>
                <input
                  id="email"
                  type="email"
                  required
                  value={email}
                  onChange={(e) => setEmail(e.target.value)}
                  placeholder="you@example.com"
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#243B64] focus:ring-2 focus:ring-[#243B64]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="city" className="block text-sm font-medium">
                  City (optional)
                </label>
                <input
                  id="city"
                  type="text"
                  value={city}
                  onChange={(e) => setCity(e.target.value)}
                  placeholder="Bengaluru, Mumbai, Delhi NCR..."
                  className="mt-1.5 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 text-sm outline-none transition focus:border-[#243B64] focus:ring-2 focus:ring-[#243B64]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                />
              </div>

              <div>
                <label htmlFor="password" className="block text-sm font-medium">
                  Password (min 8 characters)
                </label>
                <div className="relative mt-1.5">
                  <input
                    id="password"
                    type={showPassword ? "text" : "password"}
                    required
                    minLength={8}
                    value={password}
                    onChange={(e) => setPassword(e.target.value)}
                    placeholder="Create a strong password"
                    className="w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3.5 py-2.5 pr-10 text-sm outline-none transition focus:border-[#243B64] focus:ring-2 focus:ring-[#243B64]/20 dark:border-slate-700 dark:bg-slate-800 dark:text-white"
                  />
                  <button
                    type="button"
                    onClick={() => setShowPassword((v) => !v)}
                    aria-label={showPassword ? "Hide password" : "Show password"}
                    className="absolute right-3 top-2.5 text-[#64748B] hover:text-[#111827] dark:text-slate-400 dark:hover:text-white"
                  >
                    {showPassword ? <EyeOff className="h-4 w-4" /> : <Eye className="h-4 w-4" />}
                  </button>
                </div>
              </div>

              <button
                type="submit"
                disabled={mutation.isPending}
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#243B64] px-4 py-2.5 text-sm font-semibold text-white shadow-xs transition hover:bg-[#1b2d4d] disabled:cursor-not-allowed disabled:opacity-60"
              >
                {mutation.isPending ? "Creating account..." : "Create account"}
                <ArrowRight className="h-4 w-4" />
              </button>
            </form>

            <p className="mt-6 text-center text-sm text-[#64748B] dark:text-slate-400">
              Already have an account?{" "}
              <Link
                to="/login"
                className="font-semibold text-[#243B64] hover:underline dark:text-emerald-400"
              >
                Sign in
              </Link>
            </p>
          </div>
        </div>
      </div>
    </div>
  );
}
