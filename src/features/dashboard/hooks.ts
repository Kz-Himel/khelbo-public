"use client";

import { useQuery } from "@tanstack/react-query";
import { apiGet } from "@/lib/api";
import type { Booking, Payment, Turf, PaginatedResponse } from "@/types/api";

interface PlayerDashboardStats {
  upcomingBookings: number;
  completedBookings: number;
  totalSpent: number;
  pendingBookings: number;
  recentBookings: Booking[];
}

interface OwnerDashboardStats {
  activeTurfs: number;
  pendingBookings: number;
  thisMonthBookings: number;
  totalEarnings: number;
  recentBookings: Booking[];
}

interface EarningsChartData {
  labels: string[];
  data: number[];
}

interface AdminDashboardStats {
  totalUsers: number;
  activeTurfs: number;
  totalBookings: number;
  totalRevenue: number;
  recentBookings: Booking[];
}

export function usePlayerDashboard() {
  return useQuery<PlayerDashboardStats>({
    queryKey: ["player-dashboard"],
    queryFn: async () => {
      const data = await apiGet<PlayerDashboardStats>("/api/dashboard/player");
      return data;
    },
    staleTime: 30000,
  });
}

export function useOwnerDashboard() {
  return useQuery<OwnerDashboardStats>({
    queryKey: ["owner-dashboard"],
    queryFn: async () => {
      const data = await apiGet<OwnerDashboardStats>("/api/dashboard/owner");
      return data;
    },
    staleTime: 30000,
  });
}

export function useOwnerEarningsChart() {
  return useQuery<EarningsChartData>({
    queryKey: ["owner-earnings-chart"],
    queryFn: async () => {
      const data = await apiGet<EarningsChartData>("/api/dashboard/owner/earnings-chart");
      return data;
    },
    staleTime: 30000,
  });
}

export function useAdminDashboard() {
  return useQuery<AdminDashboardStats>({
    queryKey: ["admin-dashboard"],
    queryFn: async () => {
      const data = await apiGet<AdminDashboardStats>("/api/dashboard/admin");
      return data;
    },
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

  return useQuery<PaginatedResponse<any>>({
    queryKey: ["admin-users", params],
    queryFn: async () => {
      const data = await apiGet<PaginatedResponse<any>>(`/api/dashboard/admin/users?${queryString}`);
      return data;
    },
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

  return useQuery<PaginatedResponse<any>>({
    queryKey: ["admin-payments", params],
    queryFn: async () => {
      const data = await apiGet<PaginatedResponse<any>>(`/api/dashboard/admin/payments?${queryString}`);
      return data;
    },
    staleTime: 30000,
  });
}