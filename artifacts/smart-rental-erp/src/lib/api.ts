export const API_BASE = process.env.NEXT_PUBLIC_API_URL || "http://localhost:4000";

async function request<T>(path: string, init?: RequestInit): Promise<T> {
  const token = typeof window !== "undefined" ? localStorage.getItem("token") : null;
  const headers: HeadersInit = { "Content-Type": "application/json", ...(init?.headers || {}) };
  if (token) (headers as Record<string, string>)["Authorization"] = `Bearer ${token}`;
  const res = await fetch(`${API_BASE}${path}`, { ...init, headers, cache: "no-store" });
  const isJson = res.headers.get("content-type")?.includes("application/json");
  const data = isJson ? await res.json() : await res.text();
  if (!res.ok) {
    const msg = isJson ? (data as any).message : res.statusText;
    throw new Error(msg || "Request failed");
  }
  return data as T;
}

export type User = { id: string; email: string; name: string; role: string; createdAt: string };
export type Customer = { id: string; fullName: string; email: string; phone: string; address?: string; idNumber: string; notes?: string; createdAt: string };
export type Equipment = { id: string; name: string; category: string; serialNumber: string; dailyRate: string; status: string; description?: string; createdAt: string };
export type Rental = { id: string; customerId: string; userId: string; startDate: string; endDate: string; returnedAt?: string; totalCost?: string; status: string; notes?: string; createdAt: string; customer?: Customer; items?: any[] };
export type RentalItem = { id: string; rentalId: string; equipmentId: string; dailyRateAtRental: string; lineTotal: string };
export type MaintenanceLog = { id: string; equipmentId: string; issue: string; repairStatus: string; repairDate?: string; assignedTechnician?: string; notes?: string; createdAt: string; equipment?: any };
export type DashboardStats = {
  activeRentals: number;
  availableEquipment: number;
  monthlyRevenue: number;
  upcomingReturns: any[];
  recentActivity: any[];
  equipmentUtilization: { category: string; total: number; rented: number }[];
};
export type AuthResponse = { token: string; user: User };

export const api = {
  auth: {
    login: (body: { email: string; password: string }) => request<AuthResponse>("/auth/login", { method: "POST", body: JSON.stringify(body) }),
    me: () => request<User>("/auth/me"),
  },
  customers: {
    list: (q?: string, page = 1, pageSize = 25) =>
      request<{ data: Customer[]; total: number }>(`/customers${q ? `?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}` : ""}`),
    get: (id: string) => request<Customer>(`/customers/${id}`),
    create: (body: unknown) => request<Customer>("/customers", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<Customer>(`/customers/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request<void>(`/customers/${id}`, { method: "DELETE" }),
  },
  equipment: {
    list: (q?: string, page = 1, pageSize = 50) =>
      request<{ data: Equipment[]; total: number }>(`/equipment${q ? `?q=${encodeURIComponent(q)}&page=${page}&pageSize=${pageSize}` : ""}`),
    get: (id: string) => request<Equipment>(`/equipment/${id}`),
    create: (body: unknown) => request<Equipment>("/equipment", { method: "POST", body: JSON.stringify(body) }),
    update: (id: string, body: unknown) => request<Equipment>(`/equipment/${id}`, { method: "PATCH", body: JSON.stringify(body) }),
    remove: (id: string) => request<void>(`/equipment/${id}`, { method: "DELETE" }),
  },
  rentals: {
    list: () => request<{ data: Rental[]; total: number }>("/rentals"),
    get: (id: string) => request<Rental>(`/rentals/${id}`),
    create: (body: unknown) => request<Rental>("/rentals", { method: "POST", body: JSON.stringify(body) }),
    return: (id: string, body: unknown) => request<Rental>(`/rentals/${id}/return`, { method: "POST", body: JSON.stringify(body) }),
  },
  maintenance: {
    list: () => request<{ data: MaintenanceLog[]; total: number }>("/maintenance"),
    create: (body: unknown) => request<MaintenanceLog>("/maintenance", { method: "POST", body: JSON.stringify(body) }),
    complete: (id: string) => request<MaintenanceLog>(`/maintenance/${id}/complete`, { method: "POST" }),
  },
  reports: {
    equipmentUtilization: () => request<any[]>("/reports/equipment-utilization"),
  },
  dashboard: {
    stats: () => request<DashboardStats>("/dashboard/stats"),
  },
};
