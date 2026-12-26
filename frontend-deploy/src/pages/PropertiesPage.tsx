import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { AlertCircle, Building2, LayoutGrid, List, Plus } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  createListing,
  createProperty,
  fetchMyListings,
  fetchMyProperties,
  formatINRFromPaise,
  updateListingStatus,
  type CreatePropertyPayload,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

const STEPS = ["Basic Info", "Location", "Pricing", "Preview"];

export function PropertiesPage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const { accessToken, user } = useAuthStore();

  useEffect(() => {
    if (!accessToken) {
      navigate("/login", { replace: true });
    }
  }, [accessToken, navigate]);

  const [step, setStep] = useState(0);
  const [viewMode, setViewMode] = useState<"list" | "grid">("list");

  const [title, setTitle] = useState("");
  const [propertyType, setPropertyType] =
    useState<CreatePropertyPayload["property_type"]>("apartment");
  const [bhk, setBhk] = useState("2");
  const [areaSqft, setAreaSqft] = useState("1150");
  const [furnishing, setFurnishing] =
    useState<CreatePropertyPayload["furnishing"]>("semi_furnished");
  const [line1, setLine1] = useState("");
  const [locality, setLocality] = useState("");
  const [city, setCity] = useState("");
  const [stateName, setStateName] = useState("");
  const [pincode, setPincode] = useState("");
  const [rentInr, setRentInr] = useState("35000");
  const [depositInr, setDepositInr] = useState("120000");
  const [headline, setHeadline] = useState("");
  const [description, setDescription] = useState("");

  const { data: properties } = useQuery({
    queryKey: ["my-properties", accessToken],
    queryFn: () => fetchMyProperties(accessToken!),
    enabled: Boolean(accessToken),
  });

  const { data: myListings, isLoading } = useQuery({
    queryKey: ["my-listings", accessToken],
    queryFn: () => fetchMyListings(accessToken!),
    enabled: Boolean(accessToken),
  });

  const createMutation = useMutation({
    mutationFn: async () => {
      const prop = await createProperty(accessToken!, {
        title,
        property_type: propertyType,
        bhk: bhk ? Number(bhk) : undefined,
        area_sqft: areaSqft ? Number(areaSqft) : undefined,
        furnishing,
        address: {
          line1,
          locality,
          city,
          state: stateName,
          pincode,
        },
      });
      return createListing(accessToken!, {
        property_id: prop.id,
        headline: headline || title,
        description,
        monthly_rent_paise: Math.round(Number(rentInr) * 100),
        security_deposit_paise: Math.round(Number(depositInr) * 100),
        status: "active",
      });
    },
    onSuccess: () => {
      setStep(0);
      setTitle("");
      setLine1("");
      setLocality("");
      setCity("");
      setStateName("");
      setPincode("");
      setHeadline("");
      setDescription("");
      queryClient.invalidateQueries({ queryKey: ["my-properties"] });
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });

  const statusMutation = useMutation({
    mutationFn: ({
      listingId,
      status,
    }: {
      listingId: string;
      status: "active" | "paused";
    }) => updateListingStatus(accessToken!, listingId, status),
    onSuccess: () => {
      queryClient.invalidateQueries({ queryKey: ["my-listings"] });
      queryClient.invalidateQueries({ queryKey: ["listings"] });
    },
  });

  function handleSubmit(e: FormEvent) {
    e.preventDefault();
    if (step < STEPS.length - 1) {
      setStep((s) => s + 1);
      return;
    }
    createMutation.mutate();
  }

  if (user && user.role !== "landlord" && user.role !== "broker" && user.role !== "admin") {
    return (
      <div className="min-h-screen bg-[#F8FAFC] dark:bg-[#0B1120]">
        <Navbar />
        <div className="mx-auto max-w-3xl px-4 py-12">
          <div className="rounded-xl border border-amber-200 bg-amber-50 p-6 text-sm text-amber-800 dark:border-amber-900 dark:bg-amber-950/40 dark:text-amber-300">
            Property management is available for Landlord and Broker accounts.{" "}
            <Link to="/marketplace" className="font-semibold underline">
              Browse Marketplace
            </Link>
          </div>
        </div>
      </div>
    );
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />

      <main className="mx-auto max-w-7xl px-4 py-10 sm:px-6 lg:px-8">
        <div className="flex items-center justify-between">
          <div>
            <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              Portfolio & Listings
            </p>
            <h1 className="mt-1 text-3xl font-bold tracking-tight">My Properties</h1>
          </div>
          <span className="text-sm text-slate-600 dark:text-slate-400">
            {properties ? `${properties.length} properties` : ""}
          </span>
        </div>

        <div className="mt-8 grid gap-8 lg:grid-cols-12">
          {/* 4-Step Property Wizard */}
          <form
            onSubmit={handleSubmit}
            className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-5"
          >
            <div className="flex items-center justify-between">
              <div className="flex items-center gap-2">
                <Plus className="h-5 w-5 text-[#10B981]" />
                <h2 className="text-lg font-semibold">Add Property Wizard</h2>
              </div>
              <span className="text-xs font-medium text-slate-500 dark:text-slate-400">
                Step {step + 1} / {STEPS.length}
              </span>
            </div>

            <div className="grid grid-cols-4 gap-1.5">
              {STEPS.map((label, idx) => (
                <button
                  key={label}
                  type="button"
                  onClick={() => setStep(idx)}
                  className={`rounded-lg py-1.5 text-[11px] font-semibold transition ${
                    idx === step
                      ? "bg-[#243B64] text-white"
                      : idx < step
                        ? "bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60"
                        : "bg-slate-100 text-slate-500 dark:bg-slate-800 dark:text-slate-400"
                  }`}
                >
                  {label}
                </button>
              ))}
            </div>

            {createMutation.isError && (
              <div className="flex items-start gap-2 rounded-lg border border-red-200 bg-red-50 p-3 text-xs text-red-700 dark:border-red-900 dark:bg-red-950/40 dark:text-red-300">
                <AlertCircle className="mt-0.5 h-4 w-4 shrink-0" />
                <span>{createMutation.error.message}</span>
              </div>
            )}

            {step === 0 && (
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  minLength={3}
                  value={title}
                  onChange={(e) => setTitle(e.target.value)}
                  placeholder="Property title (e.g. Indiranagar 2BHK)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                  type="text"
                  required
                  minLength={5}
                  value={headline}
                  onChange={(e) => setHeadline(e.target.value)}
                  placeholder="Listing headline (e.g. Bright 2BHK near Metro)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
                <div className="grid grid-cols-2 gap-3">
                  <select
                    value={propertyType}
                    onChange={(e) =>
                      setPropertyType(e.target.value as CreatePropertyPayload["property_type"])
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  >
                    <option value="apartment">Apartment</option>
                    <option value="independent_house">Independent House</option>
                    <option value="villa">Villa</option>
                    <option value="studio">Studio</option>
                    <option value="pg_coliving">PG / Co-living</option>
                  </select>
                  <select
                    value={furnishing}
                    onChange={(e) =>
                      setFurnishing(e.target.value as CreatePropertyPayload["furnishing"])
                    }
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  >
                    <option value="unfurnished">Unfurnished</option>
                    <option value="semi_furnished">Semi-Furnished</option>
                    <option value="fully_furnished">Fully Furnished</option>
                  </select>
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    min={1}
                    value={bhk}
                    onChange={(e) => setBhk(e.target.value)}
                    placeholder="BHK"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                  <input
                    type="number"
                    min={50}
                    value={areaSqft}
                    onChange={(e) => setAreaSqft(e.target.value)}
                    placeholder="Area (sq.ft)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
              </div>
            )}

            {step === 1 && (
              <div className="space-y-3">
                <input
                  type="text"
                  required
                  minLength={3}
                  value={line1}
                  onChange={(e) => setLine1(e.target.value)}
                  placeholder="Address line 1"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={locality}
                    onChange={(e) => setLocality(e.target.value)}
                    placeholder="Locality"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                  <input
                    type="text"
                    required
                    value={city}
                    onChange={(e) => setCity(e.target.value)}
                    placeholder="City"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="text"
                    required
                    value={stateName}
                    onChange={(e) => setStateName(e.target.value)}
                    placeholder="State"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                  <input
                    type="text"
                    required
                    minLength={6}
                    value={pincode}
                    onChange={(e) => setPincode(e.target.value)}
                    placeholder="Pincode"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
              </div>
            )}

            {step === 2 && (
              <div className="space-y-3">
                <div className="grid grid-cols-2 gap-3">
                  <input
                    type="number"
                    required
                    min={1}
                    value={rentInr}
                    onChange={(e) => setRentInr(e.target.value)}
                    placeholder="Monthly Rent (INR)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                  <input
                    type="number"
                    required
                    min={0}
                    value={depositInr}
                    onChange={(e) => setDepositInr(e.target.value)}
                    placeholder="Deposit (INR)"
                    className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <textarea
                  rows={4}
                  value={description}
                  onChange={(e) => setDescription(e.target.value)}
                  placeholder="Listing description (amenities, parking, society rules...)"
                  className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
              </div>
            )}

            {step === 3 && (
              <div className="space-y-2 rounded-xl border border-slate-200 bg-[#F8FAFC] p-4 text-xs dark:border-slate-700 dark:bg-slate-800">
                <p className="text-sm font-bold">{headline || title || "Untitled Property"}</p>
                <p className="text-slate-600 dark:text-slate-300">
                  {bhk} BHK {propertyType.replace("_", " ")} • {areaSqft} sq.ft •{" "}
                  {furnishing.replace("_", " ")}
                </p>
                <p className="text-slate-600 dark:text-slate-300">
                  {[line1, locality, city, stateName, pincode].filter(Boolean).join(", ")}
                </p>
                <p className="pt-1 font-semibold text-[#10B981]">
                  Rent: ₹{Number(rentInr || 0).toLocaleString("en-IN")}/mo • Deposit: ₹
                  {Number(depositInr || 0).toLocaleString("en-IN")}
                </p>
              </div>
            )}

            <div className="flex items-center justify-between gap-3 pt-2">
              {step > 0 ? (
                <button
                  type="button"
                  onClick={() => setStep((s) => Math.max(0, s - 1))}
                  className="rounded-xl border border-slate-200 px-4 py-2 text-sm font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200"
                >
                  Back
                </button>
              ) : (
                <span />
              )}
              <button
                type="submit"
                disabled={createMutation.isPending}
                className="rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b2d4d] disabled:opacity-60"
              >
                {step < STEPS.length - 1
                  ? "Next Step"
                  : createMutation.isPending
                    ? "Publishing..."
                    : "Save & Publish Listing"}
              </button>
            </div>
          </form>

          {/* My Listings List / Grid */}
          <div className="space-y-4 lg:col-span-7">
            <div className="flex items-center justify-between">
              <h2 className="text-lg font-semibold">Your Listings</h2>
              <div className="flex items-center gap-1 rounded-xl border border-slate-200 bg-white p-1 dark:border-slate-800 dark:bg-slate-900">
                <button
                  type="button"
                  onClick={() => setViewMode("list")}
                  aria-label="List view"
                  className={`rounded-lg p-1.5 ${
                    viewMode === "list"
                      ? "bg-[#243B64] text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <List className="h-4 w-4" />
                </button>
                <button
                  type="button"
                  onClick={() => setViewMode("grid")}
                  aria-label="Grid view"
                  className={`rounded-lg p-1.5 ${
                    viewMode === "grid"
                      ? "bg-[#243B64] text-white"
                      : "text-slate-500 dark:text-slate-400"
                  }`}
                >
                  <LayoutGrid className="h-4 w-4" />
                </button>
              </div>
            </div>

            {isLoading ? (
              <div className="rounded-xl border border-slate-200 bg-white p-6 text-sm text-slate-600 dark:border-slate-800 dark:bg-slate-900 dark:text-slate-400">
                Loading your listings...
              </div>
            ) : !myListings || myListings.length === 0 ? (
              <div className="rounded-2xl border border-dashed border-slate-300 bg-white p-10 text-center dark:border-slate-700 dark:bg-slate-900">
                <Building2 className="mx-auto h-8 w-8 text-slate-400" />
                <p className="mt-2 text-sm text-slate-600 dark:text-slate-400">
                  No listings published yet. Complete the wizard on the left.
                </p>
              </div>
            ) : (
              <div
                className={
                  viewMode === "grid" ? "grid gap-4 sm:grid-cols-2" : "space-y-4"
                }
              >
                {myListings.slice(0, 30).map((item) => (
                  <div
                    key={item.id}
                    className="flex flex-col justify-between gap-4 rounded-xl border border-slate-200 bg-white p-5 dark:border-slate-800 dark:bg-slate-900 sm:flex-row sm:items-center"
                  >
                    <div>
                      <div className="flex items-center gap-2">
                        <span
                          className={`rounded-full px-2.5 py-0.5 text-xs font-medium capitalize ${
                            item.status === "active"
                              ? "bg-emerald-50 text-emerald-700 dark:bg-emerald-950/60 dark:text-emerald-300"
                              : "bg-slate-100 text-slate-700 dark:bg-slate-800 dark:text-slate-300"
                          }`}
                        >
                          {item.status}
                        </span>
                        <span className="text-xs text-slate-500 dark:text-slate-400">
                          {item.property.locality}, {item.property.city}
                        </span>
                      </div>
                      <Link
                        to={`/listings/${item.id}`}
                        className="mt-1.5 block text-base font-semibold hover:text-[#10B981]"
                      >
                        {item.headline}
                      </Link>
                      <p className="mt-1 text-sm text-slate-600 dark:text-slate-400">
                        {formatINRFromPaise(item.monthly_rent_paise)} / mo • Deposit{" "}
                        {formatINRFromPaise(item.security_deposit_paise)}
                      </p>
                    </div>

                    {item.status !== "flagged" && (
                      <button
                        type="button"
                        onClick={() =>
                          statusMutation.mutate({
                            listingId: item.id,
                            status: item.status === "active" ? "paused" : "active",
                          })
                        }
                        className="shrink-0 rounded-lg border border-slate-200 px-3.5 py-2 text-xs font-semibold text-slate-700 hover:bg-slate-50 dark:border-slate-700 dark:text-slate-200 dark:hover:bg-slate-800"
                      >
                        {item.status === "active" ? "Pause" : "Activate"}
                      </button>
                    )}
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>
      </main>
    </div>
  );
}
