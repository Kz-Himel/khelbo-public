"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { useAdminDashboard } from "@/features/dashboard/hooks";

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" });

const timeSlotFormat = (hour: number) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
};

const statusColors: Record<string, string> = {
  PENDING: "bg-amber/20 text-amber",
  PAID: "bg-lime/20 text-lime",
  APPROVED: "bg-teal/20 text-teal",
  COMPLETED: "bg-chalk/20 text-chalk",
  CANCELLED: "bg-coral/20 text-coral",
};

export default function AdminDashboardPage() {
  const { data: stats, isLoading, error, refetch } = useAdminDashboard();

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={["ADMIN"]}>
        <ErrorState title="Failed to Load Dashboard" message={error.message} onRetry={refetch} />
      </ProtectedRoute>
    );
  }

  if (!stats) return null;

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Admin Dashboard</h1>
          <p className="text-muted mt-1">Platform overview and management</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">{stats.totalUsers}</div>
              <div className="text-muted">Total Users</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">{stats.activeTurfs}</div>
              <div className="text-muted">Active Turfs</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-amber">{stats.totalBookings}</div>
              <div className="text-muted">Total Bookings</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-chalk">BDT {stats.totalRevenue}</div>
              <div className="text-muted">Platform Revenue</div>
            </CardContent>
          </Card>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Recent Bookings</CardTitle>
            <CardDescription>Latest platform booking activity</CardDescription>
          </CardHeader>
          <CardContent>
            {stats.recentBookings.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No bookings yet"
                description="Bookings will appear here as users make reservations"
              />
            ) : (
              <div className="space-y-3">
                {stats.recentBookings.map((booking) => (
                  <div key={booking.id} className="flex items-center justify-between gap-4 p-3 bg-surface rounded-xl">
                    <div className="min-w-0 flex-1">
                      <p className="font-medium text-chalk truncate">
                        {booking.user?.name ?? "Unknown user"} <span className="text-muted font-normal">booked</span> {booking.turf?.name ?? "Unknown turf"}
                      </p>
                      <p className="text-sm text-muted">
                        {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)} | BDT {booking.amount}
                      </p>
                    </div>
                    <span className={`px-2 py-1 rounded-full text-sm font-medium shrink-0 ${statusColors[booking.status] || "bg-raised text-muted"}`}>
                      {booking.status}
                    </span>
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
