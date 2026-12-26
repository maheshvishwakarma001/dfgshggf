import { useQuery } from "@tanstack/react-query";
import { motion } from "framer-motion";
import {
  ArrowRight,
  BadgeCheck,
  Building2,
  CheckCircle2,
  ChevronLeft,
  ChevronRight,
  FileCheck2,
  Heart,
  Home,
  IndianRupee,
  Lock,
  MapPin,
  Search,
  ShieldCheck,
  Sparkles,
} from "lucide-react";
import { FormEvent, useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import { fetchApiHealth, formatINRFromPaise, searchListings } from "../lib/api";

const HERO_WORDS = [
  "Find",
  "a",
  "place.",
  "Build",
  "trust.",
  "Rent",
  "with",
  "confidence.",
];

const TRUST_CARDS = [
  {
    icon: ShieldCheck,
    title: "Verified Properties",
    points: [
      "Property verification checks",
      "Owner identity verification",
      "Authentic property information",
    ],
  },
  {
    icon: FileCheck2,
    title: "Secure Rental Journey",
    points: [
      "Structured document management",
      "Versioned agreement tracking",
      "Transparent communication logs",
    ],
  },
  {
    icon: IndianRupee,
    title: "Transparent Transactions",
    points: [
      "Exact paise-level rent tracking",
      "Idempotent payment history",
      "Protected deposit records",
    ],
  },
];

const TESTIMONIALS = [
  {
    quote:
      "Every clause, rent receipt, and move-in inspection photo stayed in one place. Moving in felt structured instead of stressful.",
    name: "Ananya Nair",
    role: "Tenant • Bengaluru",
    verified: "Verified Tenancy",
  },
  {
    quote:
      "Managing three apartments used to mean scattered spreadsheets. RentSafe gives me clear rent schedules, vendor tracking, and deposit ledgers.",
    name: "Vikram Rao",
    role: "Landlord • Pune",
    verified: "Verified Owner",
  },
  {
    quote:
      "My clients trust the transparent application and agreement workflow. Visit scheduling and follow-ups take half the time.",
    name: "Rohan Verma",
    role: "Authorized Broker • Mumbai",
    verified: "Verified Broker",
  },
];

export function LandingPage() {
  const navigate = useNavigate();
  const [searchLocation, setSearchLocation] = useState("");
  const [propertyType, setPropertyType] = useState("");
  const [maxBudget, setMaxBudget] = useState("60000");
  const [bedrooms, setBedrooms] = useState("");
  const [testimonialIdx, setTestimonialIdx] = useState(0);
  const [likedIds, setLikedIds] = useState<Record<string, boolean>>({});

  const { data: health } = useQuery({
    queryKey: ["api-health"],
    queryFn: fetchApiHealth,
    retry: false,
  });

  const { data: featuredData, isLoading: featuredLoading } = useQuery({
    queryKey: ["featured-listings"],
    queryFn: () => searchListings({}),
    retry: false,
  });

  function handleSmartSearch(e: FormEvent) {
    e.preventDefault();
    const qs = new URLSearchParams();
    if (searchLocation.trim()) qs.set("city", searchLocation.trim());
    if (bedrooms) qs.set("bhk", bedrooms);
    if (maxBudget) qs.set("max_rent_inr", maxBudget);
    if (propertyType) qs.set("q", propertyType);
    navigate(`/marketplace?${qs.toString()}`);
  }

  const featuredListings = (featuredData?.items ?? []).slice(0, 6);
  const activeTestimonial = TESTIMONIALS[testimonialIdx];

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />

      <main>
        {/* Section 2 — Hero */}
        <section className="relative overflow-hidden border-b border-[#E2E8F0] bg-white dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="mx-auto max-w-7xl px-4 pb-20 pt-12 sm:px-6 lg:px-8 lg:pb-28 lg:pt-20">
            <div className="grid items-center gap-12 lg:grid-cols-12">
              <div className="lg:col-span-7">
                <motion.div
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.4 }}
                  className="inline-flex items-center gap-2 rounded-full border border-emerald-200 bg-emerald-50/80 px-3.5 py-1 text-xs font-semibold text-emerald-800 dark:border-emerald-800/60 dark:bg-emerald-950/50 dark:text-emerald-300"
                >
                  <ShieldCheck className="h-3.5 w-3.5 text-[#10B981]" />
                  AI-Powered Indian Rental Ecosystem
                </motion.div>

                <h1 className="mt-6 text-4xl font-bold tracking-tight text-[#111827] dark:text-white sm:text-5xl lg:text-[54px] lg:leading-[1.1]">
                  {HERO_WORDS.map((word, idx) => (
                    <motion.span
                      key={`${word}-${idx}`}
                      initial={{ opacity: 0, y: 12 }}
                      animate={{ opacity: 1, y: 0 }}
                      transition={{ duration: 0.35, delay: idx * 0.045 }}
                      className={`mr-2.5 inline-block ${
                        idx >= 6 ? "text-[#243B64] dark:text-emerald-400" : ""
                      }`}
                    >
                      {word}
                    </motion.span>
                  ))}
                </h1>

                <motion.p
                  initial={{ opacity: 0, y: 10 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.35 }}
                  className="mt-5 max-w-2xl text-base leading-relaxed text-[#64748B] dark:text-slate-300 sm:text-lg"
                >
                  A smarter rental ecosystem connecting tenants, landlords and property
                  professionals through transparency, verification and simpler rental management.
                </motion.p>

                <motion.div
                  initial={{ opacity: 0, y: 12 }}
                  animate={{ opacity: 1, y: 0 }}
                  transition={{ duration: 0.45, delay: 0.45 }}
                  className="mt-8 flex flex-wrap items-center gap-3.5"
                >
                  <Link
                    to="/marketplace"
                    className="inline-flex items-center gap-2 rounded-xl bg-[#243B64] px-6 py-3.5 text-sm font-semibold text-white shadow-sm transition hover:scale-[1.01] hover:bg-[#1b2d4d]"
                  >
                    Explore Properties
                    <ArrowRight className="h-4 w-4" />
                  </Link>
                  <Link
                    to="/register"
                    className="inline-flex items-center gap-2 rounded-xl border border-[#E2E8F0] bg-white px-6 py-3.5 text-sm font-semibold text-[#111827] transition hover:bg-slate-50 dark:border-slate-700 dark:bg-slate-800 dark:text-white dark:hover:bg-slate-700"
                  >
                    List Your Property
                  </Link>
                </motion.div>

                <div className="mt-10 flex flex-wrap items-center gap-6 text-xs font-medium text-[#64748B] dark:text-slate-400">
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    Integer-paise rent & deposit ledger
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                    State-aware rental agreements
                  </span>
                  <span className="inline-flex items-center gap-1.5">
                    <span
                      className={`h-2 w-2 rounded-full ${
                        health?.status === "ok" ? "bg-[#10B981]" : "bg-amber-500"
                      }`}
                    />
                    {health?.status === "ok" ? "Platform API Live" : "Checking API"}
                  </span>
                </div>
              </div>

              {/* Visual Composition: Architectural Preview + Floating Property Card */}
              <div className="lg:col-span-5">
                <motion.div
                  initial={{ opacity: 0, scale: 0.97 }}
                  animate={{ opacity: 1, scale: 1 }}
                  transition={{ duration: 0.55 }}
                  className="relative rounded-3xl border border-[#E2E8F0] bg-gradient-to-br from-[#243B64] via-[#1E3A5F] to-[#0F172A] p-6 text-white shadow-xl dark:border-slate-700"
                >
                  <div className="flex items-center justify-between border-b border-white/10 pb-4">
                    <div className="flex items-center gap-2">
                      <Home className="h-4 w-4 text-[#10B981]" />
                      <span className="text-xs font-semibold tracking-wide text-slate-200">
                        FEATURED VERIFIED RESIDENCE
                      </span>
                    </div>
                    <motion.span
                      initial={{ scale: 0.8, opacity: 0 }}
                      animate={{ scale: 1, opacity: 1 }}
                      transition={{ delay: 0.4, duration: 0.35 }}
                      className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/20 px-2.5 py-1 text-[11px] font-semibold text-emerald-300 ring-1 ring-[#10B981]/40"
                    >
                      <BadgeCheck className="h-3.5 w-3.5" />
                      Owner Verified
                    </motion.span>
                  </div>

                  {/* Subtle architectural SVG illustration */}
                  <div className="my-5 rounded-2xl border border-white/10 bg-white/5 p-5">
                    <div className="flex items-center justify-between text-xs text-slate-300">
                      <span className="inline-flex items-center gap-1">
                        <MapPin className="h-3.5 w-3.5 text-[#10B981]" />
                        Indiranagar, Bengaluru
                      </span>
                      <span>2 BHK • 1,180 sq.ft</span>
                    </div>
                    <p className="mt-3 text-xl font-bold">Bright 2BHK near Metro</p>
                    <div className="mt-4 flex items-baseline justify-between border-t border-white/10 pt-4">
                      <div>
                        <p className="text-[11px] text-slate-300">Monthly Rent</p>
                        <p className="text-2xl font-bold text-white">₹42,000</p>
                      </div>
                      <div className="text-right">
                        <p className="text-[11px] text-slate-300">Deposit Protected</p>
                        <p className="text-sm font-semibold text-emerald-300">₹1,50,000</p>
                      </div>
                    </div>
                  </div>

                  {/* Floating Trust Indicator */}
                  <motion.div
                    animate={{ y: [0, -4, 0] }}
                    transition={{ repeat: Infinity, duration: 4, ease: "easeInOut" }}
                    className="flex items-center justify-between rounded-2xl bg-white px-4 py-3 text-[#111827] shadow-md dark:bg-slate-800 dark:text-white"
                  >
                    <div className="flex items-center gap-2.5">
                      <div className="flex h-8 w-8 items-center justify-center rounded-lg bg-emerald-50 text-[#10B981] dark:bg-emerald-950/60">
                        <Lock className="h-4 w-4" />
                      </div>
                      <div>
                        <p className="text-xs font-semibold">Agreement & Inspection Ready</p>
                        <p className="text-[11px] text-[#64748B] dark:text-slate-400">
                          Digital approval + Move-in checklist
                        </p>
                      </div>
                    </div>
                    <span className="text-xs font-bold text-[#10B981]">100%</span>
                  </motion.div>
                </motion.div>
              </div>
            </div>
          </div>
        </section>

        {/* Section 3 — Smart Property Search */}
        <section className="relative z-10 mx-auto -mt-10 max-w-6xl px-4 sm:px-6 lg:px-8">
          <form
            onSubmit={handleSmartSearch}
            className="grid gap-3 rounded-2xl border border-[#E2E8F0] bg-white p-4 shadow-lg dark:border-slate-800 dark:bg-slate-900 md:grid-cols-5"
          >
            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Location
              </label>
              <input
                type="text"
                value={searchLocation}
                onChange={(e) => setSearchLocation(e.target.value)}
                placeholder="Bengaluru, Mumbai..."
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Property Type
              </label>
              <select
                value={propertyType}
                onChange={(e) => setPropertyType(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">All Types</option>
                <option value="Apartment">Apartment</option>
                <option value="Villa">Villa</option>
                <option value="Studio">Studio</option>
              </select>
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Max Budget: ₹{Number(maxBudget).toLocaleString("en-IN")}
              </label>
              <input
                type="range"
                min={10000}
                max={150000}
                step={5000}
                value={maxBudget}
                onChange={(e) => setMaxBudget(e.target.value)}
                className="mt-3 w-full accent-[#243B64]"
              />
            </div>

            <div>
              <label className="block text-[11px] font-semibold uppercase tracking-wider text-[#64748B] dark:text-slate-400">
                Bedrooms
              </label>
              <select
                value={bedrooms}
                onChange={(e) => setBedrooms(e.target.value)}
                className="mt-1 w-full rounded-xl border border-[#E2E8F0] bg-[#F8FAFC] px-3 py-2 text-sm outline-none focus:border-[#243B64] dark:border-slate-700 dark:bg-slate-800 dark:text-white"
              >
                <option value="">Any BHK</option>
                <option value="1">1 BHK</option>
                <option value="2">2 BHK</option>
                <option value="3">3 BHK</option>
                <option value="4">4+ BHK</option>
              </select>
            </div>

            <div className="flex items-end">
              <button
                type="submit"
                className="inline-flex w-full items-center justify-center gap-2 rounded-xl bg-[#243B64] px-4 py-2.5 text-sm font-semibold text-white transition hover:bg-[#1b2d4d]"
              >
                <Search className="h-4 w-4" />
                Search
              </button>
            </div>
          </form>
        </section>

        {/* Section 4 — Trust & Verification */}
        <section id="trust" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              Trust & Verification
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
              Because Your Next Home Deserves More Than Just a Listing.
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            {TRUST_CARDS.map((card, idx) => {
              const Icon = card.icon;
              return (
                <motion.div
                  key={card.title}
                  initial={{ opacity: 0, y: 16 }}
                  whileInView={{ opacity: 1, y: 0 }}
                  viewport={{ once: true, amount: 0.2 }}
                  transition={{ duration: 0.4, delay: idx * 0.08 }}
                  className="rounded-2xl border border-[#E2E8F0] bg-white p-7 shadow-2xs transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                >
                  <div className="flex h-11 w-11 items-center justify-center rounded-xl bg-[#243B64]/10 text-[#243B64] dark:bg-slate-800 dark:text-[#10B981]">
                    <Icon className="h-5 w-5" />
                  </div>
                  <h3 className="mt-5 text-lg font-semibold text-[#111827] dark:text-white">
                    {card.title}
                  </h3>
                  <ul className="mt-4 space-y-2.5 text-sm text-[#64748B] dark:text-slate-400">
                    {card.points.map((pt) => (
                      <li key={pt} className="flex items-center gap-2">
                        <CheckCircle2 className="h-4 w-4 shrink-0 text-[#10B981]" />
                        <span>{pt}</span>
                      </li>
                    ))}
                  </ul>
                </motion.div>
              );
            })}
          </div>
        </section>

        {/* Section 5 — Featured Properties */}
        <section className="border-y border-[#E2E8F0] bg-white py-20 dark:border-slate-800 dark:bg-[#0F172A]">
          <div className="mx-auto max-w-7xl px-4 sm:px-6 lg:px-8">
            <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-end">
              <div>
                <p className="text-xs font-semibold uppercase tracking-wider text-[#243B64] dark:text-emerald-400">
                  Featured Properties
                </p>
                <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
                  Explore active verified rentals
                </h2>
              </div>
              <Link
                to="/marketplace"
                className="inline-flex items-center gap-1.5 text-sm font-semibold text-[#243B64] hover:text-[#10B981] dark:text-emerald-400"
              >
                View all properties
                <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            {featuredLoading ? (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {[1, 2, 3].map((n) => (
                  <div
                    key={n}
                    className="h-64 animate-pulse rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] dark:border-slate-800 dark:bg-slate-800"
                  />
                ))}
              </div>
            ) : featuredListings.length === 0 ? (
              <div className="mt-8 rounded-2xl border border-dashed border-[#E2E8F0] p-10 text-center text-sm text-[#64748B] dark:border-slate-700 dark:text-slate-400">
                No active listings published yet.{" "}
                <Link to="/register" className="font-semibold text-[#243B64] underline dark:text-emerald-400">
                  List a property
                </Link>{" "}
                to see it featured here.
              </div>
            ) : (
              <div className="mt-8 grid gap-6 sm:grid-cols-2 lg:grid-cols-3">
                {featuredListings.map((item) => {
                  const liked = Boolean(likedIds[item.id]);
                  return (
                    <div
                      key={item.id}
                      className="group overflow-hidden rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] transition hover:-translate-y-0.5 hover:shadow-md dark:border-slate-800 dark:bg-slate-900"
                    >
                      <div className="relative flex h-40 flex-col justify-between bg-gradient-to-br from-[#243B64] to-[#1E293B] p-4 text-white">
                        <div className="flex items-center justify-between">
                          <span className="inline-flex items-center gap-1 rounded-full bg-[#10B981]/20 px-2.5 py-0.5 text-[11px] font-semibold text-emerald-300">
                            <BadgeCheck className="h-3.5 w-3.5" />
                            Verified
                          </span>
                          <button
                            type="button"
                            onClick={() =>
                              setLikedIds((prev) => ({ ...prev, [item.id]: !prev[item.id] }))
                            }
                            aria-label="Toggle wishlist"
                            className="rounded-full bg-white/15 p-1.5 transition hover:scale-110"
                          >
                            <Heart
                              className="h-4 w-4"
                              fill={liked ? "#EF4444" : "none"}
                              color={liked ? "#EF4444" : "#FFFFFF"}
                            />
                          </button>
                        </div>
                        <p className="text-xs text-slate-200">
                          {item.property.bhk ? `${item.property.bhk} BHK • ` : ""}
                          {item.property.furnishing.replace("_", " ")}
                        </p>
                      </div>

                      <div className="p-5">
                        <h3 className="text-base font-semibold text-[#111827] dark:text-white">
                          {item.headline}
                        </h3>
                        <p className="mt-1 flex items-center gap-1 text-xs text-[#64748B] dark:text-slate-400">
                          <MapPin className="h-3.5 w-3.5" />
                          {[item.property.locality, item.property.city].filter(Boolean).join(", ")}
                        </p>

                        <div className="mt-4 flex items-center justify-between border-t border-[#E2E8F0] pt-4 dark:border-slate-800">
                          <div>
                            <p className="text-lg font-bold text-[#111827] dark:text-white">
                              {formatINRFromPaise(item.monthly_rent_paise)}
                              <span className="text-xs font-normal text-[#64748B]">/mo</span>
                            </p>
                          </div>
                          <Link
                            to={`/listings/${item.id}`}
                            className="rounded-xl bg-[#243B64] px-3.5 py-2 text-xs font-semibold text-white transition hover:bg-[#1b2d4d]"
                          >
                            View Details
                          </Link>
                        </div>
                      </div>
                    </div>
                  );
                })}
              </div>
            )}
          </div>
        </section>

        {/* Section 6 — How It Works (Tenants, Landlords, Brokers) */}
        <section id="how-it-works" className="mx-auto max-w-7xl px-4 py-20 sm:px-6 lg:px-8">
          <div className="max-w-2xl">
            <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
              How It Works
            </p>
            <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#0F172A] dark:text-white">
              Three tailored experiences on one unified platform
            </h2>
          </div>

          <div className="mt-10 grid gap-6 md:grid-cols-3">
            <div
              id="for-tenants"
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="rounded-full bg-indigo-50 px-3 py-1 text-xs font-semibold text-[#4F46E5] dark:bg-indigo-950/60 dark:text-indigo-300">
                For Tenants
              </span>
              <ol className="mt-5 space-y-3 text-sm text-[#64748B] dark:text-slate-300">
                <li>1. Discover verified properties</li>
                <li>2. Apply and complete verification</li>
                <li>3. Manage your rental, rent & deposits</li>
              </ol>
            </div>
            <div className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981] dark:bg-emerald-950/60">
                For Landlords
              </span>
              <ol className="mt-5 space-y-3 text-sm text-[#64748B] dark:text-slate-300">
                <li>1. List your verified property</li>
                <li>2. Review applications & execute agreements</li>
                <li>3. Manage tenants, rent & maintenance</li>
              </ol>
            </div>
            <div
              id="for-brokers"
              className="rounded-2xl border border-[#E2E8F0] bg-white p-6 dark:border-slate-800 dark:bg-slate-900"
            >
              <span className="rounded-full bg-slate-100 px-3 py-1 text-xs font-semibold text-[#172554] dark:bg-slate-800 dark:text-slate-200">
                For Brokers
              </span>
              <ol className="mt-5 space-y-3 text-sm text-[#64748B] dark:text-slate-300">
                <li>1. Discover authorized opportunities</li>
                <li>2. Manage listings, visits & clients</li>
                <li>3. Coordinate rental transactions</li>
              </ol>
            </div>
          </div>
        </section>

        {/* Section 7 — Separate Tenant & Landlord Experiences */}
        <section
          id="for-landlords"
          className="border-y border-[#E2E8F0] bg-white py-20 dark:border-slate-800 dark:bg-[#0F172A]"
        >
          <div className="mx-auto grid max-w-7xl gap-8 px-4 sm:px-6 lg:grid-cols-2 lg:px-8">
            <div className="rounded-2xl border border-[#E2E8F0] bg-[#F8FAFC] p-8 dark:border-slate-800 dark:bg-slate-900">
              <span className="rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981] dark:bg-emerald-950/60">
                For Tenants
              </span>
              <h3 className="mt-4 text-2xl font-bold text-[#111827] dark:text-white">
                A personal rental management application
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-[#64748B] dark:text-slate-300">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Find verified properties & schedule visits
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Review & approve versioned rental agreements
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Track rent payments, inspections & deposits
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Communicate directly with landlords
                </li>
              </ul>
              <Link
                to="/marketplace"
                className="mt-6 inline-flex items-center gap-2 text-sm font-semibold text-[#243B64] hover:text-[#10B981] dark:text-emerald-400"
              >
                Explore Tenant Experience <ArrowRight className="h-4 w-4" />
              </Link>
            </div>

            <div className="rounded-2xl border border-[#E2E8F0] bg-[#243B64] p-8 text-white dark:border-slate-700">
              <span className="rounded-full bg-white/10 px-3 py-1 text-xs font-semibold text-emerald-300">
                For Landlords & Brokers
              </span>
              <h3 className="mt-4 text-2xl font-bold">
                Professional property & ledger SaaS
              </h3>
              <ul className="mt-5 space-y-3 text-sm text-slate-200">
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  List properties & review tenant applications
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Automate monthly rent schedules & receipts
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Assign maintenance vendors & work orders
                </li>
                <li className="flex items-center gap-2">
                  <CheckCircle2 className="h-4 w-4 text-[#10B981]" />
                  Settle move-out security deposits transparently
                </li>
              </ul>
              <Link
                to="/register"
                className="mt-6 inline-flex items-center gap-2 rounded-xl bg-[#10B981] px-4 py-2.5 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                <Building2 className="h-4 w-4" />
                Become a Landlord
              </Link>
            </div>
          </div>
        </section>

        {/* Section 8 — Testimonials Carousel */}
        <section className="mx-auto max-w-4xl px-4 py-20 text-center sm:px-6 lg:px-8">
          <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
            Verified Community
          </p>
          <h2 className="mt-2 text-3xl font-bold tracking-tight text-[#111827] dark:text-white">
            Trusted by tenants, landlords, and brokers
          </h2>

          <div className="mt-8 rounded-2xl border border-[#E2E8F0] bg-white p-8 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
            <span className="inline-flex items-center gap-1 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold text-[#10B981] dark:bg-emerald-950/60">
              <Sparkles className="h-3.5 w-3.5" />
              {activeTestimonial.verified}
            </span>
            <p className="mt-5 text-lg leading-relaxed text-[#111827] dark:text-slate-100">
              “{activeTestimonial.quote}”
            </p>
            <p className="mt-5 text-sm font-semibold text-[#111827] dark:text-white">
              {activeTestimonial.name}
            </p>
            <p className="text-xs text-[#64748B] dark:text-slate-400">{activeTestimonial.role}</p>

            <div className="mt-6 flex items-center justify-center gap-3">
              <button
                type="button"
                aria-label="Previous testimonial"
                onClick={() =>
                  setTestimonialIdx((i) => (i - 1 + TESTIMONIALS.length) % TESTIMONIALS.length)
                }
                className="rounded-xl border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronLeft className="h-4 w-4" />
              </button>
              <button
                type="button"
                aria-label="Next testimonial"
                onClick={() => setTestimonialIdx((i) => (i + 1) % TESTIMONIALS.length)}
                className="rounded-xl border border-[#E2E8F0] p-2 text-[#64748B] hover:bg-slate-50 dark:border-slate-700 dark:text-slate-300 dark:hover:bg-slate-800"
              >
                <ChevronRight className="h-4 w-4" />
              </button>
            </div>
          </div>
        </section>

        {/* Section 9 — Final CTA */}
        <section className="border-t border-[#E2E8F0] bg-[#243B64] text-white dark:border-slate-800">
          <div className="mx-auto flex max-w-7xl flex-col items-start justify-between gap-6 px-4 py-14 sm:px-6 md:flex-row md:items-center lg:px-8">
            <div>
              <h2 className="text-2xl font-bold sm:text-3xl">Your Next Move Should Feel Safer.</h2>
              <p className="mt-2 text-sm text-slate-200">
                Join RentSafe for transparent agreements, protected deposits, and verified rentals.
              </p>
            </div>
            <div className="flex flex-wrap gap-3">
              <Link
                to="/marketplace"
                className="rounded-xl bg-white px-5 py-3 text-sm font-semibold text-[#243B64] transition hover:bg-slate-100"
              >
                Find Your Home
              </Link>
              <Link
                to="/register"
                className="rounded-xl bg-[#10B981] px-5 py-3 text-sm font-semibold text-slate-950 transition hover:bg-emerald-400"
              >
                Become a Landlord
              </Link>
            </div>
          </div>
        </section>
      </main>

      {/* Section 10 — Footer */}
      <footer className="border-t border-slate-800 bg-[#0F172A] text-slate-400">
        <div className="mx-auto grid max-w-7xl gap-8 px-4 py-12 text-xs sm:grid-cols-2 sm:px-6 lg:grid-cols-4 lg:px-8">
          <div>
            <p className="text-sm font-bold text-white">RentSafe</p>
            <p className="mt-2 leading-relaxed">
              An end-to-end rental lifecycle ecosystem built for transparency, financial accuracy,
              and trust in India.
            </p>
          </div>
          <div>
            <p className="font-semibold text-white">Property Discovery</p>
            <ul className="mt-2.5 space-y-2">
              <li>
                <Link to="/marketplace" className="hover:text-white">
                  Explore Properties
                </Link>
              </li>
              <li>
                <a href="/#how-it-works" className="hover:text-white">
                  How It Works
                </a>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Resources</p>
            <ul className="mt-2.5 space-y-2">
              <li>
                <Link to="/login" className="hover:text-white">
                  Tenant Login
                </Link>
              </li>
              <li>
                <Link to="/register" className="hover:text-white">
                  Landlord Onboarding
                </Link>
              </li>
            </ul>
          </div>
          <div>
            <p className="font-semibold text-white">Compliance & Support</p>
            <p className="mt-2.5 leading-relaxed">
              Verification badges reflect submitted checks and are not a legal title guarantee.
            </p>
          </div>
        </div>
        <div className="border-t border-slate-800/80 py-4 text-center text-[11px] text-slate-500">
          © {new Date().getFullYear()} RentSafe. All rights reserved.
        </div>
      </footer>
    </div>
  );
}
