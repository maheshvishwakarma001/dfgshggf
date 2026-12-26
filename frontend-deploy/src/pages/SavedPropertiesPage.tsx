import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, MapPin } from "lucide-react";
import { useEffect } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { EmptyState } from "../components/ui/EmptyState";
import {
  fetchSavedListings,
  formatINRFromPaise,
  toggleSavedListing,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function SavedPropertiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: saved, isLoading } = useQuery({
    queryKey: ["saved-listings", accessToken],
    queryFn: () => fetchSavedListings(accessToken!),
    enabled: Boolean(accessToken),
  });

  const removeMut = useMutation({
    mutationFn: (listingId: string) => toggleSavedListing(accessToken!, listingId, true),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-listings"] }),
  });

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#0F172A] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Saved Properties</h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Your bookmarked rental homes across India.
        </p>

        <div className="mt-6">
          {isLoading ? (
            <div className="h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
          ) : !saved || saved.length === 0 ? (
            <EmptyState
              icon={Bookmark}
              title="No saved properties yet"
              description="Bookmark listings in the marketplace to compare them here."
              actionLabel="Explore Marketplace"
              actionTo="/marketplace"
            />
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {saved.map((item) => (
                <div
                  key={item.id}
                  className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900"
                >
                  <div>
                    <div className="flex items-start justify-between">
                      <span className="rounded-md bg-indigo-50 px-2.5 py-0.5 text-xs font-medium text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                        {item.property.bhk ? `${item.property.bhk} BHK` : "Property"}
                      </span>
                      <button
                        type="button"
                        onClick={() => removeMut.mutate(item.id)}
                        className="text-indigo-600 hover:text-red-500 dark:text-emerald-400"
                        aria-label="Remove saved listing"
                      >
                        <Bookmark className="h-4 w-4" fill="currentColor" />
                      </button>
                    </div>
                    <Link
                      to={`/listings/${item.id}`}
                      className="mt-3 block text-base font-semibold hover:text-[#10B981]"
                    >
                      {item.headline}
                    </Link>
                    <p className="mt-1 flex items-center gap-1 text-xs text-slate-500 dark:text-slate-400">
                      <MapPin className="h-3.5 w-3.5" />
                      {[item.property.locality, item.property.city].filter(Boolean).join(", ")}
                    </p>
                  </div>

                  <p className="mt-4 border-t border-slate-100 pt-3 text-lg font-bold dark:border-slate-800">
                    {formatINRFromPaise(item.monthly_rent_paise)}
                    <span className="text-xs font-normal text-slate-500"> / mo</span>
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
