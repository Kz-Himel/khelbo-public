"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { useAuth } from "@/lib/auth";
import Link from "next/link";

export default function OwnerProfilePage() {
  const { user } = useAuth();

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6 max-w-md">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Profile</h1>
          <p className="text-muted mt-1">Your account details</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Account Information</CardTitle>
            <CardDescription>Profile editing is not available in this version</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <span className="text-muted">Name</span>
              <span className="text-chalk font-medium">{user?.name ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <span className="text-muted">Email</span>
              <span className="text-chalk font-medium">{user?.email ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <span className="text-muted">Role</span>
              <span className="text-chalk font-medium">{user?.role ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Member since</span>
              <span className="text-chalk font-medium">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}</span>
            </div>
            <p className="text-muted pt-2">
              To change account details, contact an administrator. Turf and booking management is available from the owner dashboard.
            </p>
            <Link href="/dashboard/owner/turfs" className="inline-block">
              <Button variant="outline">Manage Turfs</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
