/**
 * Thin client for the ANU Interiors Node/Express API (E:\AnuinteriorssssApi).
 *
 * The API runs on port 2379 and is reached from the phone the same way Metro
 * is — over `adb reverse tcp:2379 tcp:2379`, so 127.0.0.1 on the device maps
 * to the dev machine. Change BASE_URL to the LAN IP (http://192.168.x.x:2379)
 * if you run the device off-cable.
 */

export const BASE_URL = 'https://anuinteriorss.com:1233/nodeapp';

/** Envelope every endpoint returns: { status, message, data }. */
interface ApiEnvelope<T> {
  status: number;
  message: string;
  data: T;
}

export class ApiError extends Error {
  status: number;
  constructor(message: string, status: number) {
    super(message);
    this.status = status;
  }
}

const READ_TIMEOUT_MS = 12000;
const RETRY_DELAYS_MS = [800, 2000];

/**
 * Reads are tried again when the server cannot be reached, because the first
 * request after opening the app can fail while the phone is still connecting.
 * Writes are sent once: a repeat could save the same thing twice.
 */
async function request<T>(path: string, options?: RequestInit): Promise<T> {
  if (options?.method && options.method !== 'GET') return send<T>(path, options);
  for (const delay of RETRY_DELAYS_MS) {
    try {
      return await send<T>(path, options, READ_TIMEOUT_MS);
    } catch (e) {
      if (!(e instanceof ApiError) || e.status !== 0) throw e;
      await new Promise((resolve) => setTimeout(resolve, delay));
    }
  }
  return send<T>(path, options, READ_TIMEOUT_MS);
}

async function send<T>(path: string, options?: RequestInit, timeout?: number): Promise<T> {
  const controller = new AbortController();
  const timer = timeout ? setTimeout(() => controller.abort(), timeout) : undefined;
  let res: Response;
  try {
    res = await fetch(`${BASE_URL}${path}`, {
      ...options,
      signal: controller.signal,
      headers: { 'Content-Type': 'application/json', ...(options?.headers || {}) },
    });
  } catch {
    throw new ApiError('Cannot reach the server. Check your internet connection.', 0);
  } finally {
    clearTimeout(timer);
  }

  let body: ApiEnvelope<T>;
  try {
    body = await res.json();
  } catch {
    throw new ApiError('Unexpected response from server', res.status);
  }

  // The API signals outcome via the envelope's `status`, not the HTTP code.
  if (body.status !== 200) {
    throw new ApiError(body.message || 'Request failed', body.status);
  }
  return body.data;
}

/* ---------------- Types (mirror the SQL columns) ---------------- */

export type Role = 0 | 1; // 0 = admin, 1 = employee

export interface SessionUser {
  id: number;
  name: string;
  number: string;
  role: Role;
}

export interface EmployeeRow {
  id: number;
  name: string;
  number: string;
  role?: Role;
  created_at?: string;
}

export type CustomerStatus = 'Pending' | 'In Progress' | 'Completed';

export interface ApiCustomer {
  id: number;
  name: string;
  phone: string;
  address: string;
  scope: string | null;
  status: CustomerStatus;
  visited: 0 | 1;
  note: string | null;
  assignedToId: number | null;
  assignedTo: string | null;
  created_at: string;
  updated_at: string;
}

export interface ApiActivity {
  id: number;
  kind: 'assigned' | 'status' | 'requirement' | 'visit';
  text: string;
  created_at: string;
}

export interface ApiCustomerDetail extends ApiCustomer {
  timeline: ApiActivity[];
}

export interface DashboardStats {
  totalAssigned: number;
  pending: number;
  inProgress: number;
  completed: number;
  visited: number;
  recentActivity: (ApiActivity & { customer: string })[];
}

/* ---------------- Endpoints ---------------- */

export const api = {
  login: (number: string, pwd: string) =>
    request<SessionUser>('/login', { method: 'POST', body: JSON.stringify({ number, pwd }) }),

  // Employees
  listEmployees: () => request<EmployeeRow[]>('/employees'),
  employeeDropdown: () => request<EmployeeRow[]>('/employees/dropdown'),
  createEmployee: (data: { name: string; number: string; pwd: string; role: Role }) =>
    request<{ id: number }>('/employees', { method: 'POST', body: JSON.stringify(data) }),
  registerPlayer: (id: number, player_id: string) =>
    request<null>(`/employees/${id}/player`, { method: 'PATCH', body: JSON.stringify({ player_id }) }),

  // Customers
  listCustomers: () => request<ApiCustomer[]>('/customers'),
  customersForEmployee: (empId: number) =>
    request<ApiCustomer[]>(`/customers/employee/${empId}`),
  getCustomer: (id: number | string) => request<ApiCustomerDetail>(`/customer/${id}`),
  createCustomer: (data: {
    name: string;
    phone: string;
    address: string;
    scope?: string;
    assigned_to?: number;
    assignedToName?: string;
    created_by?: number;
  }) => request<{ id: number }>('/customers', { method: 'POST', body: JSON.stringify(data) }),
  assignCustomer: (
    id: number | string,
    data: { assigned_to: number; assignedToName?: string; actorId?: number },
  ) => request<null>(`/customer/${id}/assign`, { method: 'PATCH', body: JSON.stringify(data) }),
  updateCustomerStatus: (
    id: number | string,
    data: { status?: CustomerStatus; visited?: boolean; note?: string; actorId?: number },
  ) => request<null>(`/customer/${id}/status`, { method: 'PATCH', body: JSON.stringify(data) }),

  // Dashboard
  dashboardStats: () => request<DashboardStats>('/dashboard/stats'),
};
