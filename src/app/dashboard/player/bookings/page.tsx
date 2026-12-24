"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { apiGet, apiPatch, apiDelete, apiPost, ApiError } from "@/lib/api";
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

export default function PlayerBookingsPage() {
  const router = useRouter();
  const queryClient = useQueryClient();
  const [editingBooking, setEditingBooking] = useState<Booking | null>(null);
  const [contactPhone, setContactPhone] = useState("");
  const [note, setNote] = useState("");
  const [actionLoading, setActionLoading] = useState(false);
  const [actionError, setActionError] = useState<string | null>(null);

  const { data: bookings, isLoading, error, refetch } = useQuery<Booking[]>({
    queryKey: ["bookings"],
    queryFn: async () => {
      const data = await apiGet<Booking[]>("/api/bookings");
      return data;
    },
    staleTime: 30000,
  });

  const handleUpdateBooking = async () => {
    if (!editingBooking) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await apiPatch(`/api/bookings/${editingBooking.id}`, {
        contactPhone: contactPhone || undefined,
        note: note || undefined,
      });
      setEditingBooking(null);
      setContactPhone("");
      setNote("");
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handleCancelBooking = async (booking: Booking) => {
    if (!confirm("Are you sure you want to cancel this booking?")) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await apiPost(`/api/bookings/${booking.id}/cancel`);
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to cancel booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handleDeleteBooking = async (booking: Booking) => {
    if (!confirm("Are you sure you want to delete this cancelled booking?")) return;
    setActionLoading(true);
    setActionError(null);
    try {
      await apiDelete(`/api/bookings/${booking.id}`);
      await queryClient.invalidateQueries({ queryKey: ["bookings"] });
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to delete booking");
    } finally {
      setActionLoading(false);
    }
  };

  const handlePayBooking = async (booking: Booking) => {
    setActionLoading(true);
    setActionError(null);
    try {
      const result = await apiPost<{ url: string; sessionId: string }>("/api/payments/checkout", { bookingId: booking.id });
      window.location.href = result.url;
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to start payment");
    } finally {
      setActionLoading(false);
    }
  };

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={["PLAYER"]}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={["PLAYER"]}>
        <ErrorState title="Failed to Load Bookings" message={error.message} onRetry={refetch} />
      </ProtectedRoute>
    );
  }

  const bookingList = bookings ?? [];
  const pendingPaymentBookings = bookingList.filter((b) => b.status === "PENDING" && b.expiresAt);
  const editableBookings = bookingList.filter((b) => b.status === "PENDING");
  const cancellableBookings = bookingList.filter((b) => b.status === "PENDING" || b.status === "PAID");

  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">My Bookings</h1>
          <p className="text-muted mt-1">View and manage all your turf bookings</p>
        </div>

        {actionError && (
          <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
            {actionError}
          </div>
        )}

        {pendingPaymentBookings.length > 0 && (
          <Card variant="raised" padding="lg" className="border-amber/30">
            <CardHeader>
              <CardTitle className="text-amber">Pending Payment</CardTitle>
              <CardDescription>Complete payment to secure these slots. They expire soon.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              {pendingPaymentBookings.map((booking) => (
                <div key={booking.id} className="flex items-center justify-between p-3 bg-surface rounded-xl">
                  <div className="flex-1 min-w-0">
                    <p className="font-medium text-chalk truncate">{booking.turf?.name}</p>
                    <p className="text-sm text-muted">
                      {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)} | Expires: {new Date(booking.expiresAt!).toLocaleTimeString()}
                    </p>
                  </div>
                  <Button size="sm" onClick={() => handlePayBooking(booking)} disabled={actionLoading}>
                    {actionLoading ? <Spinner size="sm" /> : "Pay Now"}
                  </Button>
                </div>
              ))}
            </CardContent>
          </Card>
        )}

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>Your complete booking history</CardDescription>
          </CardHeader>
          <CardContent>
            {bookingList.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                title="No bookings yet"
                description="Your booked turfs will appear here"
                action={{ label: "Browse Turfs", onClick: () => router.push("/turfs") }}
              />
            ) : (
              <div className="space-y-4">
                {bookingList.map((booking) => (
                  <div key={booking.id} className="p-4 bg-surface rounded-xl space-y-3">
                    <div className="flex items-center justify-between flex-wrap gap-2">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.turf?.name}</p>
                        <p className="text-sm text-muted">
                          {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)} - {timeSlotFormat(booking.startHour + 1)}
                        </p>
                        <p className="text-sm text-muted">Amount: ৳{booking.amount}</p>
                        {booking.contactPhone && (
                          <p className="text-sm text-muted">Phone: {booking.contactPhone}</p>
                        )}
                        {booking.note && (
                          <p className="text-sm text-muted">Note: {booking.note}</p>
                        )}
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised"}`}>
                          {statusIcons[booking.status]} {booking.status}
                        </span>
                      </div>
                    </div>

                    <div className="flex flex-wrap gap-2">
                      {editableBookings.some((b) => b.id === booking.id) && (
                        <Button
                          size="sm"
                          variant="outline"
                          onClick={() => {
                            setEditingBooking(booking);
                            setContactPhone(booking.contactPhone || "");
                            setNote(booking.note || "");
                          }}
                        >
                          Edit
                        </Button>
                      )}
                      {cancellableBookings.some((b) => b.id === booking.id) && (
                        <Button
                          size="sm"
                          variant="ghost"
                          className="text-coral hover:bg-coral/10"
                          onClick={() => handleCancelBooking(booking)}
                          disabled={actionLoading}
                        >
                          {actionLoading ? <Spinner size="sm" /> : "Cancel"}
                        </Button>
                      )}
                      {booking.status === "CANCELLED" && (
                        <Button
                          size="sm"
                          variant="ghost"
                          onClick={() => handleDeleteBooking(booking)}
                          disabled={actionLoading}
                        >
                          Delete
                        </Button>
                      )}
                      {booking.status === "PENDING" && (
                        <Button
                          size="sm"
                          onClick={() => handlePayBooking(booking)}
                          disabled={actionLoading}
                        >
                          Pay
                        </Button>
                      )}
                    </div>
                  </div>
                ))}
              </div>
            )}
          </CardContent>
        </Card>

        {editingBooking && (
          <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night/80 backdrop-blur-sm">
            <div className="bg-surface rounded-2xl p-6 w-full max-w-md">
              <h3 className="font-heading font-semibold text-xl text-chalk mb-4">Edit Booking</h3>
              <p className="text-muted mb-6">
                {editingBooking.turf?.name} on {formatDate(editingBooking.date)}
              </p>
              <div className="space-y-4">
                <Input
                  label="Contact Phone"
                  type="tel"
                  value={contactPhone}
                  onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContactPhone(e.target.value)}
                  placeholder="+880 XX XXX XXXX"
                />
                <div>
                  <label className="block text-sm font-medium text-chalk mb-1.5">Note (Optional)</label>
                  <textarea
                    value={note}
                    onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
                    rows={3}
                    className="w-full rounded-xl bg-raised border border-line px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
                    placeholder="Any special requests..."
                  />
                </div>
              </div>
              {actionError && (
                <div className="mt-4 p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm">
                  {actionError}
                </div>
              )}
              <div className="flex gap-2 mt-6">
                <Button variant="ghost" className="flex-1" onClick={() => setEditingBooking(null)}>
                  Cancel
                </Button>
                <Button className="flex-1" loading={actionLoading} onClick={handleUpdateBooking}>
                  Save Changes
                </Button>
              </div>
            </div>
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}