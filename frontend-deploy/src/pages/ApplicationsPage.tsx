import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ClipboardList } from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  fetchApplications,
  formatINRFromPaise,
  reviewApplication,
  withdrawApplication,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function ApplicationsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: applications, isLoading } = useQuery({
    queryKey: ["applications", accessToken],
    queryFn: () => fetchApplications(accessToken!),
    enabled: Boolean(accessToken),
  });

  const reviewMutation = useMutation({
    mutationFn: ({
      applicationId,
      decision,
    }: {
      applicationId: string;
      decision: "approved" | "rejected";
    }) => reviewApplication(accessToken!, applicationId, decision),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["applications"] });
      queryClient.invalidateQueries({ queryKey: ["agreements"] });
    },
  });

  const withdrawMutation = useMutation({
    mutationFn: (applicationId: string) => withdrawApplication(accessToken!, applicationId),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["applications"] }),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Rental Applications</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Review incoming applications or track your submitted rental requests.
            </p>
          </div>
          <Link
            to="/agreements"
            className="rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
          >
            View Agreements
          </Link>
        </div>

        <div className="mt-6 space-y-4">
          {isLoading ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
              Loading applications...
            </div>
          ) : !applications || applications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
              <ClipboardList className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">No rental applications yet.</p>
            </div>
          ) : (
            applications.map((app) => {
              const isLandlord = user?.id === app.landlord_id;
              const isTenant = user?.id === app.tenant_id;
              const isPending = app.status === "submitted" || app.status === "under_review";

              return (
                <div
                  key={app.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span
                        className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                          app.status === "approved"
                            ? "bg-emerald-50 text-emerald-700"
                            : app.status === "rejected"
                              ? "bg-red-50 text-red-700"
                              : "bg-indigo-50 text-indigo-700"
                        }`}
                      >
                        {app.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        Move-in: {app.move_in_date} • {app.lease_months} months
                      </span>
                    </div>
                    <p className="mt-2 text-sm font-semibold text-[#0F172A] dark:text-white">
                      Proposed Rent: {formatINRFromPaise(app.proposed_rent_paise)} / month
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Employment: {app.employment_status} • Monthly Income:{" "}
                      {formatINRFromPaise(app.monthly_income_paise)}
                    </p>
                  </div>

                  <div className="flex items-center gap-2">
                    {isLandlord && isPending && (
                      <>
                        <button
                          type="button"
                          onClick={() =>
                            reviewMutation.mutate({
                              applicationId: app.id,
                              decision: "approved",
                            })
                          }
                          className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B]"
                        >
                          Approve
                        </button>
                        <button
                          type="button"
                          onClick={() =>
                            reviewMutation.mutate({
                              applicationId: app.id,
                              decision: "rejected",
                            })
                          }
                          className="rounded-lg border border-red-200 px-3.5 py-1.5 text-xs font-semibold text-red-700 hover:bg-red-50"
                        >
                          Reject
                        </button>
                      </>
                    )}
                    {isTenant && isPending && (
                      <button
                        type="button"
                        onClick={() => withdrawMutation.mutate(app.id)}
                        className="rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                      >
                        Withdraw
                      </button>
                    )}
                  </div>
                </div>
              );
            })
          )}
        </div>
      </main>
    </div>
  );
}
