"use client";

import Link from "next/link";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { useOwnerDashboard, useOwnerEarningsChart } from "@/features/dashboard/hooks";

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric" });
};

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

const statusIcons: Record<string, string> = {
  PENDING: "",
  PAID: "",
  APPROVED: "",
  COMPLETED: "",
  CANCELLED: "",
};

export default function OwnerDashboardPage() {
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useOwnerDashboard();
  const { data: earningsChart, isLoading: chartLoading } = useOwnerEarningsChart();

  if (statsLoading) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <div className="flex min-h-[60vh] items-center justify-center">
          <Spinner size="lg" />
        </div>
      </ProtectedRoute>
    );
  }

  if (statsError) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <ErrorState title="Failed to Load Dashboard" message={statsError.message} onRetry={refetchStats} />
      </ProtectedRoute>
    );
  }

  if (!stats) return null;

  const recentBookings = stats.recentBookings;

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Dashboard</h1>
          <p className="text-muted mt-1">Manage your turfs and bookings</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-4 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">{stats.activeTurfs}</div>
              <div className="text-muted">Active Turfs</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-amber">{stats.pendingBookings}</div>
              <div className="text-muted">Pending Bookings</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">{stats.thisMonthBookings}</div>
              <div className="text-muted">This Month</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-chalk">BDT {stats.totalEarnings}</div>
              <div className="text-muted">Total Earnings</div>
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
              <Link href="/dashboard/owner/bookings">
                <Button variant="outline" size="sm">View All</Button>
              </Link>
            </CardHeader>
            <CardContent>
              {recentBookings.length === 0 ? (
                <EmptyState
                  icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                  title="No bookings yet"
                  description="Bookings for your turfs will appear here"
                />
              ) : (
                <div className="space-y-3">
                  {recentBookings.map((booking) => (
                    <div key={booking.id} className="flex items-center justify-between p-3 bg-surface rounded-xl">
                      <div className="flex-1 min-w-0">
                        <p className="font-medium text-chalk truncate">{booking.user?.name}</p>
                        <p className="text-sm text-muted">{booking.turf?.name} | {formatDate(booking.date)} | {timeSlotFormat(booking.startHour)}</p>
                      </div>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[booking.status] || "bg-raised"}`}>
                        {statusIcons[booking.status]} {booking.status}
                      </span>
                    </div>
                  ))}
                </div>
              )}
            </CardContent>
          </Card>

          <Card variant="default" padding="lg">
            <CardHeader>
              <CardTitle>Earnings Chart</CardTitle>
              <CardDescription>Your monthly earnings (last 12 months)</CardDescription>
            </CardHeader>
            <CardContent>
              {chartLoading ? (
                <div className="flex justify-center py-8">
                  <Spinner />
                </div>
              ) : earningsChart && earningsChart.data.some((d) => d > 0) ? (
                <EarningsChart data={earningsChart} />
              ) : (
                <EmptyState
                  icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                  title="No earnings data yet"
                  description="Your earnings chart will appear once you have completed bookings"
                />
              )}
            </CardContent>
          </Card>
        </div>
      </div>
    </ProtectedRoute>
  );
}

function EarningsChart({ data }: { data: { labels: string[]; data: number[] } }) {
  const maxValue = Math.max(...data.data, 1);
  const chartHeight = 200;

  return (
    <div className="relative h-64">
      <div className="absolute inset-0 flex flex-col justify-end">
        <div className="flex items-end gap-1 h-full">
          {data.data.map((value, index) => {
            const height = (value / maxValue) * (chartHeight - 40);
            const label = data.labels[index];
            return (
              <div key={index} className="flex flex-col items-center flex-1 group">
                <div className="relative w-full flex justify-center">
                  <div
                    className="w-full bg-gradient-to-t from-lime to-teal rounded-t-xl transition-all duration-300 group-hover:from-teal group-hover:to-lime"
                    style={{ height: `${Math.max(height, 4)}px` }}
                  />
                  <div className="absolute opacity-0 group-hover:opacity-100 bg-night text-chalk text-xs px-2 py-1 rounded -top-8 whitespace-nowrap">
                    BDT {value}
                  </div>
                </div>
                <div className="text-xs text-muted mt-1 truncate w-full text-center">
                  {label ? new Date(label + "-01").toLocaleDateString("en-US", { month: "short" }) : ""}
                </div>
              </div>
            );
          })}
        </div>
      </div>
    </div>
  );
}
