import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { MessageSquare, Send } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchConversations, fetchMessages, sendMessage } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function MessagesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();
  const [selectedId, setSelectedId] = useState<string | null>(null);
  const [body, setBody] = useState("");

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: conversations, isLoading } = useQuery({
    queryKey: ["conversations", accessToken],
    queryFn: () => fetchConversations(accessToken!),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (!selectedId && conversations && conversations.length > 0) {
      setSelectedId(conversations[0].id);
    }
  }, [conversations, selectedId]);

  const { data: messages } = useQuery({
    queryKey: ["messages", selectedId, accessToken],
    queryFn: () => fetchMessages(accessToken!, selectedId!),
    enabled: Boolean(accessToken && selectedId),
  });

  const sendMutation = useMutation({
    mutationFn: () => sendMessage(accessToken!, selectedId!, body),
    onSuccess: () => {
      setBody("");
      queryClient.invalidateQueries({ queryKey: ["messages", selectedId] });
    },
  });

  function handleSend(e: FormEvent) {
    e.preventDefault();
    if (!selectedId || !body.trim()) return;
    sendMutation.mutate();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Messages</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Conversations with prospective tenants, landlords, and brokers.
        </p>

        {isLoading ? (
          <div className="mt-6 rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
            Loading conversations...
          </div>
        ) : !conversations || conversations.length === 0 ? (
          <div className="mt-6 rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
            <MessageSquare className="mx-auto h-8 w-8 text-slate-400" />
            <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
              No conversations yet. Send an enquiry on any listing to start chatting.
            </p>
          </div>
        ) : (
          <div className="mt-6 grid gap-6 lg:grid-cols-12">
            <div className="space-y-2 lg:col-span-4">
              {conversations.map((c) => (
                <button
                  key={c.id}
                  type="button"
                  onClick={() => setSelectedId(c.id)}
                  className={`w-full rounded-xl border p-4 text-left transition ${
                    selectedId === c.id
                      ? "border-indigo-300 bg-indigo-50/50"
                      : "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 hover:bg-slate-50"
                  }`}
                >
                  <p className="text-sm font-semibold text-[#0F172A] dark:text-white">{c.subject}</p>
                  <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                    {new Date(c.created_at).toLocaleDateString("en-IN")}
                  </p>
                </button>
              ))}
            </div>

            <div className="flex h-[480px] flex-col justify-between rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 lg:col-span-8">
              <div className="flex-1 space-y-3 overflow-y-auto pr-2">
                {(messages ?? []).map((m) => {
                  const isMine = m.sender_id === user?.id;
                  return (
                    <div
                      key={m.id}
                      className={`flex ${isMine ? "justify-end" : "justify-start"}`}
                    >
                      <div
                        className={`max-w-[75%] rounded-xl px-4 py-2.5 text-sm ${
                          isMine
                            ? "bg-[#0F172A] text-white"
                            : "border border-slate-200 dark:border-slate-800 bg-[#F8FAFC] dark:bg-slate-800 text-[#0F172A] dark:text-white"
                        }`}
                      >
                        <p>{m.body}</p>
                        <p
                          className={`mt-1 text-[10px] ${
                            isMine ? "text-slate-300" : "text-slate-400"
                          }`}
                        >
                          {new Date(m.created_at).toLocaleTimeString("en-IN", {
                            hour: "2-digit",
                            minute: "2-digit",
                          })}
                        </p>
                      </div>
                    </div>
                  );
                })}
              </div>

              <form
                onSubmit={handleSend}
                className="mt-4 flex gap-2 border-t border-slate-100 dark:border-slate-800 pt-4"
              >
                <input
                  type="text"
                  required
                  value={body}
                  onChange={(e) => setBody(e.target.value)}
                  placeholder="Write a message..."
                  className="flex-1 rounded-lg border border-slate-300 dark:border-slate-700 px-3.5 py-2 text-sm outline-none focus:border-indigo-600"
                />
                <button
                  type="submit"
                  disabled={sendMutation.isPending}
                  className="inline-flex items-center gap-1.5 rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
                >
                  <Send className="h-4 w-4" />
                  Send
                </button>
              </form>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
