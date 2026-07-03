import type { User, Customer, Equipment, Rental, RentalItem, MaintenanceLog } from "@smart-rental/db";

export type Paginated<T> = { data: T[]; total: number; page: number; pageSize: number; totalPages: number };
export type AuthResponse = { token: string; user: User };
export type DashboardStats = {
  activeRentals: number;
  availableEquipment: number;
  monthlyRevenue: number;
  upcomingReturns: { id: string; customerName: string; endDate: string; equipmentNames: string[] }[];
  recentActivity: { id: string; action: string; createdAt: string }[];
  equipmentUtilization: { category: string; total: number; rented: number }[];
};

export type RevenueReportPoint = { label: string; revenue: number; rentalsCount: number };
export type TopCustomer = { customerId: string; customerName: string; totalSpent: number; rentalsCount: number };
export type OverdueRental = { id: string; customerName: string; endDate: string; totalCost: number | null };
export type EquipmentUtilization = { category: string; total: number; available: number; rented: number; maintenance: number };
export type RentalHistory = { month: string; rentalsCount: number; revenue: number };

const BASE = import.meta.env.VITE_API_URL || "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = localStorage.getItem("token");
  const headers: HeadersInit = { "Content-Type": "application/json", ...(init?.headers || {}) };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${BASE}${path}`, { ...init, headers });
  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: res.statusText }));
    throw new Error(err.message || "Request failed");
  }
  return res.json() as Promise<T>;
}

export const api = {
  auth: {
    login: (body: { email: string; password: string }) =>
      request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    me: () => request<User>("/auth/me"),
  },
  customers: {
    list: (q?: string, page = 1, pageSize = 25) =>
      request<Paginated<Customer>>(`/customers${q ? `?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}` : ""}`),
    get: (id: string) => request<Customer>(`/customers/${id}`),
    create: (body: unknown) => request<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<Customer>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request<void>(`/customers/${id}`, { method: "DELETE" }),
    history: (id: string) => request<Rental[]>(`/customers/${id}/rentals`),
  },
  equipment: {
    list: (q?: string, page = 1, pageSize = 50) =>
      request<Paginated<Equipment>>(`/equipment${q ? `?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}` : ""}`),
    get: (id: string) => request<Equipment>(`/equipment/${id}`),
    create: (body: unknown) => request<Equipment>("/equipment", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<Equipment>(`/equipment/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request<void>(`/equipment/${id}`, { method: "DELETE" }),
  },
  rentals: {
    list: (page = 1, pageSize = 25) =>
      request<Paginated<Rental & { customer: Customer; items: (RentalItem & { equipment: Equipment })[] }>>(`/rentals?page=${page}&pageSize=${pageSize}`),
    get: (id: string) => request<Rental & { customer: Customer; items: (RentalItem & { equipment: Equipment })[] }>(`/rentals/${id}`),
    create: (body: unknown) => request<Rental>("/rentals", { method: "POST", body: JSON.stringify(body) }),
    return: (id: string, body: unknown) => request<Rental>(`/rentals/${id}/return`, { method: "POST", body: JSON.stringify(body) }),
  },
  rentalItems: {
    verify: (rentalId: string) =>
      request<{ available: boolean }>(`/rentals/${rentalId}/verify-availability`),
  },
  maintenance: {
    list: (page = 1, pageSize = 50) =>
      request<Paginated<MaintenanceLog & { equipment: Equipment }>>(`/maintenance?page=${page}&pageSize=${pageSize}`),
    create: (body: unknown) => request<MaintenanceLog>("/maintenance", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<MaintenanceLog>(`/maintenance/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    complete: (id: string) => request<MaintenanceLog>(`/maintenance/${id}/complete`, { method: "POST" }),
  },
  dashboard: {
    stats: () => request<DashboardStats>("/dashboard/stats"),
  },
  reports: {
    revenue: (params?: Record<string, string>) => request<RevenueReportPoint[]>(`/reports/revenue${params ? "?" + new URLSearchParams(params).toString() : ""}`),
    topCustomers: (limit = 10) => request<TopCustomer[]>(`/reports/top-customers?limit=${limit}`),
    overdue: () => request<OverdueRental[]>("/reports/overdue"),
    equipmentUtilization: () => request<EquipmentUtilization[]>("/reports/equipment-utilization"),
    rentalHistory: () => request<RentalHistory[]>("/reports/rental-history"),
  },
};
