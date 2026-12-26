const API_BASE = (import.meta.env.VITE_API_BASE_URL || "").replace(/\/$/, "");

export function apiUrl(path: string): string {
  return `${API_BASE}${path}`;
}

export interface ApiHealth {
  status: string;
  app: string;
  environment: string;
}

export interface AiStatus {
  configured: boolean;
  provider: string | null;
  model: string | null;
}

export type UserRole = "tenant" | "landlord" | "broker" | "property_manager" | "admin";

export interface UserSummary {
  id: string;
  email: string;
  phone: string | null;
  role: UserRole;
  is_active: boolean;
  is_verified: boolean;
  full_name: string | null;
  city: string | null;
  state: string | null;
}

export interface AuthTokenResponse {
  access_token: string;
  refresh_token: string;
  token_type: string;
  user: UserSummary;
}

export interface RegisterPayload {
  email: string;
  password: string;
  full_name: string;
  phone?: string;
  role: "tenant" | "landlord" | "broker" | "property_manager";
  city?: string;
  state?: string;
}

export interface LoginPayload {
  email: string;
  password: string;
}

async function parseErrorMessage(res: Response, fallback: string): Promise<string> {
  try {
    const body = (await res.json()) as {
      error?: { message?: string };
      detail?: string | Array<{ msg?: string }>;
    };
    if (body.error?.message) return body.error.message;
    if (typeof body.detail === "string") return body.detail;
    if (Array.isArray(body.detail) && body.detail[0]?.msg) return body.detail[0].msg;
  } catch {
    // ignore JSON parse failure
  }
  return fallback;
}

export async function fetchApiHealth(): Promise<ApiHealth> {
  const res = await fetch(apiUrl("/api/v1/health"));
  if (!res.ok) {
    throw new Error(`Health check failed (${res.status})`);
  }
  return res.json() as Promise<ApiHealth>;
}

export async function fetchAiStatus(): Promise<AiStatus> {
  const res = await fetch(apiUrl("/api/v1/ai/status"));
  if (!res.ok) {
    throw new Error(`AI status failed (${res.status})`);
  }
  return res.json() as Promise<AiStatus>;
}

export async function registerUser(payload: RegisterPayload): Promise<AuthTokenResponse> {
  const res = await fetch(apiUrl("/api/v1/auth/register"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Registration failed"));
  }
  return res.json() as Promise<AuthTokenResponse>;
}

export async function loginUser(payload: LoginPayload): Promise<AuthTokenResponse> {
  const res = await fetch(apiUrl("/api/v1/auth/login"), {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Invalid email or password"));
  }
  return res.json() as Promise<AuthTokenResponse>;
}

export async function fetchCurrentUser(accessToken: string): Promise<UserSummary> {
  const res = await fetch(apiUrl("/api/v1/users/me"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Session expired"));
  }
  return res.json() as Promise<UserSummary>;
}

export async function updateCurrentUserProfile(
  accessToken: string,
  payload: { full_name?: string; phone?: string; city?: string; state?: string }
): Promise<UserSummary> {
  const res = await fetch(apiUrl("/api/v1/users/me"), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update profile"));
  }
  return res.json() as Promise<UserSummary>;
}

export async function logoutUser(
  accessToken: string,
  refreshToken: string | null
): Promise<void> {
  await fetch(apiUrl("/api/v1/auth/logout"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ refresh_token: refreshToken }),
  });
}

export interface PropertyAddress {
  id: string;
  line1: string;
  locality: string;
  city: string;
  state: string;
  pincode: string;
}

export interface PropertyItem {
  id: string;
  owner_id: string;
  title: string;
  property_type: string;
  bhk: number | null;
  area_sqft: number | null;
  furnishing: string;
  verification_status: string;
  address: PropertyAddress | null;
}

export interface ListingPropertyInfo {
  id: string;
  title: string;
  property_type: string;
  bhk: number | null;
  area_sqft: number | null;
  furnishing: string;
  city: string | null;
  locality: string | null;
  state: string | null;
  pincode: string | null;
}

export interface ListingItem {
  id: string;
  property_id: string;
  created_by_id: string;
  headline: string;
  description: string;
  monthly_rent_paise: number;
  security_deposit_paise: number;
  currency: string;
  status: string;
  is_featured: boolean;
  property: ListingPropertyInfo;
}

export interface ListingSearchResponse {
  items: ListingItem[];
  total: number;
  page: number;
  page_size: number;
}

export interface CreatePropertyPayload {
  title: string;
  property_type: "apartment" | "independent_house" | "villa" | "studio" | "pg_coliving";
  bhk?: number;
  area_sqft?: number;
  furnishing: "unfurnished" | "semi_furnished" | "fully_furnished";
  address: {
    line1: string;
    locality: string;
    city: string;
    state: string;
    pincode: string;
  };
}

export interface CreateListingPayload {
  property_id: string;
  headline: string;
  description: string;
  monthly_rent_paise: number;
  security_deposit_paise: number;
  status: "draft" | "active";
}

export function formatINRFromPaise(paise: number): string {
  const rupees = Math.round(paise / 100);
  return new Intl.NumberFormat("en-IN", {
    style: "currency",
    currency: "INR",
    maximumFractionDigits: 0,
  }).format(rupees);
}

export async function searchListings(params: {
  q?: string;
  city?: string;
  bhk?: number;
  furnishing?: string;
  max_rent_paise?: number;
  page?: number;
  page_size?: number;
}): Promise<ListingSearchResponse> {
  const qs = new URLSearchParams();
  if (params.q) qs.set("q", params.q);
  if (params.city) qs.set("city", params.city);
  if (params.bhk) qs.set("bhk", String(params.bhk));
  if (params.furnishing) qs.set("furnishing", params.furnishing);
  if (params.max_rent_paise) qs.set("max_rent_paise", String(params.max_rent_paise));
  if (params.page) qs.set("page", String(params.page));
  if (params.page_size) qs.set("page_size", String(params.page_size));
  const res = await fetch(apiUrl(`/api/v1/listings?${qs.toString()}`));
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load listings"));
  }
  return res.json() as Promise<ListingSearchResponse>;
}

