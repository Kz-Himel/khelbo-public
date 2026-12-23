"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";

export default function AdminUsersPage() {
  return (
    <ProtectedRoute allowedRoles={["ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">User Management</h1>
          <p className="text-muted mt-1">View and manage all platform users</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>All Users</CardTitle>
            <CardDescription>Search, paginate, change roles, block/unblock users</CardDescription>
          </CardHeader>
          <CardContent>
            <EmptyState
              icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
              title="No users found"
              description="User list will appear here"
            />
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}