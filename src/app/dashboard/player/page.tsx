"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { usePlayerDashboard } from "@/features/dashboard/hooks";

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

export default function PlayerDashboardPage() {
  const router = useRouter();
  const { data: stats, isLoading, error, refetch } = usePlayerDashboard();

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
        <ErrorState title="Failed to Load Dashboard" message={error.message} onRetry={refetch} />
      </ProtectedRoute>
    );
  }

  if (!stats) return null;
  const recentBookings = stats.recentBookings;

  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Dashboard</h1>
          <p className="text-muted mt-1">Welcome back! Here&apos;s an overview of your bookings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">{stats.upcomingBookings}</div>
              <div className="text-muted">Upcoming Bookings</div>
            </CardContent>
          </Card>
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">{stats.completedBookings}</div>
              <div className="text-muted">Completed</div>
            </CardContent>
          </Card>
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-amber">BDT {stats.totalSpent}</div>
              <div className="text-muted">Total Spent</div>
            </CardContent>
          </Card>
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-coral">{stats.pendingBookings}</div>
              <div className="text-muted">Pending Payment</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card variant="default" padding="lg">
            <CardHeader className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
              <div>
                <CardTitle>Recent Bookings</CardTitle>
                <CardDescription>Your latest booking activity</CardDescription>
              </div>
              <Link href="/dashboard/player/bookings">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentBookings.length === 0 ? (
                <EmptyState
                  icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                  title="No bookings yet"
                  description="Your booking history will appear here"
                  action={{ label: "Browse Turfs", onClick: () => router.push("/turfs") }}
                />
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-surface rounded-xl">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.turf?.name}</p>
                        <p className="text-sm text-muted">{formatDate(booking.date)} | {timeSlotFormat(booking.startHour)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised text-muted"}`}>
                        {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card variant="default" padding="lg">
            <CardHeader>
              <CardTitle>Quick Actions</CardTitle>
              <CardDescription>Manage your bookings and payments</CardDescription>
            </CardHeader>
            <CardContent className="space-y-3">
              <Link href="/dashboard/player/bookings">
                <Button className="w-full" variant="outline">Manage My Bookings</Button>
              </Link>
              <Link href="/dashboard/player/payments">
                <Button className="w-full" variant="outline">View Payments</Button>
              </Link>
              <Link href="/turfs">
                <Button className="w-full">Browse New Turfs</Button>
              </Link>
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}