export async function fetchListingDetail(listingId: string): Promise<ListingItem> {
  const res = await fetch(apiUrl(`/api/v1/listings/${listingId}`));
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Listing not found"));
  }
  return res.json() as Promise<ListingItem>;
}

export async function fetchMyProperties(accessToken: string): Promise<PropertyItem[]> {
  const res = await fetch(apiUrl("/api/v1/properties"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load properties"));
  }
  return res.json() as Promise<PropertyItem[]>;
}

export async function createProperty(
  accessToken: string,
  payload: CreatePropertyPayload
): Promise<PropertyItem> {
  const res = await fetch(apiUrl("/api/v1/properties"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to create property"));
  }
  return res.json() as Promise<PropertyItem>;
}

export async function fetchMyListings(accessToken: string): Promise<ListingItem[]> {
  const res = await fetch(apiUrl("/api/v1/listings/mine"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load your listings"));
  }
  return res.json() as Promise<ListingItem[]>;
}

export async function createListing(
  accessToken: string,
  payload: CreateListingPayload
): Promise<ListingItem> {
  const res = await fetch(apiUrl("/api/v1/listings"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to create listing"));
  }
  return res.json() as Promise<ListingItem>;
}

export async function updateListingStatus(
  accessToken: string,
  listingId: string,
  status: "draft" | "active" | "paused" | "archived"
): Promise<ListingItem> {
  const res = await fetch(apiUrl(`/api/v1/listings/${listingId}`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update listing"));
  }
  return res.json() as Promise<ListingItem>;
}

export async function fetchSavedListings(accessToken: string): Promise<ListingItem[]> {
  const res = await fetch(apiUrl("/api/v1/saved-listings"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load saved listings"));
  }
  return res.json() as Promise<ListingItem[]>;
}

export async function toggleSavedListing(
  accessToken: string,
  listingId: string,
  currentlySaved: boolean
): Promise<void> {
  const res = await fetch(apiUrl(`/api/v1/saved-listings/${listingId}`), {
    method: currentlySaved ? "DELETE" : "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update saved listing"));
  }
}

export interface ConversationItem {
  id: string;
  listing_id: string | null;
  subject: string;
  created_at: string;
}

export interface MessageItem {
  id: string;
  conversation_id: string;
  sender_id: string;
  body: string;
  created_at: string;
}

export interface VisitItem {
  id: string;
  listing_id: string;
  property_id: string;
  tenant_id: string;
  host_id: string;
  scheduled_at: string;
  visit_type: "in_person" | "virtual";
  status: string;
  notes: string | null;
  created_at: string;
}

export interface NotificationItem {
  id: string;
  title: string;
  body: string;
  is_read: boolean;
  created_at: string;
}

export async function createEnquiry(
  accessToken: string,
  payload: { listing_id: string; message: string }
): Promise<{ id: string; conversation_id: string | null }> {
  const res = await fetch(apiUrl("/api/v1/enquiries"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to submit enquiry"));
  }
  return res.json() as Promise<{ id: string; conversation_id: string | null }>;
}

export async function fetchConversations(accessToken: string): Promise<ConversationItem[]> {
  const res = await fetch(apiUrl("/api/v1/conversations"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load conversations"));
  }
  return res.json() as Promise<ConversationItem[]>;
}

export async function fetchMessages(
  accessToken: string,
  conversationId: string
): Promise<MessageItem[]> {
  const res = await fetch(apiUrl(`/api/v1/conversations/${conversationId}/messages`), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load messages"));
  }
  return res.json() as Promise<MessageItem[]>;
}

export async function sendMessage(
  accessToken: string,
  conversationId: string,
  body: string
): Promise<MessageItem> {
  const res = await fetch(apiUrl(`/api/v1/conversations/${conversationId}/messages`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ body }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to send message"));
  }
  return res.json() as Promise<MessageItem>;
}

export async function requestPropertyVisit(
  accessToken: string,
  payload: {
    listing_id: string;
    scheduled_at: string;
    visit_type: "in_person" | "virtual";
    notes?: string;
  }
): Promise<VisitItem> {
  const res = await fetch(apiUrl("/api/v1/visits"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to schedule visit"));
  }
  return res.json() as Promise<VisitItem>;
}

export async function fetchVisits(accessToken: string): Promise<VisitItem[]> {
  const res = await fetch(apiUrl("/api/v1/visits"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load visits"));
  }
  return res.json() as Promise<VisitItem[]>;
}

export async function updateVisitStatus(
  accessToken: string,
  visitId: string,
  status: "confirmed" | "completed" | "cancelled"
): Promise<VisitItem> {
  const res = await fetch(apiUrl(`/api/v1/visits/${visitId}`), {
    method: "PATCH",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ status }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to update visit"));
  }
  return res.json() as Promise<VisitItem>;
}

export async function fetchNotifications(accessToken: string): Promise<NotificationItem[]> {
  const res = await fetch(apiUrl("/api/v1/notifications"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load notifications"));
  }
  return res.json() as Promise<NotificationItem[]>;
}

export async function markNotificationRead(
  accessToken: string,
  notificationId: string
): Promise<NotificationItem> {
  const res = await fetch(apiUrl(`/api/v1/notifications/${notificationId}/read`), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to mark notification read"));
  }
  return res.json() as Promise<NotificationItem>;
}

export interface ApplicationItem {
  id: string;
  listing_id: string;
  property_id: string;
  tenant_id: string;
  landlord_id: string;
  move_in_date: string;
  lease_months: number;
  occupants_count: number;
  employment_status: string;
  monthly_income_paise: number;
  proposed_rent_paise: number;
  currency: string;
  notes: string | null;
  status: string;
  created_at: string;
  tenancy_id: string | null;
  agreement_id: string | null;
}

export interface AgreementClauseItem {
  id: string;
  clause_order: number;
  title: string;
  body: string;
}

export interface AgreementApprovalItem {
  id: string;
  user_id: string;
  role: string;
  approved_at: string;
}

export interface AgreementVersionItem {
  id: string;
  version_number: number;
  created_by_id: string;
  summary: string;
  created_at: string;
  clauses: AgreementClauseItem[];
  approvals: AgreementApprovalItem[];
}

export interface AgreementItem {
  id: string;
  tenancy_id: string;
  current_version: number;
  state_jurisdiction: string;
  compliance_note: string;
  status: string;
  created_at: string;
  versions: AgreementVersionItem[];
}

export async function submitApplication(
  accessToken: string,
  payload: {
    listing_id: string;
    move_in_date: string;
    lease_months: number;
    occupants_count: number;
    employment_status: string;
    monthly_income_paise: number;
    notes?: string;
  }
): Promise<ApplicationItem> {
  const res = await fetch(apiUrl("/api/v1/applications"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to submit application"));
  }
  return res.json() as Promise<ApplicationItem>;
}

export async function fetchApplications(accessToken: string): Promise<ApplicationItem[]> {
  const res = await fetch(apiUrl("/api/v1/applications"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load applications"));
  }
  return res.json() as Promise<ApplicationItem[]>;
}

export async function reviewApplication(
  accessToken: string,
  applicationId: string,
  decision: "approved" | "rejected",
  notes?: string
): Promise<ApplicationItem> {
  const res = await fetch(apiUrl(`/api/v1/applications/${applicationId}/review`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ decision, notes }),
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to review application"));
  }
  return res.json() as Promise<ApplicationItem>;
}

export async function withdrawApplication(
  accessToken: string,
  applicationId: string
): Promise<ApplicationItem> {
  const res = await fetch(apiUrl(`/api/v1/applications/${applicationId}/withdraw`), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to withdraw application"));
  }
  return res.json() as Promise<ApplicationItem>;
}

export async function fetchAgreements(accessToken: string): Promise<AgreementItem[]> {
  const res = await fetch(apiUrl("/api/v1/agreements"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to load agreements"));
  }
  return res.json() as Promise<AgreementItem[]>;
}

export async function approveAgreement(
  accessToken: string,
  agreementId: string
): Promise<AgreementItem> {
  const res = await fetch(apiUrl(`/api/v1/agreements/${agreementId}/approve`), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) {
    throw new Error(await parseErrorMessage(res, "Failed to approve agreement"));
  }
  return res.json() as Promise<AgreementItem>;
}

export interface TenancyItem {
  id: string;
  property_id: string;
  landlord_id: string;
  tenant_id: string;
  start_date: string;
  end_date: string;
  monthly_rent_paise: number;
  security_deposit_paise: number;
  currency: string;
  status: string;
}

export interface RentScheduleItem {
  id: string;
  tenancy_id: string;
  due_date: string;
  amount_paise: number;
  currency: string;
  status: string;
}

export interface DepositItem {
  id: string;
  tenancy_id: string;
  held_amount_paise: number;
  currency: string;
  status: string;
}

export interface InspectionItemRecord {
  id: string;
  tenancy_id: string;
  inspection_type: string;
  status: string;
  summary: string;
  created_at: string;
}

export interface SettlementRecord {
  id: string;
  tenancy_id: string;
  gross_deposit_paise: number;
  total_deductions_paise: number;
  refundable_amount_paise: number;
  currency: string;
  status: string;
}

export async function fetchTenancies(accessToken: string): Promise<TenancyItem[]> {
  const res = await fetch(apiUrl("/api/v1/tenancies"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load tenancies"));
  return res.json() as Promise<TenancyItem[]>;
}

export async function fetchRentSchedules(accessToken: string): Promise<RentScheduleItem[]> {
  const res = await fetch(apiUrl("/api/v1/payments/schedules"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load rent schedules"));
  return res.json() as Promise<RentScheduleItem[]>;
}

export async function generateRentSchedules(
  accessToken: string,
  tenancyId: string,
  months = 3
): Promise<RentScheduleItem[]> {
  const res = await fetch(apiUrl("/api/v1/payments/schedules/generate"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ tenancy_id: tenancyId, months }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to generate schedules"));
  return res.json() as Promise<RentScheduleItem[]>;
}

export async function recordRentPayment(
  accessToken: string,
  payload: { tenancy_id: string; schedule_id?: string; amount_paise: number }
): Promise<void> {
  const res = await fetch(apiUrl("/api/v1/payments"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({
      ...payload,
      idempotency_key: `pay-${payload.tenancy_id}-${payload.schedule_id || Date.now()}`,
    }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to record payment"));
}

export async function fetchDeposits(accessToken: string): Promise<DepositItem[]> {
  const res = await fetch(apiUrl("/api/v1/deposits"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load deposits"));
  return res.json() as Promise<DepositItem[]>;
}

export async function fetchInspections(accessToken: string): Promise<InspectionItemRecord[]> {
  const res = await fetch(apiUrl("/api/v1/inspections"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load inspections"));
  return res.json() as Promise<InspectionItemRecord[]>;
}

export async function acknowledgeInspection(
  accessToken: string,
  inspectionId: string
): Promise<void> {
  const res = await fetch(apiUrl(`/api/v1/inspections/${inspectionId}/acknowledge`), {
    method: "POST",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to acknowledge inspection"));
}

export async function fetchSettlements(accessToken: string): Promise<SettlementRecord[]> {
  const res = await fetch(apiUrl("/api/v1/settlements"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load settlements"));
  return res.json() as Promise<SettlementRecord[]>;
}

export async function respondToSettlement(
  accessToken: string,
  settlementId: string,
  action: "accept" | "dispute"
): Promise<void> {
  const res = await fetch(apiUrl(`/api/v1/settlements/${settlementId}/respond`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ action }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to respond to settlement"));
}

export interface MaintenanceRequestItem {
  id: string;
  tenancy_id: string;
  title: string;
  description: string;
  category: string;
  priority: string;
  status: string;
  created_at: string;
  work_orders: Array<{
    id: string;
    vendor_id: string;
    estimated_cost_paise: number;
    actual_cost_paise: number | null;
    status: string;
  }>;
}

export interface VendorItem {
  id: string;
  name: string;
  category: string;
  phone: string;
  city: string | null;
}

export async function fetchMaintenanceRequests(
  accessToken: string
): Promise<MaintenanceRequestItem[]> {
  const res = await fetch(apiUrl("/api/v1/maintenance/requests"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load maintenance requests"));
  return res.json() as Promise<MaintenanceRequestItem[]>;
}

export async function createMaintenanceRequest(
  accessToken: string,
  payload: {
    tenancy_id: string;
    title: string;
    description: string;
    category: string;
    priority: string;
  }
): Promise<MaintenanceRequestItem> {
  const res = await fetch(apiUrl("/api/v1/maintenance/requests"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to create maintenance request"));
  return res.json() as Promise<MaintenanceRequestItem>;
}

export async function fetchVendors(accessToken: string): Promise<VendorItem[]> {
  const res = await fetch(apiUrl("/api/v1/maintenance/vendors"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load vendors"));
  return res.json() as Promise<VendorItem[]>;
}

export async function createVendor(
  accessToken: string,
  payload: { name: string; category: string; phone: string; city?: string }
): Promise<VendorItem> {
  const res = await fetch(apiUrl("/api/v1/maintenance/vendors"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to create vendor"));
  return res.json() as Promise<VendorItem>;
}

export interface AIPendingActionItem {
  id: string;
  agent_type: string;
  action_type: string;
  resource_type: string;
  status: string;
  payload_json: { recommendation?: string };
  created_at: string;
}

export async function runAiAnalysis(
  accessToken: string,
  payload: { agent_type: string; prompt: string; propose_action?: boolean }
): Promise<{
  conversation_id: string;
  provider: string;
  model: string;
  content: string;
  pending_action_id: string | null;
}> {
  const res = await fetch(apiUrl("/api/v1/ai/analyze"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "AI analysis failed"));
  return res.json() as Promise<{
    conversation_id: string;
    provider: string;
    model: string;
    content: string;
    pending_action_id: string | null;
  }>;
}

export async function fetchPendingAiActions(
  accessToken: string
): Promise<AIPendingActionItem[]> {
  const res = await fetch(apiUrl("/api/v1/ai/pending-actions"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load pending AI actions"));
  return res.json() as Promise<AIPendingActionItem[]>;
}

export async function decidePendingAiAction(
  accessToken: string,
  actionId: string,
  decision: "approved" | "rejected"
): Promise<void> {
  const res = await fetch(apiUrl(`/api/v1/ai/pending-actions/${actionId}/decide`), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify({ decision }),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to decide AI action"));
}

export interface AnalyticsOverview {
  properties_count: number;
  active_listings_count: number;
  active_tenancies_count: number;
  total_rent_collected_paise: number;
  held_deposits_paise: number;
  open_maintenance_count: number;
  currency: string;
}

export async function fetchAnalyticsOverview(
  accessToken: string
): Promise<AnalyticsOverview> {
  const res = await fetch(apiUrl("/api/v1/analytics/overview"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load analytics"));
  return res.json() as Promise<AnalyticsOverview>;
}

export interface LandlordProfileData {
  user_id: string;
  email: string;
  phone: string | null;
  full_name: string;
  is_verified: boolean;
  date_of_birth: string | null;
  occupation: string | null;
  preferred_language: string;
  bio: string | null;
  alt_email: string | null;
  alt_phone: string | null;
  communication_address: string | null;
  permanent_address: string | null;
  identity_status: string;
  completion_percentage: number;
  checklist: Array<{ key: string; label: string; completed: boolean; optional: boolean }>;
}

export interface LandlordIdentityRecord {
  id: string;
  document_type: string;
  masked_number: string;
  status: string;
  rejection_reason: string | null;
  created_at: string;
}

export interface LandlordDocumentItem {
  id: string;
  property_id: string | null;
  category: string;
  title: string;
  file_name: string;
  notes: string | null;
  created_at: string;
}

export interface LandlordTenantItem {
  tenancy_id: string;
  property_id: string;
  property_title: string;
  tenant_id: string;
  tenant_name: string;
  tenant_email: string;
  monthly_rent_paise: number;
  currency: string;
  start_date: string;
  end_date: string;
  tenancy_status: string;
}

export interface LandlordDashboardData {
  total_properties: number;
  occupied_properties: number;
  vacant_properties: number;
  active_tenants: number;
  monthly_rental_income_paise: number;
  pending_payments_paise: number;
  open_maintenance_count: number;
  pending_applications_count: number;
  currency: string;
}

export async function fetchLandlordProfile(accessToken: string): Promise<LandlordProfileData> {
  const res = await fetch(apiUrl("/api/v1/landlord/profile"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load landlord profile"));
  return res.json() as Promise<LandlordProfileData>;
}

export async function updateLandlordProfile(
  accessToken: string,
  payload: Record<string, string | undefined>
): Promise<LandlordProfileData> {
  const res = await fetch(apiUrl("/api/v1/landlord/profile"), {
    method: "PUT",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to update landlord profile"));
  return res.json() as Promise<LandlordProfileData>;
}

export async function fetchIdentityVerifications(
  accessToken: string
): Promise<LandlordIdentityRecord[]> {
  const res = await fetch(apiUrl("/api/v1/landlord/verification"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load verifications"));
  return res.json() as Promise<LandlordIdentityRecord[]>;
}

export async function submitIdentityVerification(
  accessToken: string,
  payload: { document_type: string; document_number: string }
): Promise<LandlordIdentityRecord> {
  const res = await fetch(apiUrl("/api/v1/landlord/verification"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to submit verification"));
  return res.json() as Promise<LandlordIdentityRecord>;
}

export async function fetchLandlordDocuments(
  accessToken: string
): Promise<LandlordDocumentItem[]> {
  const res = await fetch(apiUrl("/api/v1/landlord/documents"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load documents"));
  return res.json() as Promise<LandlordDocumentItem[]>;
}

export async function createLandlordDocument(
  accessToken: string,
  payload: { category: string; title: string; file_name: string; notes?: string }
): Promise<LandlordDocumentItem> {
  const res = await fetch(apiUrl("/api/v1/landlord/documents"), {
    method: "POST",
    headers: {
      "Content-Type": "application/json",
      Authorization: `Bearer ${accessToken}`,
    },
    body: JSON.stringify(payload),
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to save document"));
  return res.json() as Promise<LandlordDocumentItem>;
}

export async function deleteLandlordDocument(
  accessToken: string,
  docId: string
): Promise<void> {
  const res = await fetch(apiUrl(`/api/v1/landlord/documents/${docId}`), {
    method: "DELETE",
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to delete document"));
}

export async function fetchLandlordTenants(
  accessToken: string
): Promise<LandlordTenantItem[]> {
  const res = await fetch(apiUrl("/api/v1/landlord/tenants"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load tenant directory"));
  return res.json() as Promise<LandlordTenantItem[]>;
}

export async function fetchLandlordDashboard(
  accessToken: string
): Promise<LandlordDashboardData> {
  const res = await fetch(apiUrl("/api/v1/landlord/dashboard"), {
    headers: { Authorization: `Bearer ${accessToken}` },
  });
  if (!res.ok) throw new Error(await parseErrorMessage(res, "Failed to load landlord dashboard"));
  return res.json() as Promise<LandlordDashboardData>;
}
