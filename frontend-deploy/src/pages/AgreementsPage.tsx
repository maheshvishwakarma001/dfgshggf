import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileText } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { approveAgreement, fetchAgreements } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function AgreementsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: agreements, isLoading } = useQuery({
    queryKey: ["agreements", accessToken],
    queryFn: () => fetchAgreements(accessToken!),
    enabled: Boolean(accessToken),
  });

  const approveMutation = useMutation({
    mutationFn: (agreementId: string) => approveAgreement(accessToken!, agreementId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["agreements"] }),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Rental Agreements</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Versioned rental agreements with state-specific Indian compliance notices.
        </p>

        <div className="mt-6 space-y-6">
          {isLoading ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
              Loading agreements...
            </div>
          ) : !agreements || agreements.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
              <FileText className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                No agreements yet. Agreements are generated when a rental application is approved.
              </p>
            </div>
          ) : (
            agreements.map((ag) => {
              const latest = ag.versions[ag.versions.length - 1];
              const userApproved = Boolean(
                latest?.approvals.some((a) => a.user_id === user?.id)
              );

              return (
                <div
                  key={ag.id}
                  className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
                >
                  <div className="flex flex-col justify-between gap-4 border-b border-slate-100 dark:border-slate-800 pb-4 sm:flex-row sm:items-center">
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            ag.status === "executed"
                              ? "bg-emerald-50 text-emerald-700"
                              : "bg-indigo-50 text-indigo-700"
                          }`}
                        >
                          {ag.status.replace("_", " ")}
                        </span>
                        <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                          Version {ag.current_version} • {ag.state_jurisdiction}
                        </span>
                      </div>
                      <p className="mt-2 text-xs text-slate-600 dark:text-slate-400">{ag.compliance_note}</p>
                    </div>

                    {ag.status !== "executed" && (
                      <button
                        type="button"
                        disabled={userApproved || approveMutation.isPending}
                        onClick={() => approveMutation.mutate(ag.id)}
                        className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1E293B] disabled:cursor-not-allowed disabled:opacity-50"
                      >
                        <CheckCircle2 className="h-4 w-4" />
                        {userApproved ? "You approved" : `Approve v${ag.current_version}`}
                      </button>
                    )}
                  </div>

                  {latest && (
                    <div className="mt-4 space-y-3">
                      <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                        Clauses ({latest.summary})
                      </p>
                      <div className="grid gap-3 sm:grid-cols-2">
                        {latest.clauses.map((c) => (
                          <div
                            key={c.id}
                            className="rounded-xl border border-slate-100 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800 p-4"
                          >
                            <p className="text-sm font-semibold text-[#0F172A] dark:text-white">
                              {c.clause_order}. {c.title}
                            </p>
                            <p className="mt-1 text-xs leading-relaxed text-slate-600 dark:text-slate-400">
                              {c.body}
                            </p>
                          </div>
                        ))}
                      </div>
                      <p className="text-xs text-slate-500 dark:text-slate-400">
                        Approvals recorded for v{latest.version_number}:{" "}
                        {latest.approvals.length === 0
                          ? "None yet"
                          : latest.approvals.map((a) => a.role).join(", ")}
                      </p>
                    </div>
                  )}
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
