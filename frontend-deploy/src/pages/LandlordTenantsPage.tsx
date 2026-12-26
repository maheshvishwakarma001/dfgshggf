import { useQuery } from "@tanstack/react-query";
import { Users } from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchLandlordTenants, formatINRFromPaise } from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function LandlordTenantsPage() {
  const navigate = useNavigate();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: tenants, isLoading, isError, error } = useQuery({
    queryKey: ["landlord-tenants", accessToken],
    queryFn: () => fetchLandlordTenants(accessToken!),
    enabled: Boolean(accessToken),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <h1 className="text-2xl font-bold tracking-tight">Tenant Directory</h1>
            <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
              Authorized active and historical tenants across your properties.
            </p>
          </div>
          <Link
            to="/tenancy"
            className="rounded-xl bg-[#243B64] px-4 py-2 text-xs font-semibold text-white hover:bg-[#1b2d4d]"
          >
            Open Rent Ledger
          </Link>
        </div>

        <div className="mt-6">
          {isLoading ? (
            <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          ) : isError ? (
            <div className="rounded-2xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
              {error instanceof Error ? error.message : "Could not load tenant directory."}
            </div>
          ) : !tenants || tenants.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <Users className="mx-auto h-8 w-8 text-slate-400" />
              <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                No tenants yet. Approve an application and execute an agreement to onboard a tenant.
              </p>
            </div>
          ) : (
            <div className="grid gap-4 sm:grid-cols-2">
              {tenants.map((t) => (
                <div
                  key={t.tenancy_id}
                  className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex items-center justify-between">
                    <span className="rounded-full bg-emerald-50 px-2.5 py-0.5 text-xs font-semibold capitalize text-[#10B981] dark:bg-emerald-950/60">
                      {t.tenancy_status.replace("_", " ")}
                    </span>
                    <span className="text-xs text-slate-500 dark:text-slate-400">
                      {t.start_date} → {t.end_date}
                    </span>
                  </div>
                  <h2 className="mt-3 text-base font-bold">{t.tenant_name}</h2>
                  <p className="text-xs text-slate-500 dark:text-slate-400">{t.tenant_email}</p>
                  <p className="mt-3 text-sm font-medium">{t.property_title}</p>
                  <p className="mt-1 text-sm font-bold text-[#10B981]">
                    {formatINRFromPaise(t.monthly_rent_paise)} / month
                  </p>
                </div>
              ))}
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
