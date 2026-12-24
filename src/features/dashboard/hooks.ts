"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Booking, PaginatedResponse } from "@/types/api";

export interface PlayerDashboardStats {
  upcomingBookings: number;
  completedBookings: number;
  totalSpent: number;
  pendingBookings: number;
  recentBookings: Booking[];
}

export interface OwnerDashboardStats {
  activeTurfs: number;
  pendingBookings: number;
  thisMonthBookings: number;
  totalEarnings: number;
  recentBookings: Booking[];
}

export interface EarningsChartData {
  labels: string[];
  data: number[];
}

export interface AdminDashboardStats {
  totalUsers: number;
  activeTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: Booking[];
}

export interface AdminUserRow {
  id: string;
  name: string;
  email: string;
  role: "PLAYER" | "OWNER" | "ADMIN";
  isBlocked: boolean;
  createdAt: string;
  _count: { bookings: number; ownedTurfs: number };
}

export interface AdminPaymentRow {
  id: string;
  bookingId: string | null;
  userId: string;
  amount: number;
  stripeSessionId: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
  user?: { id: string; name: string; email: string };
  booking?: {
    id: string;
    date: string;
    startHour: number;
    turf?: { name: string };
  } | null;
}

export function usePlayerDashboard() {
  return useQuery<PlayerDashboardStats>({
    queryKey: ["player-dashboard"],
    queryFn: () => apiGet<PlayerDashboardStats>("/api/dashboard/player"),
    staleTime: 30000,
  });
}

export function useOwnerDashboard() {
  return useQuery<OwnerDashboardStats>({
    queryKey: ["owner-dashboard"],
    queryFn: () => apiGet<OwnerDashboardStats>("/api/dashboard/owner"),
    staleTime: 30000,
  });
}

export function useOwnerEarningsChart() {
  return useQuery<EarningsChartData>({
    queryKey: ["owner-earnings-chart"],
    queryFn: () => apiGet<EarningsChartData>("/api/dashboard/owner/earnings-chart"),
    staleTime: 30000,
  });
}

export function useAdminDashboard() {
  return useQuery<AdminDashboardStats>({
    queryKey: ["admin-dashboard"],
    queryFn: () => apiGet<AdminDashboardStats>("/api/dashboard/admin"),
    staleTime: 30000,
  });
}

export function useAdminUsers(params: {
  search?: string;
  role?: "PLAYER" | "OWNER" | "ADMIN";
  isBlocked?: boolean;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}) {
  const queryString = new URLSearchParams();
  if (params.search) queryString.set("search", params.search);
  if (params.role) queryString.set("role", params.role);
  if (params.isBlocked !== undefined) queryString.set("isBlocked", String(params.isBlocked));
  queryString.set("page", params.page.toString());
  queryString.set("limit", params.limit.toString());
  queryString.set("sortBy", params.sortBy);
  queryString.set("sortOrder", params.sortOrder);

  return useQuery<PaginatedResponse<AdminUserRow>>({
    queryKey: ["admin-users", params],
    queryFn: () => apiGet<PaginatedResponse<AdminUserRow>>(`/api/dashboard/admin/users?${queryString}`),
    staleTime: 30000,
  });
}

export function useAdminPayments(params: {
  status?: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
  userId?: string;
  page: number;
  limit: number;
  sortBy: string;
  sortOrder: "asc" | "desc";
}) {
  const queryString = new URLSearchParams();
  if (params.status) queryString.set("status", params.status);
  if (params.userId) queryString.set("userId", params.userId);
  queryString.set("page", params.page.toString());
  queryString.set("limit", params.limit.toString());
  queryString.set("sortBy", params.sortBy);
  queryString.set("sortOrder", params.sortOrder);

  return useQuery<PaginatedResponse<AdminPaymentRow>>({
    queryKey: ["admin-payments", params],
    queryFn: () => apiGet<PaginatedResponse<AdminPaymentRow>>(`/api/dashboard/admin/payments?${queryString}`),
    staleTime: 30000,
  });
}