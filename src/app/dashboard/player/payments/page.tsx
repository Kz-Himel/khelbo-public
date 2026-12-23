"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

export default function PlayerPaymentsPage() {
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
            <CardDescription>All your completed payments</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 10h18M7 15h1m4 0h1m-7 4h12a3 3 0 003-3V8a3 3 0 00-3-3H6a3 3 0 00-3 3v8a3 3 0 003 3z" /></svg>}
              title="No payments yet"
              description="Your payment history will appear here"
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}