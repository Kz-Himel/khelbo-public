export interface User {
  id: string;
  name: string;
  email: string;
  role: "PLAYER" | "OWNER" | "ADMIN";
  isBlocked: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Turf {
  id: string;
  ownerId: string;
  name: string;
  location: string;
  sportType: "FOOTBALL" | "BADMINTON" | "CRICKET";
  pricePerHour: number;
  openHour: number;
  closeHour: number;
  imageUrls: string[];
  description: string | null;
  isActive: boolean;
  createdAt: string;
  updatedAt: string;
}

export interface Booking {
  id: string;
  userId: string;
  turfId: string;
  date: string;
  startHour: number;
  amount: number;
  status: "PENDING" | "PAID" | "APPROVED" | "COMPLETED" | "CANCELLED";
  expiresAt: string | null;
  contactPhone: string | null;
  note: string | null;
  createdAt: string;
  updatedAt: string;
  turf?: Turf;
  user?: User;
  payment?: Payment;
}

export interface Payment {
  id: string;
  bookingId: string | null;
  userId: string;
  amount: number;
  stripeSessionId: string;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
  createdAt: string;
  updatedAt: string;
}

export interface PaginatedResponse<T> {
  data: T[];
  meta: {
    total: number;
    page: number;
    limit: number;
    totalPages: number;
  };
}

export interface ApiResponse<T = unknown> {
  success: boolean;
  data?: T;
  message?: string;
  errors?: Record<string, string[]>;
}

export interface TurfFilters {
  search?: string;
  sportType?: "FOOTBALL" | "BADMINTON" | "CRICKET";
  location?: string;
  minPrice?: number;
  maxPrice?: number;
  sortBy?: "pricePerHour" | "createdAt" | "name";
  sortOrder?: "asc" | "desc";
  page?: number;
  limit?: number;
}