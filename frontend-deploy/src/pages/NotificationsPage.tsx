import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bell, Check } from "lucide-react";
import { useEffect } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchNotifications, markNotificationRead } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function NotificationsPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: notifications, isLoading } = useQuery({
    queryKey: ["notifications", accessToken],
    queryFn: () => fetchNotifications(accessToken!),
    enabled: Boolean(accessToken),
  });

  const readMutation = useMutation({
    mutationFn: (id: string) => markNotificationRead(accessToken!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["notifications"] }),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-4xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Notifications</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Updates on enquiries, messages, and property visits.
        </p>

        <div className="mt-6 space-y-3">
          {isLoading ? (
            <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
              Loading notifications...
            </div>
          ) : !notifications || notifications.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
              <Bell className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">You are all caught up.</p>
            </div>
          ) : (
            notifications.map((n) => (
              <div
                key={n.id}
                className={`flex items-center justify-between gap-4 rounded-xl border p-4 ${
                  n.is_read
                    ? "border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 text-slate-600 dark:text-slate-400"
                    : "border-indigo-200 bg-indigo-50/40 text-[#0F172A] dark:text-white"
                }`}
              >
                <div>
                  <p className="text-sm font-semibold">{n.title}</p>
                  <p className="mt-0.5 text-sm">{n.body}</p>
                  <p className="mt-1 text-xs text-slate-400">
                    {new Date(n.created_at).toLocaleString("en-IN")}
                  </p>
                </div>
                {!n.is_read && (
                  <button
                    type="button"
                    onClick={() => readMutation.mutate(n.id)}
                    className="inline-flex items-center gap-1 rounded-lg border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 px-3 py-1.5 text-xs font-medium text-slate-700 dark:text-slate-200 hover:bg-slate-50"
                  >
                    <Check className="h-3.5 w-3.5" />
                    Mark read
                  </button>
                )}
              </div>
            ))
          )}
        </div>
      </main>
    </div>
  );
}
