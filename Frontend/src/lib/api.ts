
const env = (import.meta as ImportMeta & {
  env?: Record<string, string | undefined>;
}).env;

export const API_BASE = (
  env?.VITE_API_BASE_URL || "http://127.0.0.1:8000"
).replace(/\/$/, "");
// -------------------- TYPES --------------------

export type User = {
  id: number;
  name: string;
  email: string;
  phone?: string | null;
  role: string;
};

export type NotificationItem = {
  id: string;
  title: string;
  message: string;
  kind: string;
  created_at: string;
};

export type LoginResponse = {
  access_token: string;
  token_type: string;
  user: User;
};

export type Organization = {
  id: number;
  name: string;
  organization_type?: string | null;
  contact_email?: string | null;
};

export type OrganizationRequest = {
  id: number;
  organizer_id: number;
  organization_name: string;
  organization_type?: string | null;
  contact_email?: string | null;
  organization_id?: number | null;
  status: "pending" | "approved" | "rejected";
  decision_note?: string | null;
  created_at: string;
  reviewed_at?: string | null;
  reviewed_by?: number | null;
};

export type EventItem = {
  id: number;
  event_name: string;
  event_type: string;
  event_date: string;
  venue: string;
  expected_attendees: number;
  description?: string | null;
  organizer_id: number;
  organization_id: number;
};

export type Vendor = {
  id: number;
  vendor_name: string;
  company_name?: string | null;
  contact_number: string;
  email?: string | null;
  address?: string | null;
  user_id?: number | null;
  approval_status?: "pending" | "approved" | "rejected";
  rejection_reason?: string | null;
  reviewed_at?: string | null;
  created_at?: string | null;
};

export type Service = {
  id: number;
  service_name: string;
  category: string;
  description?: string | null;
  vendor_owner_id?: number | null;
  is_active?: boolean;
  is_deleted?: boolean;
  vendor_names?: string[];
};

export type VendorRegistration = {
  vendor_name: string;
  company_name?: string;
  email: string;
  password: string;
  contact_number: string;
  address: string;
};

export type Booking = {
  id: number;
  event_id: number;
  vendor_id: number;
  service_id: number;
  amount: number;
  status: "pending_confirmation" | "booked" | "completed" | "cancelled" | "rejected";
  booking_date?: string | null;
  request_id?: number | null;
  offer_id?: number | null;
  created_at?: string | null;
};

export type ServiceRequest = {
  id: number;
  event_id: number;
  service_id: number;
  vendor_id?: number | null;
  vendor_name?: string | null;
  organizer_id: number;
  requirements?: string | null;
  budget?: number | null;
  start_at?: string | null;
  end_at?: string | null;
  status: string;
  created_at: string;
  event_name: string;
  event_date: string;
  venue: string;
  service_name: string;
  organizer_name: string;
  my_offer_id?: number | null;
  my_offer_status?: string | null;
};

export type VendorOffer = {
  id: number;
  request_id: number;
  vendor_id: number;
  amount: number;
  inclusions?: string | null;
  message?: string | null;
  status: string;
  created_at: string;
  vendor_name: string;
  company_name?: string | null;
  approval_status: string;
};

export type Review = {
  id: number;
  booking_id: number;
  user_id: number;
  rating: number;
  quality_rating?: number | null;
  reliability_rating?: number | null;
  value_rating?: number | null;
  comment?: string | null;
  review_date: string;
};

// -------------------- TOKEN MANAGEMENT --------------------

// sessionStorage keeps the token for this browser tab/session.
const TOKEN_KEY = "eventhub_access_token";

export function getToken(): string | null {
  return sessionStorage.getItem(TOKEN_KEY);
}

function saveToken(token: string): void {
  sessionStorage.setItem(TOKEN_KEY, token);
}

export function clearSession(): void {
  sessionStorage.removeItem(TOKEN_KEY);
}

// -------------------- GENERAL API REQUEST --------------------

