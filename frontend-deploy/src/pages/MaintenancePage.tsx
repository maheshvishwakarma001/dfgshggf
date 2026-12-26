import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Wrench } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  createMaintenanceRequest,
  createVendor,
  fetchMaintenanceRequests,
  fetchTenancies,
  fetchVendors,
  formatINRFromPaise,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function MaintenancePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const [tenancyId, setTenancyId] = useState("");
  const [title, setTitle] = useState("");
  const [description, setDescription] = useState("");
  const [category, setCategory] = useState("plumbing");
  const [priority, setPriority] = useState("medium");

  const [vendorName, setVendorName] = useState("");
  const [vendorPhone, setVendorPhone] = useState("");

  const { data: tenancies } = useQuery({
    queryKey: ["tenancies", accessToken],
    queryFn: () => fetchTenancies(accessToken!),
    enabled: Boolean(accessToken),
  });

  useEffect(() => {
    if (!tenancyId && tenancies && tenancies.length > 0) {
      setTenancyId(tenancies[0].id);
    }
  }, [tenancies, tenancyId]);

  const { data: requests, isLoading } = useQuery({
    queryKey: ["maintenance-requests", accessToken],
    queryFn: () => fetchMaintenanceRequests(accessToken!),
    enabled: Boolean(accessToken),
  });

  const isManager =
    user?.role === "landlord" || user?.role === "property_manager" || user?.role === "admin";

  const { data: vendors } = useQuery({
    queryKey: ["vendors", accessToken],
    queryFn: () => fetchVendors(accessToken!),
    enabled: Boolean(accessToken && isManager),
  });

  const reqMut = useMutation({
    mutationFn: () =>
      createMaintenanceRequest(accessToken!, {
        tenancy_id: tenancyId,
        title,
        description,
        category,
        priority,
      }),
    onSuccess: () => {
      setTitle("");
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["maintenance-requests"] });
    },
  });

  const vendorMut = useMutation({
    mutationFn: () =>
      createVendor(accessToken!, {
        name: vendorName,
        category,
        phone: vendorPhone,
      }),
    onSuccess: () => {
      setVendorName("");
      setVendorPhone("");
      queryClient.invalidateQueries({ queryKey: ["vendors"] });
    },
  });

  function handleSubmitRequest(e: FormEvent) {
    e.preventDefault();
    if (!tenancyId) return;
    reqMut.mutate();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Maintenance & Vendors</h1>
        <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
          Report property issues, assign vendors, and track work order costs.
        </p>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          <div className="space-y-6 lg:col-span-5">
            <form
              onSubmit={handleSubmitRequest}
              className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
            >
              <h2 className="text-base font-semibold">Report Maintenance Issue</h2>
              <select
                value={tenancyId}
                onChange={(e) => setTenancyId(e.target.value)}
                required
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
              >
                <option value="">Select tenancy...</option>
                {(tenancies ?? []).map((t) => (
                  <option key={t.id} value={t.id}>
                    Tenancy ({t.start_date} • {t.status})
                  </option>
                ))}
              </select>
              <input
                type="text"
                required
                minLength={3}
                value={title}
                onChange={(e) => setTitle(e.target.value)}
                placeholder="Issue summary (e.g. Kitchen sink leak)"
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
              />
              <div className="grid grid-cols-2 gap-3">
                <select
                  value={category}
                  onChange={(e) => setCategory(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="plumbing">Plumbing</option>
                  <option value="electrical">Electrical</option>
                  <option value="appliances">Appliances</option>
                  <option value="carpentry">Carpentry</option>
                  <option value="painting">Painting</option>
                  <option value="other">Other</option>
                </select>
                <select
                  value={priority}
                  onChange={(e) => setPriority(e.target.value)}
                  className="rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-3 py-2 text-sm"
                >
                  <option value="low">Low</option>
                  <option value="medium">Medium</option>
                  <option value="high">High</option>
                  <option value="urgent">Urgent</option>
                </select>
              </div>
              <textarea
                required
                minLength={5}
                rows={3}
                value={description}
                onChange={(e) => setDescription(e.target.value)}
                placeholder="Describe the issue..."
                className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
              />
              <button
                type="submit"
                disabled={reqMut.isPending || !tenancyId}
                className="w-full rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
              >
                {reqMut.isPending ? "Submitting..." : "Submit Request"}
              </button>
            </form>

            {isManager && (
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  vendorMut.mutate();
                }}
                className="space-y-3 rounded-2xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-6 shadow-2xs"
              >
                <h2 className="text-base font-semibold">Add Service Vendor</h2>
                <input
                  type="text"
                  required
                  value={vendorName}
                  onChange={(e) => setVendorName(e.target.value)}
                  placeholder="Vendor name"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                />
                <input
                  type="text"
                  required
                  value={vendorPhone}
                  onChange={(e) => setVendorPhone(e.target.value)}
                  placeholder="Phone number"
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 px-3 py-2 text-sm"
                />
                <button
                  type="submit"
                  disabled={vendorMut.isPending}
                  className="w-full rounded-lg border border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 px-4 py-2 text-sm font-semibold text-[#0F172A] dark:text-white hover:bg-slate-50"
                >
                  Add Vendor ({vendors?.length ?? 0} saved)
                </button>
              </form>
            )}
          </div>

          <div className="space-y-4 lg:col-span-7">
            <h2 className="text-lg font-semibold">Requests</h2>
            {isLoading ? (
              <div className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-8 text-sm text-slate-600 dark:text-slate-400">
                Loading requests...
              </div>
            ) : !requests || requests.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 dark:border-slate-700 bg-white dark:bg-slate-900 p-12 text-center">
                <Wrench className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">No maintenance requests yet.</p>
              </div>
            ) : (
              requests.map((r) => (
                <div
                  key={r.id}
                  className="rounded-xl border border-slate-200 dark:border-slate-800 bg-white dark:bg-slate-900 p-5 shadow-2xs"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-indigo-50 px-2.5 py-0.5 text-xs font-medium capitalize text-indigo-700">
                      {r.status.replace("_", " ")}
                    </span>
                    <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                      {r.category} • {r.priority}
                    </span>
                  </div>
                  <h3 className="mt-2 text-base font-semibold">{r.title}</h3>
                  <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">{r.description}</p>
                  {r.work_orders.length > 0 && (
                    <div className="mt-3 border-t border-slate-100 dark:border-slate-800 pt-2 text-xs text-slate-500 dark:text-slate-400">
                      Work orders: {r.work_orders.length} • Est.{" "}
                      {formatINRFromPaise(r.work_orders[0].estimated_cost_paise)}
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
