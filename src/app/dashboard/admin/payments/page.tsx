"use client";

import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useAdminPayments } from "@/features/dashboard/hooks";

const statusColors: Record<string, string> = {
  PENDING: "bg-amber/20 text-amber",
  SUCCEEDED: "bg-lime/20 text-lime",
  FAILED: "bg-coral/20 text-coral",
  REFUNDED: "bg-chalk/20 text-chalk",
};

const formatDate = (dateStr: string) =>
  new Date(dateStr).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });

export default function AdminPaymentsPage() {
  const [status, setStatus] = useState<"" | "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED">("");
  const [userId, setUserId] = useState("");
  const [page, setPage] = useState(1);

  const { data, isLoading, error, refetch, isFetching } = useAdminPayments({
    status: status || undefined,
    userId: userId.trim() || undefined,
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc",
  });

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">All Payments</h1>
          <p className="text-muted mt-1">View platform payment records</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Payment Records</CardTitle>
            <CardDescription>Stripe payment records with status and user filters</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-chalk" htmlFor="payment-status">Status</label>
                <select
                  id="payment-status"
                  value={status}
                  onChange={(e) => { setStatus(e.target.value as typeof status); setPage(1); }}
                  className="h-11 px-4 bg-surface border border-edge rounded-xl text-chalk focus:outline-none focus:border-teal"
                >
                  <option value="">All statuses</option>
                  <option value="PENDING">Pending</option>
                  <option value="SUCCEEDED">Succeeded</option>
                  <option value="FAILED">Failed</option>
                  <option value="REFUNDED">Refunded</option>
                </select>
              </div>
              <Input
                label="User ID"
                placeholder="Filter by user ID"
                value={userId}
                onChange={(e) => { setUserId(e.target.value); setPage(1); }}
              />
              <div className="flex items-end">
                <Button
                  variant="secondary"
                  className="w-full"
                  onClick={() => { setStatus(""); setUserId(""); setPage(1); }}
                >
                  Clear Filters
                </Button>
              </div>
              <div className="flex items-end">
                <Button variant="secondary" className="w-full" onClick={() => refetch()} loading={isFetching}>
                  Refresh
                </Button>
              </div>
            </div>

            {isLoading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : error ? (
              <ErrorState title="Failed to load payments" message={error.message} onRetry={refetch} />
            ) : !data || data.data.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
                title="No payments found"
                description="Payments will appear here after checkout activity"
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted border-b border-line">
                        <th className="py-3 pr-4 font-medium">Payment</th>
                        <th className="py-3 pr-4 font-medium">User</th>
                        <th className="py-3 pr-4 font-medium">Booking</th>
                        <th className="py-3 pr-4 font-medium">Amount</th>
                        <th className="py-3 font-medium">Status</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.data.map((payment) => (
                        <tr key={payment.id} className="border-b border-line/60 align-top">
                          <td className="py-3 pr-4">
                            <p className="font-medium text-chalk break-all">{payment.id}</p>
                            <p className="text-xs text-muted mt-1">{formatDate(payment.createdAt)}</p>
                            <p className="text-xs text-muted break-all mt-1">Session: {payment.stripeSessionId}</p>
                          </td>
                          <td className="py-3 pr-4">
                            <p className="text-chalk">{payment.user?.name ?? "Unknown"}</p>
                            <p className="text-muted">{payment.user?.email ?? payment.userId}</p>
                          </td>
                          <td className="py-3 pr-4 text-muted">
                            {payment.booking ? (
                              <>
                                <p className="text-chalk">{payment.booking.turf?.name ?? "Turf booking"}</p>
                                <p>{new Date(payment.booking.date).toLocaleDateString()} at {payment.booking.startHour}:00</p>
                              </>
                            ) : (
                              <span>No booking</span>
                            )}
                          </td>
                          <td className="py-3 pr-4 font-medium text-chalk">BDT {payment.amount}</td>
                          <td className="py-3">
                            <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${statusColors[payment.status] || "bg-raised text-muted"}`}>
                              {payment.status}
                            </span>
                          </td>
                        </tr>
                      ))}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <p className="text-sm text-muted">
                    Page {data.meta.page} of {data.meta.totalPages} ({data.meta.total} payments)
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                    <Button size="sm" variant="outline" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
