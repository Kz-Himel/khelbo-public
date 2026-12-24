"use client";

import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { useQuery, useQueryClient } from "@tanstack/react-query";
import type { Booking } from "@/types/api";

const timeSlotFormat = (hour: number) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
};

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

const statusColors: Record<string, string> = {
  PENDING: "bg-amber/20 text-amber",
  PAID: "bg-lime/20 text-lime",
  APPROVED: "bg-teal/20 text-teal",
  COMPLETED: "bg-chalk/20 text-chalk",
  CANCELLED: "bg-coral/20 text-coral",
};

const statusIcons: Record<string, string> = {
  PENDING: "⏳",
  PAID: "✅",
  APPROVED: "🏁",
  COMPLETED: "🎉",
  CANCELLED: "❌",
};

export default function OwnerBookingsPage() {
  const queryClient = useQueryClient();
  const [actionLoading, setActionLoading] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: bookings, isLoading, error, refetch } = useQuery<Booking[]>({
    queryKey: ["owner-bookings"],
    queryFn: async () => {
      const data = await apiGet<Booking[]>("/api/bookings");
      return data;
    },
    staleTime: 30000,
  });

  const handleApprove = async (booking: Booking) => {
    setActionLoading(booking.id);
    setActionError(null);
    try {
      await apiPost(`/api/bookings/${booking.id}/approve`);
      await queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to approve booking");
    } finally {
      setActionLoading(null);
    }
  };

  const handleDecline = async (booking: Booking) => {
    if (!confirm("Are you sure you want to decline this booking? The player will be refunded.")) return;
    setActionLoading(booking.id);
    setActionError(null);
    try {
      await apiPost(`/api/bookings/${booking.id}/decline`);
      await queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to decline booking");
    } finally {
      setActionLoading(null);
    }
  };

  const handleComplete = async (booking: Booking) => {
    setActionLoading(booking.id);
    setActionError(null);
    try {
      await apiPost(`/api/bookings/${booking.id}/complete`);
      await queryClient.invalidateQueries({ queryKey: ["owner-bookings"] });
      await queryClient.invalidateQueries({ queryKey: ["owner-dashboard"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to complete booking");
    } finally {
      setActionLoading(null);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <ErrorState title="Failed to Load Bookings" message={error.message} onRetry={refetch} />
      </ProtectedRoute>
    );
  }

  const bookingList = bookings ?? [];
  const pendingBookings = bookingList.filter((b) => b.status === "PAID");
  const approvedBookings = bookingList.filter((b) => b.status === "APPROVED");
  const otherBookings = bookingList.filter((b) => b.status === "PENDING" || b.status === "COMPLETED" || b.status === "CANCELLED");

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Bookings</h1>
          <p className="text-muted mt-1">Manage booking requests for your turfs</p>
        </div>

        {actionError && (
          <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
            {actionError}
          </div>
        )}

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle className="text-amber">Pending Approval</CardTitle>
            <CardDescription>Bookings with paid amount awaiting your approval</CardDescription>
          </CardHeader>
          <CardContent>
            {pendingBookings.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No pending approvals"
                description="Bookings that have been paid will appear here"
              />
            ) : (
              <div className="space-y-4">
                {pendingBookings.map((booking) => (
                  <div key={booking.id} className="p-4 bg-surface rounded-xl space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.user?.name}</p>
                        <p className="text-sm text-muted">{booking.turf?.name} | {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)}</p>
                        <p className="text-sm text-muted">Amount: ৳{booking.amount} | Phone: {booking.contactPhone || "N/A"}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised"}`}>
                        {statusIcons[booking.status]} {booking.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" loading={actionLoading === booking.id} onClick={() => handleApprove(booking)}>
                        Approve
                      </Button>
                      <Button
                        size="sm"
                        variant="ghost"
                        className="text-coral hover:bg-coral/10"
                        loading={actionLoading === booking.id}
                        onClick={() => handleDecline(booking)}
                      >
                        Decline & Refund
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Ready to Complete</CardTitle>
            <CardDescription>Approved bookings that have not been marked as completed yet</CardDescription>
          </CardHeader>
          <CardContent>
            {approvedBookings.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                title="No bookings ready to complete"
                description="Approved bookings will appear here after the slot starts"
              />
            ) : (
              <div className="space-y-4">
                {approvedBookings.map((booking) => (
                  <div key={booking.id} className="p-4 bg-surface rounded-xl space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.user?.name}</p>
                        <p className="text-sm text-muted">{booking.turf?.name} | {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised"}`}>
                        {statusIcons[booking.status]} {booking.status}
                      </span>
                    </div>
                    <div className="flex flex-wrap gap-2">
                      <Button size="sm" loading={actionLoading === booking.id} onClick={() => handleComplete(booking)}>
                        Mark as Completed
                      </Button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>Complete booking history for your turfs</CardDescription>
          </CardHeader>
          <CardContent>
            {otherBookings.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                title="No other bookings"
                description="Pending, completed, and cancelled bookings will appear here"
              />
            ) : (
              <div className="space-y-4">
                {otherBookings.map((booking) => (
                  <div key={booking.id} className="p-4 bg-surface rounded-xl">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.user?.name}</p>
                        <p className="text-sm text-muted">{booking.turf?.name} | {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised"}`}>
                        {statusIcons[booking.status]} {booking.status}
                      </span>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}