export async function request<T>(
  path: string,
  init: RequestInit = {},
): Promise<T> {
  const headers = new Headers(init.headers);

  // Set JSON content type only when sending a JSON body.
  if (init.body && !(init.body instanceof FormData)) {
    if (!headers.has("Content-Type")) {
      headers.set("Content-Type", "application/json");
    }
  }

  // Automatically attach the login token to protected requests.
  const token = getToken();

  if (token && !headers.has("Authorization")) {
    headers.set("Authorization", `Bearer ${token}`);
  }

  let response: Response;
  try {
    response = await fetch(`${API_BASE}${path}`, {
      ...init,
      headers,
    });
  } catch (error) {
    // Fetch TypeErrors are normally network, server, or browser CORS failures.
    // Include the configured API address so local setup problems are diagnosable.
    const reason = error instanceof Error ? error.message : String(error);
    throw new Error(`Cannot reach the EventHub API at ${API_BASE}. Check that the backend is running and that its CORS settings allow this frontend origin. (${reason})`);
  }

  const raw = await response.text();

  let body: any = null;

  try {
    body = raw ? JSON.parse(raw) : null;
  } catch {
    body = raw;
  }

  if (!response.ok) {
    const detail = body?.detail;

    const message = Array.isArray(detail)
      ? detail
          .map(
            (error: any) =>
              `${error.loc?.slice(-1)[0] || "Field"}: ${error.msg}`,
          )
          .join(" · ")
      : typeof detail === "string"
        ? detail
        : typeof body === "string"
          ? body
          : `Request failed (${response.status})`;

    // A rejected token means the user may need to log in again.
    if (response.status === 401) {
      clearSession();
    }

    throw new Error(message);
  }

  return body as T;
}

// -------------------- AUTHENTICATION --------------------

