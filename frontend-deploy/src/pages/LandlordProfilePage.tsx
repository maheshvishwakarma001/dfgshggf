import { useMutation, useQuery, useQueryClient } from "@tanstack/react-query";
import { CheckCircle2, FileText, ShieldCheck, Trash2, UserCheck } from "lucide-react";
import { FormEvent, useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { Navbar } from "../components/Navbar";
import {
  createLandlordDocument,
  deleteLandlordDocument,
  fetchIdentityVerifications,
  fetchLandlordDocuments,
  fetchLandlordProfile,
  submitIdentityVerification,
  updateLandlordProfile,
} from "../lib/api";
import { useAuthStore } from "../store/authStore";

export function LandlordProfilePage() {
  const navigate = useNavigate();
  const queryClient = useQueryClient();
  const accessToken = useAuthStore((s) => s.accessToken);

  useEffect(() => {
    if (!accessToken) navigate("/login", { replace: true });
  }, [accessToken, navigate]);

  const { data: profile, isLoading } = useQuery({
    queryKey: ["landlord-profile", accessToken],
    queryFn: () => fetchLandlordProfile(accessToken!),
    enabled: Boolean(accessToken),
  });

  const { data: verifications } = useQuery({
    queryKey: ["landlord-verifications", accessToken],
    queryFn: () => fetchIdentityVerifications(accessToken!),
    enabled: Boolean(accessToken),
  });

  const { data: documents } = useQuery({
    queryKey: ["landlord-documents", accessToken],
    queryFn: () => fetchLandlordDocuments(accessToken!),
    enabled: Boolean(accessToken),
  });

  const [fullName, setFullName] = useState("");
  const [phone, setPhone] = useState("");
  const [occupation, setOccupation] = useState("");
  const [commAddress, setCommAddress] = useState("");

  const [docType, setDocType] = useState("aadhaar");
  const [docNumber, setDocNumber] = useState("");

  const [repoCategory, setRepoCategory] = useState("property");
  const [repoTitle, setRepoTitle] = useState("");
  const [repoFileName, setRepoFileName] = useState("");

  useEffect(() => {
    if (profile) {
      setFullName(profile.full_name || "");
      setPhone(profile.phone || "");
      setOccupation(profile.occupation || "");
      setCommAddress(profile.communication_address || "");
    }
  }, [profile]);

  const saveProfileMut = useMutation({
    mutationFn: () =>
      updateLandlordProfile(accessToken!, {
        full_name: fullName,
        phone,
        occupation,
        communication_address: commAddress,
      }),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["landlord-profile"] }),
  });

  const kycMut = useMutation({
    mutationFn: () =>
      submitIdentityVerification(accessToken!, {
        document_type: docType,
        document_number: docNumber,
      }),
    onSuccess: () => {
      setDocNumber("");
      queryClient.invalidateQueries({ queryKey: ["landlord-verifications"] });
      queryClient.invalidateQueries({ queryKey: ["landlord-profile"] });
    },
  });

  const docMut = useMutation({
    mutationFn: () =>
      createLandlordDocument(accessToken!, {
        category: repoCategory,
        title: repoTitle,
        file_name: repoFileName,
      }),
    onSuccess: () => {
      setRepoTitle("");
      setRepoFileName("");
      queryClient.invalidateQueries({ queryKey: ["landlord-documents"] });
    },
  });

  const delDocMut = useMutation({
    mutationFn: (id: string) => deleteLandlordDocument(accessToken!, id),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: ["landlord-documents"] }),
  });

  function handleSaveProfile(e: FormEvent) {
    e.preventDefault();
    saveProfileMut.mutate();
  }

  return (
    <div className="min-h-screen bg-[#F8FAFC] text-[#111827] dark:bg-[#0B1120] dark:text-slate-100">
      <Navbar />
      <main className="mx-auto max-w-6xl px-4 py-10 sm:px-6 lg:px-8">
        <h1 className="text-2xl font-bold tracking-tight">Landlord Profile & Verification</h1>
        <p className="mt-1 text-sm text-[#64748B] dark:text-slate-400">
          Manage your identity, contact details, KYC verification, and private document vault.
        </p>

        {isLoading ? (
          <div className="mt-6 h-40 animate-pulse rounded-2xl border border-slate-200 bg-white dark:border-slate-800 dark:bg-slate-900" />
        ) : (
          <div className="mt-8 space-y-8">
            {/* Completion Card */}
            {profile && (
              <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
                <div className="flex flex-col justify-between gap-4 sm:flex-row sm:items-center">
                  <div>
                    <p className="text-xs font-semibold uppercase tracking-wider text-[#10B981]">
                      Profile Completion
                    </p>
                    <h2 className="mt-1 text-lg font-bold">
                      Your Landlord Profile is {profile.completion_percentage}% Complete
                    </h2>
                  </div>
                  <span className="inline-flex items-center gap-1.5 rounded-full bg-emerald-50 px-3 py-1 text-xs font-semibold capitalize text-[#10B981] dark:bg-emerald-950/60">
                    <ShieldCheck className="h-4 w-4" />
                    KYC: {profile.identity_status.replace("_", " ")}
                  </span>
                </div>

                <div className="mt-4 h-2.5 w-full overflow-hidden rounded-full bg-slate-100 dark:bg-slate-800">
                  <div
                    className="h-full rounded-full bg-[#10B981] transition-all duration-300"
                    style={{ width: `${profile.completion_percentage}%` }}
                  />
                </div>

                <div className="mt-5 grid gap-2.5 sm:grid-cols-5">
                  {profile.checklist.map((item) => (
                    <div
                      key={item.key}
                      className="flex items-center gap-2 rounded-xl border border-slate-100 bg-[#F8FAFC] px-3 py-2 text-xs dark:border-slate-800 dark:bg-slate-800"
                    >
                      <CheckCircle2
                        className={`h-4 w-4 shrink-0 ${
                          item.completed ? "text-[#10B981]" : "text-slate-400"
                        }`}
                      />
                      <span>{item.label}</span>
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="grid gap-8 lg:grid-cols-12">
              {/* Personal & Contact Form */}
              <form
                onSubmit={handleSaveProfile}
                className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6"
              >
                <div className="flex items-center gap-2">
                  <UserCheck className="h-5 w-5 text-[#10B981]" />
                  <h2 className="text-base font-semibold">Personal & Contact Details</h2>
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Full Name
                  </label>
                  <input
                    type="text"
                    required
                    value={fullName}
                    onChange={(e) => setFullName(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Primary Phone
                  </label>
                  <input
                    type="text"
                    value={phone}
                    onChange={(e) => setPhone(e.target.value)}
                    placeholder="+91-9876543210"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Occupation
                  </label>
                  <input
                    type="text"
                    value={occupation}
                    onChange={(e) => setOccupation(e.target.value)}
                    placeholder="Property Owner / Architect / Entrepreneur"
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <div>
                  <label className="block text-xs font-medium text-slate-600 dark:text-slate-400">
                    Communication Address
                  </label>
                  <textarea
                    rows={2}
                    value={commAddress}
                    onChange={(e) => setCommAddress(e.target.value)}
                    className="mt-1 w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                </div>
                <button
                  type="submit"
                  disabled={saveProfileMut.isPending}
                  className="rounded-xl bg-[#243B64] px-5 py-2.5 text-sm font-semibold text-white hover:bg-[#1b2d4d] disabled:opacity-60"
                >
                  {saveProfileMut.isPending ? "Saving..." : "Save Profile"}
                </button>
              </form>

              {/* Identity Verification (KYC) */}
              <div className="space-y-4 rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900 lg:col-span-6">
                <div className="flex items-center gap-2">
                  <ShieldCheck className="h-5 w-5 text-[#10B981]" />
                  <h2 className="text-base font-semibold">Identity Verification (Masked)</h2>
                </div>
                <form
                  onSubmit={(e) => {
                    e.preventDefault();
                    kycMut.mutate();
                  }}
                  className="space-y-3"
                >
                  <select
                    value={docType}
                    onChange={(e) => setDocType(e.target.value)}
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  >
                    <option value="aadhaar">Aadhaar</option>
                    <option value="pan">PAN</option>
                    <option value="passport">Passport</option>
                    <option value="driving_licence">Driving Licence</option>
                    <option value="voter_id">Voter ID</option>
                  </select>
                  <input
                    type="text"
                    required
                    minLength={4}
                    value={docNumber}
                    onChange={(e) => setDocNumber(e.target.value)}
                    placeholder="Document number (masked automatically)"
                    className="w-full rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                  />
                  <button
                    type="submit"
                    disabled={kycMut.isPending}
                    className="rounded-xl bg-[#10B981] px-4 py-2 text-sm font-semibold text-slate-950 hover:bg-emerald-400"
                  >
                    {kycMut.isPending ? "Submitting..." : "Submit for Verification"}
                  </button>
                </form>

                <div className="space-y-2 border-t border-slate-100 pt-4 dark:border-slate-800">
                  {(verifications ?? []).map((v) => (
                    <div
                      key={v.id}
                      className="flex items-center justify-between rounded-xl bg-[#F8FAFC] px-3 py-2 text-xs dark:bg-slate-800"
                    >
                      <span className="font-semibold uppercase">
                        {v.document_type}: {v.masked_number}
                      </span>
                      <span className="capitalize text-[#10B981]">{v.status}</span>
                    </div>
                  ))}
                </div>
              </div>
            </div>

            {/* Private Document Vault */}
            <div className="rounded-2xl border border-slate-200 bg-white p-6 shadow-2xs dark:border-slate-800 dark:bg-slate-900">
              <div className="flex items-center gap-2">
                <FileText className="h-5 w-5 text-[#10B981]" />
                <h2 className="text-base font-semibold">Document Repository</h2>
              </div>
              <form
                onSubmit={(e) => {
                  e.preventDefault();
                  docMut.mutate();
                }}
                className="mt-4 grid gap-3 sm:grid-cols-4"
              >
                <select
                  value={repoCategory}
                  onChange={(e) => setRepoCategory(e.target.value)}
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                >
                  <option value="property">Property</option>
                  <option value="rental">Rental</option>
                  <option value="identity">Identity</option>
                  <option value="business">Business</option>
                </select>
                <input
                  type="text"
                  required
                  value={repoTitle}
                  onChange={(e) => setRepoTitle(e.target.value)}
                  placeholder="Document title"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
                <input
                  type="text"
                  required
                  value={repoFileName}
                  onChange={(e) => setRepoFileName(e.target.value)}
                  placeholder="File name (e.g. deed.pdf)"
                  className="rounded-xl border border-slate-300 px-3 py-2 text-sm dark:border-slate-700"
                />
                <button
                  type="submit"
                  className="rounded-xl bg-[#243B64] px-4 py-2 text-sm font-semibold text-white hover:bg-[#1b2d4d]"
                >
                  Add Document
                </button>
              </form>

              <div className="mt-4 space-y-2">
                {(documents ?? []).map((d) => (
                  <div
                    key={d.id}
                    className="flex items-center justify-between rounded-xl border border-slate-100 bg-[#F8FAFC] px-4 py-2.5 text-sm dark:border-slate-800 dark:bg-slate-800"
                  >
                    <div>
                      <span className="mr-2 rounded bg-slate-200 px-2 py-0.5 text-[10px] font-semibold uppercase dark:bg-slate-700">
                        {d.category}
                      </span>
                      <span className="font-medium">{d.title}</span>
                      <span className="ml-2 text-xs text-slate-500">({d.file_name})</span>
                    </div>
                    <button
                      type="button"
                      onClick={() => delDocMut.mutate(d.id)}
                      className="text-slate-400 hover:text-red-500"
                      aria-label="Delete document"
                    >
                      <Trash2 className="h-4 w-4" />
                    </button>
                  </div>
                ))}
              </div>
            </div>
          </div>
        )}
      </main>
    </div>
  );
}
