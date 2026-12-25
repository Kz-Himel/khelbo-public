"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { useAuth } from "@/lib/auth";
import { useRouter } from "next/navigation";

export default function AdminSettingsPage() {
  const { user } = useAuth();
  const router = useRouter();

  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="space-y-6 max-w-2xl">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Settings</h1>
          <p className="text-muted mt-1">Platform configuration and account context</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Admin Account</CardTitle>
            <CardDescription>Current signed-in administrator</CardDescription>
          </CardHeader>
          <CardContent className="space-y-3 text-sm">
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <span className="text-muted">Name</span>
              <span className="text-chalk font-medium">{user?.name ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-4 border-b border-line pb-3">
              <span className="text-muted">Email</span>
              <span className="text-chalk font-medium">{user?.email ?? "-"}</span>
            </div>
            <div className="flex items-center justify-between gap-4">
              <span className="text-muted">Role</span>
              <span className="text-chalk font-medium">{user?.role ?? "-"}</span>
            </div>
          </CardContent>
        </Card>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Platform Settings</CardTitle>
            <CardDescription>Operational controls not yet backed by server configuration</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <p className="text-sm text-muted">
              Global platform settings (commission, maintenance mode, notifications) are not implemented in the current API.
              User management and payment records are available from the admin dashboard sections.
            </p>
            <div className="flex flex-wrap gap-2">
              <Button variant="outline" onClick={() => router.push("/dashboard/admin/users")}>
                Manage Users
              </Button>
              <Button variant="outline" onClick={() => router.push("/dashboard/admin/payments")}>
                View Payments
              </Button>
            </div>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
