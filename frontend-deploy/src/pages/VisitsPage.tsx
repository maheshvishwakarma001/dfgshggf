import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Calendar } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchVisits, updateVisitStatus } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function VisitsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: visits, isLoading } = useQuery({
    queryKey: ["visits", accessToken],
    queryFn: () => fetchVisits(accessToken!),
    enabled: Boolean(accessToken),
  });

  const statusMutation = useMutation({
    mutationFn: ({
      visitId,
      status,
    }: {
      visitId: string;
      status: "confirmed" | "completed" | "cancelled";
    }) => updateVisitStatus(accessToken!, visitId, status),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["visits"] }),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Property Visits</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Scheduled in-person and virtual property viewings.
        </p>

        <div className="mt-6 space-y-4">
          {isLoading ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
              Loading visits...
            </div>
          ) : !visits || visits.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
              <Calendar className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">No visits scheduled yet.</p>
            </div>
          ) : (
            visits.map((v) => {
              const isHost = user?.id === v.host_id;
              return (
                <div
                  key={v.id}
                  className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 sm:flex-row sm:items-center"
                >
                  <div>
                    <div className="flex items-center gap-2">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                        {v.status}
                      </span>
                      <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                        {v.visit_type.replace("_", " ")}
                      </span>
                    </div>
                    <p className="mt-1.5 text-sm font-semibold text-[#0F172A] dark:text-white">
                      {new Date(v.scheduled_at).toLocaleString("en-IN")}
                    </p>
                    {v.notes && <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">{v.notes}</p>}
                  </div>

                  <div className="flex items-center gap-2">
                    {isHost && v.status === "requested" && (
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({ visitId: v.id, status: "confirmed" })
                        }
                        className="rounded-lg bg-[#0F172A] px-3.5 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B]"
                      >
                        Confirm
                      </button>
                    )}
                    {v.status !== "cancelled" && v.status !== "completed" && (
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({ visitId: v.id, status: "cancelled" })
                        }
                        className="rounded-lg border border-slate-200 dark:border-slate-800 px-3.5 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                      >
                        Cancel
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
