import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bot, ShieldAlert, Sparkles } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  decidePendingAiAction,
  fetchAiStatus,
  fetchPendingAiActions,
  runAiAnalysis,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

const AGENTS = [
  { value: "agreement_intelligence", label: "Agreement Intelligence" },
  { value: "listing_intelligence", label: "Listing Intelligence" },
  { value: "maintenance_coordinator", label: "Maintenance Coordinator" },
  { value: "inspection_assistant", label: "Inspection Assistant" },
  { value: "settlement_assistant", label: "Deposit Settlement Assistant" },
  { value: "broker_productivity", label: "Broker Productivity" },
  { value: "tenant_assistant", label: "Tenant Assistant" },
  { value: "landlord_assistant", label: "Landlord Assistant" },
];

export function AIAssistantPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const [agentType, setAgentType] = useState("agreement_intelligence");
  const [prompt, setPrompt] = useState("");
  const [proposeAction, setProposeAction] = useState(false);

  const { data: aiStatus } = useQuery({
    queryKey: ["ai-status"],
    queryFn: fetchAiStatus,
  });

  const { data: pendingActions } = useQuery({
    queryKey: ["ai-pending-actions", accessToken],
    queryFn: () => fetchPendingAiActions(accessToken!),
    enabled: Boolean(accessToken),
  });

  const analyzeMut = useMutation({
    mutationFn: () =>
      runAiAnalysis(accessToken!, {
        agent_type: agentType,
        prompt,
        propose_action: proposeAction,
      }),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["ai-pending-actions"] });
    },
  });

  const decideMut = useMutation({
    mutationFn: ({ id, decision }: { id: string; decision: "approved" | "rejected" }) =>
      decidePendingAiAction(accessToken!, id, decision),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["ai-pending-actions"] }),
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    analyzeMut.mutate();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">RentSafe AI Assistant</h1>
            <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
              Backend-governed AI agents with role permissions and human-approval gates.
            </p>
          </div>
          <span
            className={`inline-flex items-center gap-1.5 rounded-full px-3 py-1 text-xs font-medium ${
              aiStatus?.configured
                ? "bg-emerald-50 text-emerald-700"
                : "bg-amber-50 text-amber-700"
            }`}
          >
            <Bot className="h-3.5 w-3.5" />
            {aiStatus?.configured
              ? `Provider: ${aiStatus.provider} (${aiStatus.model || "default"})`
              : "AI Provider Not Configured"}
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs lg:col-span-7"
          >
            <div className="flex items-center gap-2">
              <Sparkles className="h-5 w-5 text-indigo-600" />
              <h2 className="text-base font-semibold">Run AI Analysis</h2>
            </div>

            <select
              value={agentType}
              onChange={(e) => setAgentType(e.target.value)}
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
            >
              {AGENTS.map((a) => (
                <option key={a.value} value={a.value}>
                  {a.label}
                </option>
              ))}
            </select>

            <textarea
              required
              minLength={3}
              rows={4}
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
              placeholder="Paste agreement clauses, maintenance details, or ask a question..."
              className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm outline-none focus:border-indigo-600"
            />

            <label className="flex items-center gap-2 text-xs text-slate-600 dark:text-slate-400">
              <input
                type="checkbox"
                checked={proposeAction}
                onChange={(e) => setProposeAction(e.target.checked)}
                className="rounded border-slate-300 dark:border-slate-700"
              />
              Queue recommendation for explicit human approval
            </label>

            {analyzeMut.isError && (
              <div className="flex items-start gap-2 rounded-lg border border-amber-200 bg-amber-50 p-3 text-xs text-amber-800">
                <ShieldAlert className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{analyzeMut.error.message}</span>
              </div>
            )}

            <button
              type="submit"
              disabled={analyzeMut.isPending}
              className="rounded-lg bg-[#0F172A] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
            >
              {analyzeMut.isPending ? "Analyzing..." : "Run Agent"}
            </button>

            {analyzeMut.data && (
              <div className="mt-4 rounded-xl border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800 p-4">
                <p className="text-xs font-semibold text-indigo-600">
                  {analyzeMut.data.provider} • {analyzeMut.data.model}
                </p>
                <p className="mt-2 whitespace-pre-line text-sm text-[#0F172A] dark:text-white">
                  {analyzeMut.data.content}
                </p>
              </div>
            )}
          </form>

          <div className="space-y-4 lg:col-span-5">
            <h2 className="text-base font-semibold">Pending Human Approvals</h2>
            {!pendingActions || pendingActions.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-8 text-center text-sm text-slate-500 dark:text-slate-400">
                No AI recommendations awaiting approval.
              </div>
            ) : (
              pendingActions.map((act) => (
                <div
                  key={act.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-4 text-xs shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="font-semibold capitalize text-[#0F172A] dark:text-white">
                      {act.agent_type.replace("_", " ")}
                    </span>
                    <span className="rounded-full bg-indigo-50 px-2 py-0.5 font-medium capitalize text-indigo-700">
                      {act.status.replace("_", " ")}
                    </span>
                  </div>
                  <p className="mt-2 line-clamp-3 text-slate-600 dark:text-slate-400">
                    {act.payload_json?.recommendation}
                  </p>
                  {act.status === "pending_approval" && (
                    <div className="mt-3 flex gap-2">
                      <button
                        type="button"
                        onClick={() => decideMut.mutate({ id: act.id, decision: "approved" })}
                        className="rounded-md bg-[#0F172A] px-3 py-1 font-semibold text-white"
                      >
                        Approve
                      </button>
                      <button
                        type="button"
                        onClick={() => decideMut.mutate({ id: act.id, decision: "rejected" })}
                        className="rounded-md border border-slate-300 dark:border-slate-700 px-3 py-1 font-semibold text-slate-700 dark:text-slate-200"
                      >
                        Reject
                      </button>
                    </div>
                  )}
                </div>
              ))
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
