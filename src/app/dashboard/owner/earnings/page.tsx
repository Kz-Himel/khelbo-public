"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

export default function OwnerEarningsPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Earnings</h1>
          <p className="text-muted mt-1">Track your revenue and payouts</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">৳0</div>
              <div className="text-muted">This Month</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">৳0</div>
              <div className="text-muted">Last Month</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-chalk">৳0</div>
              <div className="text-muted">Total Earnings</div>
            </CardContent>
          </Card>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Earnings Overview</CardTitle>
            <CardDescription>Revenue chart will be displayed here</CardDescription>
          </CardHeader>
          <CardContent className="h-64 flex items-center justify-center">
            <EmptyState
              icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
              title="No earnings data"
              description="Earnings chart will appear once you have bookings"
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}