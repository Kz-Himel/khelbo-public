"use client";

import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

export default function PlayerBookingsPage() {
  const router = useRouter();

  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">My Bookings</h1>
          <p className="text-muted mt-1">View and manage all your turf bookings</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>All Bookings</CardTitle>
            <CardDescription>Your complete booking history</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
              title="No bookings yet"
              description="Your booked turfs will appear here"
              action={{ label: "Browse Turfs", onClick: () => router.push("/turfs") }}
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}