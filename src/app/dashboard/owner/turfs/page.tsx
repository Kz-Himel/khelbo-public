"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";

export default function OwnerTurfsPage() {
  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl text-chalk">My Turfs</h1>
            <p className="text-muted mt-1">Manage your turf listings</p>
          </div>
          <Button size="lg">Add New Turf</Button>
        </div>

        <Card variant="default" padding="lg">
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
              title="No turfs yet"
              description="Create your first turf listing to start accepting bookings"
              action={{ label: "Add Turf", onClick: () => {} }}
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}