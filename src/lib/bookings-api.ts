import { adminFetch } from "@/lib/admin-api";

/**
 * Typed client for the booking lifecycle, payments, notifications,
 * analytics and assistant APIs (server Batch B/C/D). All calls reuse the
 * JWT-authenticated adminFetch helper; the server re-checks role and
 * ownership on every request.
 */

export type BookingStatus =
  | "pending"
  | "confirmed"
  | "preparation"
  | "in_progress"
  | "completed"
  | "rejected"
  | "cancelled";

export type PaymentStatus = "unpaid" | "pending" | "paid" | "failed" | "refunded";

export interface BookingHistoryEntry {
  status: BookingStatus;
  at: string | null;
  by: string;
  note?: string;
}

export interface Booking {
  id: string;
  propertySlug: string;
  propertyName: string;
  categorySlug: string;
  customerId: string;
  customerName: string;
  customerEmail: string;
  phone: string;
  managerId: string;
  visitDate: string;
  timeSlot: string;
  visitors: number;
  note: string;
  status: BookingStatus;
  paymentStatus: PaymentStatus;
  reservationAmountBDT: number;
  statusNote: string;
  statusHistory: BookingHistoryEntry[];
  createdAt: string | null;
  updatedAt: string | null;
}

export interface BookingListResult {
  bookings: Booking[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface Transaction {
  id: string;
  bookingId: string;
  customerId: string;
  managerId: string;
  amountBDT: number;
  amountUSDCents: number;
  currency: string;
  status: "pending" | "paid" | "failed" | "refunded";
  stripeSessionId: string;
  stripePaymentIntentId: string;
  stripeRefundId: string;
  attempt: number;
  createdAt: string | null;
  updatedAt: string | null;
  paidAt: string | null;
}

export interface TransactionListResult {
  transactions: Transaction[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export interface AppNotification {
  id: string;
  type: string;
  title: string;
  message: string;
  bookingId: string;
  read: boolean;
  createdAt: string | null;
}

export interface Analytics {
  bookingsPerManager: Array<{
    managerId: string;
    managerName: string;
    count: number;
    completed: number;
  }>;
  monthlyRevenue: Array<{ month: string; revenueBDT: number; payments: number }>;
  bookingStatusDistribution: Array<{ status: string; count: number }>;
  paymentStatusDistribution: Array<{ status: string; count: number }>;
  popularProperties: Array<{
    propertySlug: string;
    propertyName: string;
    bookings: number;
    completedBookings: number;
  }>;
  awaitingPayment: { count: number; totalBDT: number; bookings: Booking[] };
  totals: {
    bookings: number;
    transactions: number;
    paidTransactions: number;
    revenueBDT: number;
    managers: number;
    completedBookings: number;
  };
  recentTransactions: Transaction[];
}

export const TIME_SLOTS = [
  "9:00 AM",
  "10:00 AM",
  "11:00 AM",
  "12:00 PM",
  "2:00 PM",
  "3:00 PM",
  "4:00 PM",
  "5:00 PM",
] as const;

export const BOOKING_STATUS_LABELS: Record<BookingStatus, string> = {
  pending: "Pending",
  confirmed: "Confirmed",
  preparation: "Preparation",
  in_progress: "In Progress",
  completed: "Completed",
  rejected: "Rejected",
  cancelled: "Cancelled",
};

export function formatBDT(amount: number): string {
  return `BDT ${amount.toLocaleString("en-US")}`;
}

function toQuery(params: Record<string, string | number | undefined>): string {
  const query = new URLSearchParams();
  for (const [key, value] of Object.entries(params)) {
    if (value !== undefined && value !== "") query.set(key, String(value));
  }
  const suffix = query.toString();
  return suffix ? `?${suffix}` : "";
}

export async function listBookings(params: {
  status?: string;
  paymentStatus?: string;
  propertySlug?: string;
  search?: string;
  managerId?: string;
  from?: string;
  to?: string;
  page?: number;
  limit?: number;
} = {}): Promise<BookingListResult | null> {
  const result = await adminFetch<BookingListResult>(`/bookings${toQuery(params)}`);
  return result.ok ? result.data : null;
}

export async function getBooking(id: string): Promise<Booking | null> {
  const result = await adminFetch<{ booking: Booking }>(`/bookings/${id}`);
  return result.ok ? (result.data?.booking ?? null) : null;
}

export interface CreateBookingInput {
  propertySlug: string;
  visitDate: string;
  timeSlot: string;
  visitors: number;
  phone?: string;
  note?: string;
}

export async function createBooking(
  input: CreateBookingInput,
): Promise<{ ok: boolean; status: number; booking: Booking | null; error?: string }> {
  const result = await adminFetch<{ booking: Booking; error?: string }>("/bookings", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return {
    ok: result.ok,
    status: result.status,
    booking: result.data?.booking ?? null,
    error: result.data?.error,
  };
}

export async function cancelBooking(id: string, note = ""): Promise<boolean> {
  const result = await adminFetch(`/bookings/${id}/cancel`, {
    method: "PATCH",
    body: JSON.stringify({ note }),
  });
  return result.ok;
}

export async function updateBookingStatus(
  id: string,
  status: BookingStatus,
  note = "",
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(`/bookings/${id}/status`, {
    method: "PATCH",
    body: JSON.stringify({ status, note }),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function startCheckout(
  bookingId: string,
): Promise<{ ok: boolean; status: number; url?: string; error?: string }> {
  const result = await adminFetch<{ url?: string; error?: string }>("/payments/checkout", {
    method: "POST",
    body: JSON.stringify({ bookingId }),
  });
  return {
    ok: result.ok,
    status: result.status,
    url: result.data?.url,
    error: result.data?.error,
  };
}

export async function listPayments(params: {
  status?: string;
  bookingId?: string;
  page?: number;
  limit?: number;
} = {}): Promise<TransactionListResult | null> {
  const result = await adminFetch<TransactionListResult>(`/payments${toQuery(params)}`);
  return result.ok ? result.data : null;
}

export async function verifyPayment(
  transactionId: string,
): Promise<{ transaction: Transaction | null; alreadyPaid: boolean }> {
  const result = await adminFetch<{ transaction: Transaction; alreadyPaid?: boolean }>(
    `/payments/${transactionId}/verify`,
    { method: "POST", body: JSON.stringify({}) },
  );
  return {
    transaction: result.data?.transaction ?? null,
    alreadyPaid: result.data?.alreadyPaid === true,
  };
}

export async function refundPayment(
  transactionId: string,
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(`/payments/${transactionId}/refund`, {
    method: "POST",
    body: JSON.stringify({}),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function listNotifications(): Promise<AppNotification[]> {
  const result = await adminFetch<{ notifications: AppNotification[] }>("/notifications");
  return result.ok ? (result.data?.notifications ?? []) : [];
}

export async function markNotificationRead(id: string): Promise<void> {
  await adminFetch(`/notifications/${id}/read`, {
    method: "PATCH",
    body: JSON.stringify({}),
  });
}

export async function markAllNotificationsRead(): Promise<void> {
  await adminFetch("/notifications/read-all", {
    method: "POST",
    body: JSON.stringify({}),
  });
}

export async function submitReview(
  propertySlug: string,
  rating: number,
  text: string,
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(
    `/properties/${propertySlug}/reviews`,
    { method: "POST", body: JSON.stringify({ rating, text }) },
  );
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function getAnalytics(): Promise<Analytics | null> {
  const result = await adminFetch<Analytics>("/admin/analytics");
  return result.ok ? result.data : null;
}

/* ---------------- Manager property CRUD (/api/manager/properties) ---------------- */

export interface ManagerPropertyInput {
  slug: string;
  name: string;
  categorySlug: string;
  categoryLabel: string;
  area: string;
  city: string;
  address?: string;
  status: string;
  description?: string;
  amenities?: string[];
  images?: string[];
  beds?: number | null;
  baths?: number | null;
  sizeSqft?: number | null;
  priceText?: string;
  lat?: number | null;
  lng?: number | null;
  reservationAmountBDT?: number;
  featured?: boolean;
  published?: boolean;
  features?: Array<{ name: string; description?: string; category?: string; image?: string }>;
}

export interface ManagerPropertyListResult {
  properties: import("@/lib/properties").Property[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function listManagerProperties(params: {
  search?: string;
  category?: string;
  status?: string;
  published?: string;
  page?: number;
  limit?: number;
} = {}): Promise<ManagerPropertyListResult | null> {
  const result = await adminFetch<ManagerPropertyListResult>(
    `/manager/properties${toQuery(params)}`,
  );
  return result.ok ? result.data : null;
}

export async function getManagerProperty(
  id: string,
): Promise<import("@/lib/properties").Property | null> {
  const result = await adminFetch<{ property: import("@/lib/properties").Property }>(
    `/manager/properties/${id}`,
  );
  return result.ok ? (result.data?.property ?? null) : null;
}

export async function createManagerProperty(
  input: ManagerPropertyInput,
): Promise<{ ok: boolean; status: number; error?: string; issues?: string[] }> {
  const result = await adminFetch<{ error?: string; issues?: string[] }>(
    "/manager/properties",
    { method: "POST", body: JSON.stringify(input) },
  );
  return {
    ok: result.ok,
    status: result.status,
    error: result.data?.error,
    issues: result.data?.issues,
  };
}

export async function updateManagerProperty(
  id: string,
  input: Partial<ManagerPropertyInput>,
): Promise<{ ok: boolean; status: number; error?: string; issues?: string[] }> {
  const result = await adminFetch<{ error?: string; issues?: string[] }>(
    `/manager/properties/${id}`,
    { method: "PATCH", body: JSON.stringify(input) },
  );
  return {
    ok: result.ok,
    status: result.status,
    error: result.data?.error,
    issues: result.data?.issues,
  };
}

export async function deleteManagerProperty(id: string): Promise<boolean> {
  const result = await adminFetch(`/manager/properties/${id}`, { method: "DELETE" });
  return result.ok;
}

export interface CategoryInfo {
  id: string;
  slug: string;
  label: string;
  description: string;
  propertyCount: number;
  image: string;
}

export async function listCategories(): Promise<CategoryInfo[]> {
  const result = await adminFetch<{ categories: CategoryInfo[] }>("/categories");
  return result.ok ? (result.data?.categories ?? []) : [];
}

/* ---------------- Admin helpers (categories, users, audit, properties) ---------------- */

export type AdminCategory = CategoryInfo;

export async function adminListCategories(): Promise<AdminCategory[]> {
  const result = await adminFetch<{ categories: AdminCategory[] }>("/admin/categories");
  return result.ok ? (result.data?.categories ?? []) : [];
}

export async function adminCreateCategory(input: {
  slug: string;
  label: string;
  description?: string;
  image?: string;
}): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>("/admin/categories", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function adminUpdateCategory(
  id: string,
  input: { slug?: string; label?: string; description?: string; image?: string },
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(`/admin/categories/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function adminDeleteCategory(
  id: string,
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(`/admin/categories/${id}`, {
    method: "DELETE",
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export interface AdminUser {
  id: string;
  name: string;
  email: string;
  role: string;
  status: string;
  emailVerified?: boolean;
  createdAt?: string | null;
}

export async function adminListUsers(search = ""): Promise<AdminUser[]> {
  const result = await adminFetch<{ users: AdminUser[] }>(
    `/admin/users${toQuery({ search: search || undefined, limit: 100 })}`,
  );
  return result.ok ? (result.data?.users ?? []) : [];
}

export async function adminUpdateUser(
  id: string,
  input: { role?: string; status?: string },
): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>(`/admin/users/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export async function adminCreateManager(input: {
  name: string;
  email: string;
  password: string;
}): Promise<{ ok: boolean; status: number; error?: string }> {
  const result = await adminFetch<{ error?: string }>("/admin/managers", {
    method: "POST",
    body: JSON.stringify(input),
  });
  return { ok: result.ok, status: result.status, error: result.data?.error };
}

export interface AuditEntry {
  id: string;
  actorEmail: string;
  action: string;
  targetType: string;
  targetId: string;
  createdAt: string | null;
}

export async function adminListAuditLog(): Promise<AuditEntry[]> {
  const result = await adminFetch<{ entries: AuditEntry[] }>("/admin/audit-log");
  return result.ok ? (result.data?.entries ?? []) : [];
}

export interface AdminPropertyListResult {
  properties: import("@/lib/properties").Property[];
  page: number;
  limit: number;
  total: number;
  totalPages: number;
}

export async function adminListProperties(params: {
  search?: string;
  category?: string;
  status?: string;
  published?: string;
  page?: number;
  limit?: number;
} = {}): Promise<AdminPropertyListResult | null> {
  const result = await adminFetch<AdminPropertyListResult>(
    `/admin/properties${toQuery(params)}`,
  );
  return result.ok ? result.data : null;
}

export async function adminDeleteProperty(id: string): Promise<boolean> {
  const result = await adminFetch(`/admin/properties/${id}`, { method: "DELETE" });
  return result.ok;
}

export async function adminUpdateProperty(
  id: string,
  input: Partial<ManagerPropertyInput> & { published?: boolean },
): Promise<boolean> {
  const result = await adminFetch(`/admin/properties/${id}`, {
    method: "PATCH",
    body: JSON.stringify(input),
  });
  return result.ok;
}
