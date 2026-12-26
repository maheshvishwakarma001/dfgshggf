import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, ClipboardCheck, IndianRupee, Shield } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  acknowledgeInspection,
  fetchDeposits,
  fetchInspections,
  fetchRentSchedules,
  fetchSettlements,
  fetchTenancies,
  formatINRFromPaise,
  generateRentSchedules,
  recordRentPayment,
  respondToSettlement,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function TenancyOpsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: tenancies, isLoading } = useQuery({
    queryKey: ["tenancies", accessToken],
    queryFn: () => fetchTenancies(accessToken!),
    enabled: Boolean(accessToken),
  });
  const { data: schedules } = useQuery({
    queryKey: ["rent-schedules", accessToken],
    queryFn: () => fetchRentSchedules(accessToken!),
    enabled: Boolean(accessToken),
  });
  const { data: deposits } = useQuery({
    queryKey: ["deposits", accessToken],
    queryFn: () => fetchDeposits(accessToken!),
    enabled: Boolean(accessToken),
  });
  const { data: inspections } = useQuery({
    queryKey: ["inspections", accessToken],
    queryFn: () => fetchInspections(accessToken!),
    enabled: Boolean(accessToken),
  });
  const { data: settlements } = useQuery({
    queryKey: ["settlements", accessToken],
    queryFn: () => fetchSettlements(accessToken!),
    enabled: Boolean(accessToken),
  });

  const genScheduleMut = useMutation({
    mutationFn: (tenancyId: string) => generateRentSchedules(accessToken!, tenancyId, 3),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rent-schedules"] }),
  });

  const payMut = useMutation({
    mutationFn: (payload: { tenancy_id: string; schedule_id: string; amount_paise: number }) =>
      recordRentPayment(accessToken!, payload),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["rent-schedules"] }),
  });

  const ackMut = useMutation({
    mutationFn: (id: string) => acknowledgeInspection(accessToken!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["inspections"] }),
  });

  const settleMut = useMutation({
    mutationFn: ({ id, action }: { id: string; action: "accept" | "dispute" }) =>
      respondToSettlement(accessToken!, id, action),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["settlements"] });
      queryClient.invalidateQueries({ queryKey: ["deposits"] });
      queryClient.invalidateQueries({ queryKey: ["tenancies"] });
    },
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Tenancy Operations & Ledger</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Active tenancies, rent schedules, security deposits, inspections, and settlements.
        </p>

        {isLoading ? (
          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
            Loading tenancy records...
          </div>
        ) : !tenancies || tenancies.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center text-sm text-slate-600 dark:text-slate-400">
            No tenancies yet. Execute a rental agreement to activate your tenancy ledger.
          </div>
        ) : (
          <div className="mt-6 space-y-8">
            {/* Active Tenancies */}
            <section className="grid gap-4 sm:grid-cols-2">
              {tenancies.map((t) => {
                const isLandlord = user?.id === t.landlord_id;
                return (
                  <div
                    key={t.id}
                    className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
                  >
                    <div className="flex items-center justify-between">
                      <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                        {t.status.replace("_", " ")}
                      </span>
                      <span className="text-xs text-slate-500 dark:text-slate-400">
                        {t.start_date} → {t.end_date}
                      </span>
                    </div>
                    <p className="mt-3 text-lg font-bold text-[#0F172A] dark:text-white">
                      {formatINRFromPaise(t.monthly_rent_paise)} / month
                    </p>
                    <p className="mt-1 text-xs text-slate-600 dark:text-slate-400">
                      Security Deposit: {formatINRFromPaise(t.security_deposit_paise)}
                    </p>
                    {isLandlord && (
                      <button
                        type="button"
                        onClick={() => genScheduleMut.mutate(t.id)}
                        className="mt-4 rounded-lg border border-slate-200 dark:border-slate-800 px-3 py-1.5 text-xs font-semibold text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                      >
                        Generate 3-Month Rent Schedule
                      </button>
                    )}
                  </div>
                );
              })}
            </section>

            {/* Rent Schedules */}
            <section className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
              <div className="flex items-center gap-2">
                <IndianRupee className="h-5 w-5 text-indigo-600" />
                <h2 className="text-lg font-semibold">Rent Schedules</h2>
              </div>
              {!schedules || schedules.length === 0 ? (
                <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No rent schedules generated yet.</p>
              ) : (
                <div className="mt-4 divide-y divide-slate-100 dark:divide-slate-800">
                  {schedules.map((s) => (
                    <div key={s.id} className="flex items-center justify-between py-3 text-sm">
                      <div>
                        <p className="font-medium">Due: {s.due_date}</p>
                        <p className="text-xs text-slate-500 dark:text-slate-400">
                          {formatINRFromPaise(s.amount_paise)} • {s.status}
                        </p>
                      </div>
                      {s.status === "pending" ? (
                        <button
                          type="button"
                          onClick={() =>
                            payMut.mutate({
                              tenancy_id: s.tenancy_id,
                              schedule_id: s.id,
                              amount_paise: s.amount_paise,
                            })
                          }
                          className="rounded-lg bg-[#0F172A] px-3 py-1.5 text-xs font-semibold text-white hover:bg-[#1E293B]"
                        >
                          Record Payment
                        </button>
                      ) : (
                        <span className="inline-flex items-center gap-1 text-xs font-medium text-emerald-700">
                          <CheckCircle2 className="h-4 w-4" /> Paid
                        </span>
                      )}
                    </div>
                  ))}
                </div>
              )}
            </section>

            {/* Deposits & Settlements */}
            <section className="grid gap-6 md:grid-cols-2">
              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <div className="flex items-center gap-2">
                  <Shield className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold">Security Deposits</h2>
                </div>
                {!deposits || deposits.length === 0 ? (
                  <p className="mt-3 text-sm text-slate-500 dark:text-slate-400">No deposit records.</p>
                ) : (
                  deposits.map((d) => (
                    <div key={d.id} className="mt-4 rounded-xl bg-[#F8FAFC] dark:bg-slate-800 p-4 text-sm">
                      <p className="font-semibold">{formatINRFromPaise(d.held_amount_paise)}</p>
                      <p className="text-xs capitalize text-slate-500 dark:text-slate-400">Status: {d.status}</p>
                    </div>
                  ))
                )}
              </div>

              <div className="rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6">
                <div className="flex items-center gap-2">
                  <ClipboardCheck className="h-5 w-5 text-indigo-600" />
                  <h2 className="text-lg font-semibold">Inspections & Settlements</h2>
                </div>
                {(inspections ?? []).map((i) => (
                  <div
                    key={i.id}
                    className="mt-3 flex items-center justify-between rounded-xl bg-[#F8FAFC] dark:bg-slate-800 p-3 text-xs"
                  >
                    <div>
                      <p className="font-semibold capitalize">
                        {i.inspection_type.replace("_", " ")} Inspection
                      </p>
                      <p className="text-slate-500 dark:text-slate-400">Status: {i.status}</p>
                    </div>
                    {i.status !== "acknowledged" && (
                      <button
                        type="button"
                        onClick={() => ackMut.mutate(i.id)}
                        className="rounded-md bg-[#0F172A] px-2.5 py-1 text-white"
                      >
                        Acknowledge
                      </button>
                    )}
                  </div>
                ))}
                {(settlements ?? []).map((st) => (
                  <div
                    key={st.id}
                    className="mt-3 rounded-xl border border-indigo-100 bg-indigo-50/40 p-3 text-xs"
                  >
                    <p className="font-semibold">
                      Refundable: {formatINRFromPaise(st.refundable_amount_paise)} (Deductions:{" "}
                      {formatINRFromPaise(st.total_deductions_paise)})
                    </p>
                    <p className="mt-1 capitalize text-slate-600 dark:text-slate-400">Status: {st.status}</p>
                    {st.status === "proposed" && (
                      <div className="mt-2 flex gap-2">
                        <button
                          type="button"
                          onClick={() => settleMut.mutate({ id: st.id, action: "accept" })}
                          className="rounded-md bg-[#0F172A] px-2.5 py-1 text-white"
                        >
                          Accept
                        </button>
                        <button
                          type="button"
                          onClick={() => settleMut.mutate({ id: st.id, action: "dispute" })}
                          className="rounded-md border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-2.5 py-1"
                        >
                          Dispute
                        </button>
                      </div>
                    )}
                  </div>
                ))}
              </div>
            </section>
          </div>
        )}
      </main>
    </div>
  );
}
