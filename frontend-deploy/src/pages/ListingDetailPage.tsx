import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { ArrowLeft, Bookmark, Building2, Calendar, MapPin, MessageSquare } from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useParams } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  createEnquiry,
  fetchListingDetail,
  fetchSavedListings,
  formatINRFromPaise,
  requestPropertyVisit,
  submitApplication,
  toggleSavedListing,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function ListingDetailPage() {
  const { listingId } = useParams<{ listingId: string }>();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  const [enquiryMsg, setEnquiryMsg] = useState("");
  const [visitDate, setVisitDate] = useState("");
  const [visitType, setVisitType] = useState<"in_person" | "virtual">("in_person");
  const [moveInDate, setMoveInDate] = useState("");
  const [employment, setEmployment] = useState("Salaried");
  const [monthlyIncomeInr, setMonthlyIncomeInr] = useState("100000");

  const { data: listing, isLoading, isError, error } = useQuery({
    queryKey: ["listing", listingId],
    queryFn: () => fetchListingDetail(listingId!),
    enabled: Boolean(listingId),
  });

  const { data: saved } = useQuery({
    queryKey: ["saved-listings", accessToken],
    queryFn: () => fetchSavedListings(accessToken!),
    enabled: Boolean(accessToken),
  });

  const isSaved = Boolean(listing && saved?.some((s) => s.id === listing.id));

  const saveMutation = useMutation({
    mutationFn: () => toggleSavedListing(accessToken!, listing!.id, isSaved),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["saved-listings"] }),
  });

  const enquiryMutation = useMutation({
    mutationFn: () =>
      createEnquiry(accessToken!, {
        listing_id: listing!.id,
        message: enquiryMsg,
      }),
    onSuccess: () => {
      setEnquiryMsg("");
      queryClient.invalidateQueries({ queryKey: ["conversations"] });
    },
  });

  const visitMutation = useMutation({
    mutationFn: () =>
      requestPropertyVisit(accessToken!, {
        listing_id: listing!.id,
        scheduled_at: new Date(visitDate).toISOString(),
        visit_type: visitType,
      }),
    onSuccess: () => {
      setVisitDate("");
      queryClient.invalidateQueries({ queryKey: ["visits"] });
    },
  });

  const applicationMutation = useMutation({
    mutationFn: () =>
      submitApplication(accessToken!, {
        listing_id: listing!.id,
        move_in_date: moveInDate,
        lease_months: 11,
        occupants_count: 1,
        employment_status: employment,
        monthly_income_paise: Math.round(Number(monthlyIncomeInr) * 100),
      }),
    onSuccess: () => {
      setMoveInDate("");
      queryClient.invalidateQueries({ queryKey: ["applications"] });
    },
  });

  function handleEnquiry(e: FormEvent) {
    e.preventDefault();
    enquiryMutation.mutate();
  }

  function handleVisit(e: FormEvent) {
    e.preventDefault();
    visitMutation.mutate();
  }

  const isOwnListing = Boolean(user && listing && user.id === listing.created_by_id);

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-5xl px-4 py-10 sm:px-6 lg:px-8">
        <Link
          to="/marketplace"
          className="inline-flex items-center gap-1.5 text-sm font-medium text-slate-600 hover:text-[#111827] dark:text-slate-400 dark:hover:text-white"
        >
          <ArrowLeft className="h-4 w-4" />
          Back to Marketplace
        </Link>

        {isLoading ? (
          <div className="mt-6 h-64 animate-pulse rounded-2xl border border-slate-200 bg-white p-8 dark:border-slate-800 dark:bg-slate-800/60" />
        ) : isError || !listing ? (
          <div className="mt-6 rounded-xl border border-red-200 bg-red-50 p-6 text-sm text-red-700 dark:border-red-900/60 dark:bg-red-950/40 dark:text-red-300">
            {error instanceof Error ? error.message : "Listing could not be loaded."}
          </div>
        ) : (
          <div className="mt-6 grid gap-8 lg:grid-cols-12">
            <div className="rounded-2xl border border-slate-200 bg-white p-8 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-8">
              <div className="flex items-start justify-between gap-4">
                <div>
                  <span className="inline-flex items-center gap-1.5 rounded-md bg-indigo-50 px-2.5 py-1 text-xs font-medium capitalize text-indigo-700 dark:bg-indigo-950/60 dark:text-indigo-300">
                    <Building2 className="h-3.5 w-3.5" />
                    {listing.property.property_type.replace("_", " ")}
                  </span>
                  <h1 className="mt-3 text-2xl font-bold text-[#111827] dark:text-white sm:text-3xl">
                    {listing.headline}
                  </h1>
                  <p className="mt-2 flex items-center gap-1.5 text-sm text-slate-600 dark:text-slate-400">
                    <MapPin className="h-4 w-4 text-slate-400" />
                    {[
                      listing.property.locality,
                      listing.property.city,
                      listing.property.state,
                      listing.property.pincode,
                    ]
                      .filter(Boolean)
                      .join(", ")}
                  </p>
                </div>

                {accessToken && (
                  <button
                    type="button"
                    onClick={() => saveMutation.mutate()}
                    className={`inline-flex items-center gap-1.5 rounded-lg border px-3 py-2 text-sm font-medium transition ${
                      isSaved
                        ? "border-indigo-200 bg-indigo-50 text-indigo-700 dark:border-indigo-800 dark:bg-indigo-950/60 dark:text-indigo-300"
                        : "border-slate-200 bg-white text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-200 dark:hover:bg-slate-700"
                    }`}
                  >
                    <Bookmark className="h-4 w-4" fill={isSaved ? "currentColor" : "none"} />
                    {isSaved ? "Saved" : "Save"}
                  </button>
                )}
              </div>

              <div className="mt-8 grid grid-cols-3 gap-4 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-sm dark:border-slate-700 dark:bg-slate-800">
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Configuration</p>
                  <p className="mt-1 font-semibold text-[#111827] dark:text-white">
                    {listing.property.bhk ? `${listing.property.bhk} BHK` : "Standard"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Area</p>
                  <p className="mt-1 font-semibold text-[#111827] dark:text-white">
                    {listing.property.area_sqft ? `${listing.property.area_sqft} sq.ft` : "—"}
                  </p>
                </div>
                <div>
                  <p className="text-xs text-slate-500 dark:text-slate-400">Furnishing</p>
                  <p className="mt-1 font-semibold capitalize text-[#111827] dark:text-white">
                    {listing.property.furnishing.replace("_", " ")}
                  </p>
                </div>
              </div>

              <div className="mt-6">
                <h2 className="text-base font-semibold text-[#111827] dark:text-white">
                  Description
                </h2>
                <p className="mt-2 whitespace-pre-line text-sm leading-relaxed text-slate-600 dark:text-slate-300">
                  {listing.description || "No additional description provided."}
                </p>
              </div>
            </div>

            <aside className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-4">
              <p className="text-xs font-semibold uppercase tracking-wider text-slate-500 dark:text-slate-400">
                Rental Terms
              </p>
              <div className="mt-4 space-y-3 border-b border-slate-100 pb-5 dark:border-slate-800">
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Monthly Rent</span>
                  <span className="text-2xl font-bold text-[#111827] dark:text-white">
                    {formatINRFromPaise(listing.monthly_rent_paise)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Security Deposit</span>
                  <span className="text-base font-semibold text-[#111827] dark:text-white">
                    {formatINRFromPaise(listing.security_deposit_paise)}
                  </span>
                </div>
                <div className="flex items-baseline justify-between">
                  <span className="text-sm text-slate-600 dark:text-slate-400">Currency</span>
                  <span className="text-sm font-medium text-slate-700 dark:text-slate-200">
                    {listing.currency}
                  </span>
                </div>
              </div>

              {!accessToken ? (
                <div className="mt-5 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs text-slate-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-300">
                  <Link
                    to="/login"
                    className="font-semibold text-[#243B64] hover:underline dark:text-emerald-400"
                  >
                    Sign in
                  </Link>{" "}
                  to send an enquiry or schedule a visit.
                </div>
              ) : isOwnListing ? (
                <p className="mt-5 text-xs text-slate-500">
                  This is your listing. Manage enquiries in Messages and Visits.
                </p>
              ) : (
                <div className="mt-5 space-y-6">
                  <form onSubmit={handleEnquiry} className="space-y-2.5">
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <MessageSquare className="h-3.5 w-3.5 text-indigo-600" />
                      Send Enquiry
                    </label>
                    <textarea
                      required
                      minLength={5}
                      rows={3}
                      value={enquiryMsg}
                      onChange={(e) => setEnquiryMsg(e.target.value)}
                      placeholder="Ask about availability, society rules, or parking..."
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    {enquiryMutation.isError && (
                      <p className="text-xs text-red-600">{enquiryMutation.error.message}</p>
                    )}
                    {enquiryMutation.isSuccess && (
                      <p className="text-xs text-emerald-700">
                        Enquiry sent!{" "}
                        <Link to="/messages" className="font-semibold underline">
                          Open Messages
                        </Link>
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={enquiryMutation.isPending}
                      className="w-full rounded-lg bg-[#0F172A] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1E293B] disabled:opacity-60"
                    >
                      {enquiryMutation.isPending ? "Sending..." : "Send Enquiry"}
                    </button>
                  </form>

                  <form
                    onSubmit={handleVisit}
                    className="space-y-2.5 border-t border-slate-100 pt-5"
                  >
                    <label className="flex items-center gap-1.5 text-xs font-semibold uppercase tracking-wider text-slate-500">
                      <Calendar className="h-3.5 w-3.5 text-indigo-600" />
                      Schedule Visit
                    </label>
                    <input
                      type="datetime-local"
                      required
                      value={visitDate}
                      onChange={(e) => setVisitDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <select
                      value={visitType}
                      onChange={(e) =>
                        setVisitType(e.target.value as "in_person" | "virtual")
                      }
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    >
                      <option value="in_person">In-person visit</option>
                      <option value="virtual">Virtual video tour</option>
                    </select>
                    {visitMutation.isError && (
                      <p className="text-xs text-red-600">{visitMutation.error.message}</p>
                    )}
                    {visitMutation.isSuccess && (
                      <p className="text-xs text-emerald-700">
                        Visit requested!{" "}
                        <Link to="/visits" className="font-semibold underline">
                          View Visits
                        </Link>
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={visitMutation.isPending}
                      className="w-full rounded-lg border border-slate-300 bg-white px-4 py-2 text-sm font-semibold text-[#0F172A] hover:bg-slate-50 disabled:opacity-60 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100 dark:hover:bg-slate-700"
                    >
                      {visitMutation.isPending ? "Requesting..." : "Request Visit"}
                    </button>
                  </form>

                  <form
                    onSubmit={(e) => {
                      e.preventDefault();
                      applicationMutation.mutate();
                    }}
                    className="space-y-2.5 border-t border-slate-100 pt-5"
                  >
                    <label className="block text-xs font-semibold uppercase tracking-wider text-slate-500">
                      Apply to Rent (11 Months)
                    </label>
                    <input
                      type="date"
                      required
                      value={moveInDate}
                      onChange={(e) => setMoveInDate(e.target.value)}
                      className="w-full rounded-lg border border-slate-300 bg-white px-3 py-2 text-sm text-slate-900 outline-none focus:border-indigo-600 dark:border-slate-700 dark:bg-slate-800 dark:text-slate-100"
                    />
                    <input
                      type="text"
                      required
                      value={employment}
                      onChange={(e) => setEmployment(e.target.value)}
                      placeholder="Employment status"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
                    />
                    <input
                      type="number"
                      required
                      min={0}
                      value={monthlyIncomeInr}
                      onChange={(e) => setMonthlyIncomeInr(e.target.value)}
                      placeholder="Monthly income (INR)"
                      className="w-full rounded-lg border border-slate-300 px-3 py-2 text-sm outline-none focus:border-indigo-600"
                    />
                    {applicationMutation.isError && (
                      <p className="text-xs text-red-600">
                        {applicationMutation.error.message}
                      </p>
                    )}
                    {applicationMutation.isSuccess && (
                      <p className="text-xs text-emerald-700">
                        Application submitted!{" "}
                        <Link to="/applications" className="font-semibold underline">
                          View Applications
                        </Link>
                      </p>
                    )}
                    <button
                      type="submit"
                      disabled={applicationMutation.isPending}
                      className="w-full rounded-lg bg-indigo-600 px-4 py-2 text-sm font-semibold text-white hover:bg-indigo-500 disabled:opacity-60"
                    >
                      {applicationMutation.isPending ? "Submitting..." : "Submit Application"}
                    </button>
                  </form>
                </div>
              )}
            </aside>
          </div>
        )}
      </main>
    </div>
  );
}