export async function register(payload: {
  name: string;
  email: string;
  phone?: string;
  password: string;
  organization_name: string;
  organization_type?: string;
  organization_contact_email?: string;
}): Promise<User> {
  return request<User>("/auth/register", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function registerVendor(payload: VendorRegistration): Promise<Vendor> {
  return request<Vendor>("/auth/register/vendor", {
    method: "POST",
    body: JSON.stringify(payload),
  });
}

export async function login(
  email: string,
  password: string,
): Promise<LoginResponse> {
  // The backend expects form fields named "username" and "password".
  // Put the user's email in the username field.
  const form = new URLSearchParams();

  form.set("username", email);
  form.set("password", password);

  const result = await request<LoginResponse>("/auth/login", {
    method: "POST",
    headers: {
      "Content-Type": "application/x-www-form-urlencoded",
    },
    body: form.toString(),
  });

  saveToken(result.access_token);

  return result;
}

export async function getCurrentUser(): Promise<User> {
  return request<User>("/auth/me");
}

export function logout(): void {
  clearSession();
}

// -------------------- EVENTHUB API METHODS --------------------

export const api = {
  // Health
  health: () => request<any>("/health"),

  // Role-scoped notifications derived from live EventHub records
  notifications: () => request<NotificationItem[]>("/notifications/"),

  // Authentication
  register,
  login,
  getCurrentUser,
  logout,

  // Users
  users: () => request<User[]>("/users/"),

  createUser: (payload: {
    name: string;
    email: string;
    phone?: string;
    password: string;
    role: "organizer" | "vendor" | "admin";
    organization_id?: number;
  }) =>
    request<User>("/users/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  user: (id: number) => request<User>(`/users/${id}`),
  deleteUser: (id: number) => request<void>(`/users/${id}`, { method: "DELETE" }),

  // Organizations
  organizations: () => request<Organization[]>("/organizations/"),

  organizationRequests: (statusFilter = "pending") =>
    request<OrganizationRequest[]>(`/organizations/requests?status_filter=${encodeURIComponent(statusFilter)}`),
  myOrganizationRequests: () => request<OrganizationRequest[]>("/organizations/requests/me"),
  approveOrganizationRequest: (id: number) => request<OrganizationRequest>(`/organizations/requests/${id}/approve`, { method: "POST" }),
  rejectOrganizationRequest: (id: number, reason?: string) => request<OrganizationRequest>(`/organizations/requests/${id}/reject`, { method: "POST", body: JSON.stringify({ reason: reason || null }) }),
  createOrganizationRequest: (payload: { organization_name: string; organization_type?: string; contact_email?: string }) =>
    request<OrganizationRequest>("/organizations/requests", { method: "POST", body: JSON.stringify(payload) }),
  createOrganization: (
    payload: Omit<Organization, "id">,
  ) =>
    request<Organization>("/organizations/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Events
  events: () => request<EventItem[]>("/events/"),

  event: (id: number) =>
    request<EventItem>(`/events/${id}`),

  createEvent: (payload: Omit<EventItem, "id">) =>
    request<EventItem>("/events/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  deleteEvent: (id: number) =>
    request<void>(`/events/${id}`, {
      method: "DELETE",
    }),

  // Vendors and admin approval workflow
  vendors: () => request<Vendor[]>("/vendors/"),
  myVendorProfile: () => request<Vendor>("/vendors/me"),
  updateMyVendorProfile: (payload: Partial<Omit<Vendor, "id">>) =>
    request<Vendor>("/vendors/me", { method: "PATCH", body: JSON.stringify(payload) }),
  resubmitVendorApplication: () =>
    request<Vendor>("/vendors/me/resubmit", { method: "POST" }),
  vendorApplications: (statusFilter = "pending") =>
    request<Vendor[]>(`/vendors/applications?status_filter=${encodeURIComponent(statusFilter)}`),
  approveVendor: (id: number) =>
    request<Vendor>(`/vendors/${id}/approve`, { method: "POST" }),
  rejectVendor: (id: number, reason?: string) =>
    request<Vendor>(`/vendors/${id}/reject`, { method: "POST", body: JSON.stringify({ reason: reason || null }) }),
  myServices: () => request<Service[]>("/vendors/me/services"),
  createMyService: (payload: Omit<Service, "id">) =>
    request<Service>("/vendors/me/services", { method: "POST", body: JSON.stringify(payload) }),
  updateService: (id: number, payload: Partial<Service>) =>
    request<Service>(`/services/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),
  deleteService: (id: number) => request<void>(`/services/${id}`, { method: "DELETE" }),

  vendor: (id: number) =>
    request<Vendor>(`/vendors/${id}`),

  createVendor: (
    payload: Omit<Vendor, "id">,
  ) =>
    request<Vendor>("/vendors/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  assignService: (vendorId: number, serviceId: number) =>
    request<any>(`/vendors/${vendorId}/services/${serviceId}`, {
      method: "POST",
    }),

  removeService: (vendorId: number, serviceId: number) =>
    request<void>(`/vendors/${vendorId}/services/${serviceId}`, {
      method: "DELETE",
    }),

  // Services
  services: () => request<Service[]>("/services/"),

  service: (id: number) =>
    request<Service>(`/services/${id}`),

  createService: (
    payload: Omit<Service, "id">,
  ) =>
    request<Service>("/services/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Service requests and vendor offers
  myRequests: () => request<ServiceRequest[]>("/requests/mine"),
  incomingRequests: () => request<ServiceRequest[]>("/requests/incoming"),
  createRequest: (payload: { event_id: number; service_id: number; vendor_id?: number; requirements?: string; budget?: number; start_at?: string; end_at?: string }) =>
    request<ServiceRequest>("/requests/", { method: "POST", body: JSON.stringify(payload) }),
  cancelRequest: (id: number) =>
    request<ServiceRequest>(`/requests/${id}/cancel`, { method: "POST" }),
  offers: (requestId: number) => request<VendorOffer[]>(`/requests/${requestId}/offers`),
  submitOffer: (requestId: number, payload: { amount: number; inclusions?: string; message?: string }) =>
    request<VendorOffer>(`/requests/${requestId}/offers`, { method: "POST", body: JSON.stringify(payload) }),
  selectOffer: (requestId: number, offerId: number) =>
    request<Booking>(`/requests/${requestId}/offers/${offerId}/select`, { method: "POST" }),
  decideBookingRequest: (requestId: number, decision: "accept" | "decline") =>
    request<Booking>(`/requests/${requestId}/decision`, { method: "POST", body: JSON.stringify({ decision }) }),

  // Bookings
  bookings: () => request<Booking[]>("/bookings/"),

  booking: (id: number) =>
    request<Booking>(`/bookings/${id}`),
  updateBooking: (id: number, payload: { status: "booked" | "cancelled" | "completed" | "rejected" }) =>
    request<Booking>(`/bookings/${id}`, { method: "PATCH", body: JSON.stringify(payload) }),

  createBooking: (
    payload: Omit<Booking, "id" | "booking_date">,
  ) =>
    request<Booking>("/bookings/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Reviews
  reviews: () => request<Review[]>("/reviews/"),

  createReview: (
    payload: Omit<Review, "id" | "user_id" | "review_date">,
  ) =>
    request<Review>("/reviews/", {
      method: "POST",
      body: JSON.stringify(payload),
    }),

  // Analytics
  analyticsSummary: () => request<any>("/analytics/summary"),

  popularVendors: () => request<any[]>("/analytics/popular-vendors"),
};
