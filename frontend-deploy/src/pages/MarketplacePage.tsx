import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { Bookmark, Building2, MapPin, Search } from "lucide-react";
import { useState } from "react";
import { Link, useSearchParams } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  fetchSavedListings,
  formatINRFromPaise,
  searchListings,
  toggleSavedListing,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function MarketplacePage() {
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);
  const [searchParams] = useSearchParams();

  const [q, setQ] = useState(searchParams.get("q") || "");
  const [city, setCity] = useState(searchParams.get("city") || "");
  const [bhk, setBhk] = useState<string>(searchParams.get("bhk") || "");
  const [furnishing, setFurnishing] = useState("");
  const [maxRentInr, setMaxRentInr] = useState(searchParams.get("max_rent_inr") || "");
  const [sortBy, setSortBy] = useState<"recommended" | "rent_asc" | "rent_desc">("recommended");
  const [page, setPage] = useState(1);

  const { data, isLoading, isError, error } = useQuery({
    queryKey: ["listings", q, city, bhk, furnishing, maxRentInr, page],
    retry: 1,
    queryFn: () =>
      searchListings({
        q: q.trim() || undefined,
        city: city.trim() || undefined,
        bhk: bhk ? Number(bhk) : undefined,
        furnishing: furnishing || undefined,
        max_rent_paise: maxRentInr ? Number(maxRentInr) * 100 : undefined,
        page,
        page_size: 21,
      }),
  });

  const { data: saved } = useQuery({
    queryKey: ["saved-listings", accessToken],
    queryFn: () => fetchSavedListings(accessToken!),
    enabled: Boolean(accessToken),
  });

  const savedIds = new Set((saved ?? []).map((item) => item.id));

  const saveMutation = useMutation({
    mutationFn: ({ listingId, isSaved }: { listingId: string; isSaved: boolean }) =>
      toggleSavedListing(accessToken!, listingId, isSaved),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["saved-listings"] });
    },
  });

  const hasActiveFilters = Boolean(q || city || bhk || furnishing || maxRentInr);

  const sortedItems = [...(data?.items ?? [])].sort((a, b) => {
    if (sortBy === "rent_asc") return a.monthly_rent_paise - b.monthly_rent_paise;
    if (sortBy === "rent_desc") return b.monthly_rent_paise - a.monthly_rent_paise;
    return 0;
  });

  function resetFilters() {
    setQ("");
    setCity("");
    setBhk("");
    setFurnishing("");
    setMaxRentInr("");
    setSortBy("recommended");
    setPage(1);
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              Verified Rental Marketplace
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">
              Discover rental homes
            </h1>
          </div>
          <div className="flex items-center gap-3">
            <select
              value={sortBy}
              onChange={(e) =>
                setSortBy(e.target.value as "recommended" | "rent_asc" | "rent_desc")
              }
              aria-label="Sort listings"
              className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 outline-none dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
            >
              <option value="recommended">Sort: Recommended</option>
              <option value="rent_asc">Rent: Low to High</option>
              <option value="rent_desc">Rent: High to Low</option>
            </select>
            {hasActiveFilters && (
              <button
                type="button"
                onClick={resetFilters}
                className="rounded-xl border border-slate-200 bg-white px-3 py-1.5 text-xs font-medium text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Reset
              </button>
            )}
            <p className="text-sm text-slate-600 dark:text-slate-400">
              {data
                ? `${data.total.toLocaleString("en-IN")} active ${data.total === 1 ? "listing" : "listings"}`
                : ""}
            </p>
          </div>
        </div>

        {/* Filters */}
        <div className="mt-6 grid gap-3 rounded-2xl border border-slate-200 bg-white p-4 shadow-2xs dark:border-slate-800 dark:bg-slate-900 sm:grid-cols-2 lg:grid-cols-5">
          <div className="relative">
            <Search className="pointer-events-none absolute left-3 top-3 h-4 w-4 text-slate-400" />
            <input
              type="text"
              value={q}
              onChange={(e) => {
                setQ(e.target.value);
                setPage(1);
              }}
              placeholder="Search locality or title..."
              className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] py-2 pl-9 pr-3 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
            />
          </div>
          <input
            type="text"
            value={city}
            onChange={(e) => {
              setCity(e.target.value);
              setPage(1);
            }}
            placeholder="City (e.g. Bengaluru, Mumbai)"
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
          <select
            value={bhk}
            onChange={(e) => {
              setBhk(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">Any BHK</option>
            <option value="1">1 BHK</option>
            <option value="2">2 BHK</option>
            <option value="3">3 BHK</option>
            <option value="4">4+ BHK</option>
          </select>
          <select
            value={furnishing}
            onChange={(e) => {
              setFurnishing(e.target.value);
              setPage(1);
            }}
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          >
            <option value="">Any Furnishing</option>
            <option value="unfurnished">Unfurnished</option>
            <option value="semi_furnished">Semi-Furnished</option>
            <option value="fully_furnished">Fully Furnished</option>
          </select>
          <input
            type="number"
            min={0}
            value={maxRentInr}
            onChange={(e) => {
              setMaxRentInr(e.target.value);
              setPage(1);
            }}
            placeholder="Max rent (INR)"
            className="w-full rounded-xl border border-slate-300 bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
          />
        </div>

        {/* Results */}
        <div className="mt-8">
          {isLoading ? (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {[1, 2, 3].map((n) => (
                <div
                  key={n}
                  className="h-56 animate-pulse rounded-2xl border border-slate-200 bg-white p-6 dark:border-slate-800 dark:bg-slate-800/60"
                />
              ))}
            </div>
          ) : isError ? (
            <div className="rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
              {error instanceof Error ? error.message : "Could not load listings."}
            </div>
          ) : !data || data.items.length === 0 ? (
            <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-12 text-center dark:border-slate-700 dark:bg-slate-900">
              <Building2 className="mx-auto h-8 w-8 text-slate-400" />
              <h2 className="mt-3 text-base font-semibold text-[#0F172A] dark:text-white">
                No matching listings found
              </h2>
              <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                Try clearing filters or check back as landlords publish properties.
              </p>
            </div>
          ) : (
            <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
              {sortedItems.map((item) => {
                const isSaved = savedIds.has(item.id);
                return (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                  >
                    <div>
                      <div className="flex items-start justify-between gap-3">
                        <span className="inline-flex rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium capitalize text-indigo-700">
                          {item.property.property_type.replace("_", " ")}
                          {item.property.bhk ? ` • ${item.property.bhk} BHK` : ""}
                        </span>
                        {accessToken && (
                          <button
                            type="button"
                            onClick={() =>
                              saveMutation.mutate({ listingId: item.id, isSaved })
                            }
                            aria-label={isSaved ? "Remove saved listing" : "Save listing"}
                            className={`rounded-lg p-1.5 transition ${
                              isSaved
                                ? "bg-indigo-50 text-indigo-600"
                                : "text-slate-400 hover:bg-slate-100 hover:text-slate-700"
                            }`}
                          >
                            <Bookmark
                              className="h-4 w-4"
                              fill={isSaved ? "currentColor" : "none"}
                            />
                          </button>
                        )}
                      </div>

                      <Link to={`/listings/${item.id}`} className="mt-3 block">
                        <h3 className="text-lg font-semibold text-[#111827] hover:text-[#243B64] dark:text-white dark:hover:text-emerald-400">
                          {item.headline}
                        </h3>
                      </Link>

                      <p className="mt-1.5 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                        <MapPin className="h-4 w-4 shrink-0 text-slate-400" />
                        {[item.property.locality, item.property.city].filter(Boolean).join(", ")}
                      </p>
                    </div>

                    <div className="mt-6 border-t border-slate-100 pt-4 dark:border-slate-800">
                      <div className="flex items-baseline justify-between">
                        <div>
                          <span className="text-xl font-bold text-[#111827] dark:text-white">
                            {formatINRFromPaise(item.monthly_rent_paise)}
                          </span>
                          <span className="text-xs text-slate-500 dark:text-slate-400"> / month</span>
                        </div>
                        <span className="text-xs capitalize text-slate-500 dark:text-slate-400">
                          {item.property.furnishing.replace("_", " ")}
                        </span>
                      </div>
                      <p className="mt-1 text-xs text-slate-500 dark:text-slate-400">
                        Security deposit: {formatINRFromPaise(item.security_deposit_paise)}
                      </p>
                    </div>
                  </div>
                );
              })}
            </div>
          )}

          {data && data.total > data.page_size && (
            <div className="mt-10 flex items-center justify-between border-t border-slate-200 pt-6 dark:border-slate-800">
              <button
                type="button"
                disabled={page <= 1}
                onClick={() => setPage((p) => Math.max(1, p - 1))}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Previous
              </button>
              <span className="text-sm text-slate-600 dark:text-slate-400">
                Page {page} of {Math.ceil(data.total / data.page_size)}
              </span>
              <button
                type="button"
                disabled={page >= Math.ceil(data.total / data.page_size)}
                onClick={() => setPage((p) => p + 1)}
                className="rounded-xl border border-slate-200 bg-white px-4 py-2 text-sm font-medium text-slate-700 transition hover:bg-slate-50 disabled:cursor-not-allowed disabled:opacity-50 dark:border-slate-700 dark:bg-slate-900 dark:text-slate-200"
              >
                Next
              </button>
            </div>
          )}
        </div>
      </main>
    </div>
  );
}
