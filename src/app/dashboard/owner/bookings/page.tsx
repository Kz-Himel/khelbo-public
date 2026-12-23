"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

export default function OwnerBookingsPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Bookings</h1>
          <p className="text-muted mt-1">Manage booking requests for your turfs</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Pending Requests</CardTitle>
            <CardDescription>Bookings awaiting your approval</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
              title="No pending requests"
              description="New booking requests will appear here"
            />
          </CardContent>
        </Card>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>Complete booking history for your turfs</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              title="No bookings yet"
              description="Bookings for your turfs will appear here"
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}