"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { apiGet } from "@/lib/api";
import { useQuery } from "@tanstack/react-query";

interface PaymentRow {
  id: string;
  bookingId: string | null;
  amount: number;
  status: "PENDING" | "SUCCEEDED" | "FAILED" | "REFUNDED";
  createdAt: string;
  booking?: {
    date: string;
    startHour: number;
    turf?: { name: string };
  } | null;
}

const formatDate = (dateStr: string) => {
  return new Date(dateStr).toLocaleDateString("en-US", { weekday: "short", month: "short", day: "numeric", year: "numeric", hour: "2-digit", minute: "2-digit" });
};

const statusColors: Record<string, string> = {
  PENDING: "bg-amber/20 text-amber",
  SUCCEEDED: "bg-lime/20 text-lime",
  FAILED: "bg-coral/20 text-coral",
  REFUNDED: "bg-chalk/20 text-chalk",
};

export default function PlayerPaymentsPage() {
  const { data: payments, isLoading, error, refetch } = useQuery<PaymentRow[]>({
    queryKey: ["payments"],
    queryFn: async () => {
      return apiGet<PaymentRow[]>("/api/payments/my-payments");
    },
    staleTime: 30000,
  });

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
        <ErrorState title="Failed to Load Payments" message={error.message} onRetry={refetch} />
      </ProtectedRoute>
    );
  }

  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Payments</h1>
          <p className="text-muted mt-1">View your payment history and receipts</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Payment History</CardTitle>
            <CardDescription>All your payments and transactions</CardDescription>
          </CardHeader>
          <CardContent>
            {!payments || payments.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
                title="No payments yet"
                description="Your payment history will appear here after you make a payment"
              />
            ) : (
              <div className="space-y-4">
                {payments.map((payment) => (
                  <div key={payment.id} className="p-4 bg-surface rounded-xl flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <p className="font-medium text-chalk">
                        {payment.booking?.turf?.name || "Booking Payment"}
                      </p>
                      <p className="text-sm text-muted">{formatDate(payment.createdAt)}</p>
                      {payment.booking && (
                        <p className="text-sm text-muted">
                          Booking: {new Date(payment.booking.date).toLocaleDateString()} at {payment.booking.startHour}:00
                        </p>
                      )}
                    </div>
                    <div className="flex flex-col items-end gap-1">
                      <span className="font-heading font-bold text-xl text-lime">BDT {payment.amount}</span>
                      <span className={`px-2 py-1 rounded-full text-sm font-medium ${statusColors[payment.status] || "bg-raised"}`}>
                        {payment.status}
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
