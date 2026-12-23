"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import Link from "next/link";

export default function PlayerDashboardPage() {
  return (
    <ProtectedRoute allowedRoles={["PLAYER"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Dashboard</h1>
          <p className="text-muted mt-1">Welcome back! Here&apos;s an overview of your bookings.</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">0</div>
              <div className="text-muted">Upcoming Bookings</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">0</div>
              <div className="text-muted">Completed</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-amber">৳0</div>
              <div className="text-muted">Total Spent</div>
            </CardContent>
          </Card>
        </div>

        <div className="grid grid-cols-1 lg:grid-cols-2 gap-6">
          <Card variant="default" padding="lg">
            <CardHeader>
              <CardTitle>Upcoming Bookings</CardTitle>
              <CardDescription>Your next scheduled turf slots</CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M8 7V3m8 4V3m-9 8h10M5 21h14a2 2 0 002-2V7a2 2 0 00-2-2H5a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>}
                title="No upcoming bookings"
                description="Book a turf to see it here"
                action={{ label: "Browse Turfs", onClick: () => window.location.href = "/turfs" }}
              />
            </CardContent>
          </Card>

          <Card variant="default" padding="lg">
            <CardHeader>
              <CardTitle>Recent Activity</CardTitle>
              <CardDescription>Your latest booking activity</CardDescription>
            </CardHeader>
            <CardContent>
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 5H7a2 2 0 00-2 2v12a2 2 0 002 2h10a2 2 0 002-2V7a2 2 0 00-2-2h-2M9 5a2 2 0 002 2h2a2 2 0 002-2M9 5a2 2 0 012-2h2a2 2 0 012 2" /></svg>}
                title="No recent activity"
                description="Your booking history will appear here"
              />
            </CardContent>
          </Card>
        </div>

        <div className="flex justify-center">
          <Link href="/turfs">
            <Button size="lg">Browse Turfs</Button>
          </Link>
        </div>
      </div>
    </ProtectedRoute>
  );
}