import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ShieldCheck, User } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchCurrentUser, updateCurrentUserProfile } from "../lib/api";
import { useAuthStore } from "../store/authStore";

type TabKey = "overview" | "personal" | "security";

export function TenantProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, setUser } = useAuthStore();
  const [tab, setTab] = useState<TabKey>("overview");

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["current-user", accessToken],
    queryFn: () => fetchCurrentUser(accessToken!),
    enabled: Boolean(accessToken),
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setCity(profile.city || "");
      setStateName(profile.state || "");
    }
  }, [profile]);

  const saveMut = useMutation({
    mutationFn: () =>
      updateCurrentUserProfile(accessToken!, {
        full_name: fullName,
        phone: phone || undefined,
        city: city || undefined,
        state: stateName || undefined,
      }),
    onSuccess: (updated) => {
      setUser(updated);
      queryClient.invalidateQueries({ queryKey: ["current-user"] });
    },
  });

  function handleSave(e: FormEvent) {
    e.preventDefault();
    saveMut.mutate();
  }

  const completedFields = [
    Boolean(profile?.full_name),
    Boolean(profile?.email),
    Boolean(profile?.phone),
    Boolean(profile?.city),
  ].filter(Boolean).length;
  const completionPct = Math.round((completedFields / 4) * 100);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        {isLoading || !profile ? (
          <div className="h-44 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        ) : (
          <div className="space-y-6">
            {/* Profile Header */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                <div className="flex items-center gap-4">
                  <div className="flex h-14 w-14 items-center justify-center rounded-2xl bg-[#172554] text-lg font-bold text-white">
                    {(profile.full_name || profile.email).slice(0, 2).toUpperCase()}
                  </div>
                  <div>
                    <h1 className="text-xl font-bold">{profile.full_name || profile.email}</h1>
                    <p className="text-xs text-[#64748B] dark:text-slate-400">
                      {profile.email} {profile.city ? `• ${profile.city}` : ""}
                    </p>
                  </div>
                </div>
                <div className="text-right">
                  <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981] dark:bg-emerald-950/60">
                    <ShieldCheck className="h-3.5 w-3.5" />
                    Profile {completionPct}% Complete
                  </span>
                </div>
              </div>

              <div className="mt-5 flex gap-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                {(
                  [
                    { key: "overview", label: "Overview" },
                    { key: "personal", label: "Personal & Contact" },
                    { key: "security", label: "Privacy & Security" },
                  ] as const
                ).map((t) => (
                  <button
                    key={t.key}
                    type="button"
                    onClick={() => setTab(t.key)}
                    className={`rounded-xl px-4 py-2 text-xs font-semibold transition ${
                      tab === t.key
                        ? "bg-[#172554] text-white"
                        : "text-slate-600 hover:bg-slate-100 dark:text-slate-300 dark:hover:bg-slate-800"
                    }`}
                  >
                    {t.label}
                  </button>
                ))}
              </div>
            </div>

            {tab === "overview" && (
              <div className="grid gap-6 sm:grid-cols-2">
                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <div className="flex items-center justify-between">
                    <h2 className="text-base font-semibold">Rental Identity</h2>
                    <button
                      type="button"
                      onClick={() => setTab("personal")}
                      className="text-xs font-semibold text-[#4F46E5] dark:text-emerald-400"
                    >
                      Edit
                    </button>
                  </div>
                  <dl className="mt-4 space-y-2.5 text-sm">
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Name</dt>
                      <dd className="font-medium">{profile.full_name || "—"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">Phone</dt>
                      <dd className="font-medium">{profile.phone || "Not added"}</dd>
                    </div>
                    <div className="flex justify-between">
                      <dt className="text-slate-500 dark:text-slate-400">City</dt>
                      <dd className="font-medium">{profile.city || "Not set"}</dd>
                    </div>
                  </dl>
                </div>

                <div className="rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
                  <h2 className="text-base font-semibold">Account Status</h2>
                  <ul className="mt-4 space-y-2.5 text-sm">
                    <li className="flex items-center gap-2">
                      <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                      <span>Active RentSafe Role: {profile.role}</span>
                    </li>
                    <li className="flex items-center gap-2">
                      <User className="h-4 w-4 text-[#4F46E5]" />
                      <span>Email: {profile.email}</span>
                    </li>
                  </ul>
                </div>
              </div>
            )}

            {tab === "personal" && (
              <form
                onSubmit={handleSave}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
              >
                <h2 className="text-base font-semibold">Personal & Contact Details</h2>
                <div className="grid gap-4 sm:grid-cols-2">
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Full Name
                    </label>
                    <input
                      type="text"
                      required
                      value={fullName}
                      onChange={(e) => setFullName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Phone
                    </label>
                    <input
                      type="text"
                      value={phone}
                      onChange={(e) => setPhone(e.target.value)}
                      placeholder="+91-9876543210"
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      Preferred City
                    </label>
                    <input
                      type="text"
                      value={city}
                      onChange={(e) => setCity(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                  <div>
                    <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                      State
                    </label>
                    <input
                      type="text"
                      value={stateName}
                      onChange={(e) => setStateName(e.target.value)}
                      className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                    />
                  </div>
                </div>
                {saveMut.isSuccess && (
                  <p className="text-xs font-medium text-[#10B981]">Profile saved.</p>
                )}
                <button
                  type="submit"
                  disabled={saveMut.isPending}
                  className="rounded-xl bg-[#172554] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1e3a8a]"
                >
                  {saveMut.isPending ? "Saving..." : "Save Changes"}
                </button>
              </form>
            )}

            {tab === "security" && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 text-sm dark:border-slate-800 dark:bg-slate-900">
                <h2 className="text-base font-semibold">Privacy & Security</h2>
                <p className="mt-2 text-[#64748B] dark:text-slate-400">
                  Your account uses Argon2id password hashing and rotating JWT refresh sessions.
                </p>
              </div>
            )}
          </div>
        )}
      </main>
    </div>
  );
}
