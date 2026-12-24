"use client";

import { useState } from "react";
import { useQueryClient } from "@tanstack/react-query";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { apiPatch } from "@/lib/api";
import { useAdminUsers, type AdminUserRow } from "@/features/dashboard/hooks";
import { useAuth } from "@/lib/auth";

const roleBadge: Record<string, string> = {
  PLAYER: "bg-teal/20 text-teal",
  OWNER: "bg-amber/20 text-amber",
  ADMIN: "bg-lime/20 text-lime",
};

export default function AdminUsersPage() {
  const { user: currentUser } = useAuth();
  const queryClient = useQueryClient();
  const [search, setSearch] = useState("");
  const [role, setRole] = useState<"" | "PLAYER" | "OWNER" | "ADMIN">("");
  const [blockedFilter, setBlockedFilter] = useState<"all" | "blocked" | "active">("all");
  const [page, setPage] = useState(1);
  const [actionId, setActionId] = useState<string | null>(null);
  const [actionError, setActionError] = useState<string | null>(null);

  const params = {
    search: search || undefined,
    role: role || undefined,
    isBlocked: blockedFilter === "all" ? undefined : blockedFilter === "blocked",
    page,
    limit: 10,
    sortBy: "createdAt",
    sortOrder: "desc" as const,
  };

  const { data, isLoading, error, refetch, isFetching } = useAdminUsers(params);

  const refresh = async () => {
    await queryClient.invalidateQueries({ queryKey: ["admin-users"] });
    await queryClient.invalidateQueries({ queryKey: ["admin-dashboard"] });
  };

  const handleRoleChange = async (row: AdminUserRow, nextRole: "PLAYER" | "OWNER" | "ADMIN") => {
    if (nextRole === row.role) return;
    setActionId(row.id);
    setActionError(null);
    try {
      await apiPatch(`/api/dashboard/admin/users/${row.id}/role`, { role: nextRole });
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update role");
    } finally {
      setActionId(null);
    }
  };

  const handleToggleBlock = async (row: AdminUserRow) => {
    const next = !row.isBlocked;
    const label = next ? "block" : "unblock";
    if (!confirm(`Are you sure you want to ${label} ${row.name}?`)) return;
    setActionId(row.id);
    setActionError(null);
    try {
      await apiPatch(`/api/dashboard/admin/users/${row.id}/block`, { isBlocked: next });
      await refresh();
    } catch (err) {
      setActionError(err instanceof Error ? err.message : "Failed to update user");
    } finally {
      setActionId(null);
    }
  };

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
            <CardDescription>Search, filter, change roles, and block or unblock accounts</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            <div className="grid grid-cols-1 md:grid-cols-4 gap-3">
              <Input
                label="Search"
                placeholder="Name or email"
                value={search}
                onChange={(e) => { setSearch(e.target.value); setPage(1); }}
              />
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-chalk" htmlFor="role-filter">Role</label>
                <select
                  id="role-filter"
                  value={role}
                  onChange={(e) => { setRole(e.target.value as typeof role); setPage(1); }}
                  className="h-11 px-4 bg-surface border border-edge rounded-xl text-chalk focus:outline-none focus:border-teal"
                >
                  <option value="">All roles</option>
                  <option value="PLAYER">Player</option>
                  <option value="OWNER">Owner</option>
                  <option value="ADMIN">Admin</option>
                </select>
              </div>
              <div className="flex flex-col gap-2">
                <label className="text-sm font-medium text-chalk" htmlFor="status-filter">Status</label>
                <select
                  id="status-filter"
                  value={blockedFilter}
                  onChange={(e) => { setBlockedFilter(e.target.value as typeof blockedFilter); setPage(1); }}
                  className="h-11 px-4 bg-surface border border-edge rounded-xl text-chalk focus:outline-none focus:border-teal"
                >
                  <option value="all">All users</option>
                  <option value="active">Active</option>
                  <option value="blocked">Blocked</option>
                </select>
              </div>
              <div className="flex items-end">
                <Button variant="secondary" className="w-full" onClick={() => refetch()} loading={isFetching}>
                  Refresh
                </Button>
              </div>
            </div>

            {actionError && (
              <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
                {actionError}
              </div>
            )}

            {isLoading ? (
              <div className="flex justify-center py-10"><Spinner /></div>
            ) : error ? (
              <ErrorState title="Failed to load users" message={error.message} onRetry={refetch} />
            ) : !data || data.data.length === 0 ? (
              <EmptyState
                icon={<svg className="h-12 w-12 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 4.354a4 4 0 110 5.292M15 21H3v-1a6 6 0 0112 0v1zm0 0h6v-1a6 6 0 00-9-5.197M13 7a4 4 0 11-8 0 4 4 0 018 0z" /></svg>}
                title="No users found"
                description="Try adjusting your filters"
              />
            ) : (
              <>
                <div className="overflow-x-auto">
                  <table className="w-full text-sm">
                    <thead>
                      <tr className="text-left text-muted border-b border-line">
                        <th className="py-3 pr-4 font-medium">User</th>
                        <th className="py-3 pr-4 font-medium">Role</th>
                        <th className="py-3 pr-4 font-medium">Status</th>
                        <th className="py-3 pr-4 font-medium">Activity</th>
                        <th className="py-3 font-medium">Actions</th>
                      </tr>
                    </thead>
                    <tbody>
                      {data.data.map((row) => {
                        const isSelf = currentUser?.id === row.id;
                        const busy = actionId === row.id;
                        return (
                          <tr key={row.id} className="border-b border-line/60 align-top">
                            <td className="py-3 pr-4">
                              <p className="font-medium text-chalk">{row.name}{isSelf ? " (you)" : ""}</p>
                              <p className="text-muted">{row.email}</p>
                              <p className="text-xs text-muted mt-1">Joined {new Date(row.createdAt).toLocaleDateString()}</p>
                            </td>
                            <td className="py-3 pr-4">
                              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${roleBadge[row.role]}`}>{row.role}</span>
                            </td>
                            <td className="py-3 pr-4">
                              <span className={`inline-block px-2 py-1 rounded-full text-xs font-medium ${row.isBlocked ? "bg-coral/20 text-coral" : "bg-lime/20 text-lime"}`}>
                                {row.isBlocked ? "Blocked" : "Active"}
                              </span>
                            </td>
                            <td className="py-3 pr-4 text-muted">
                              <div>{row._count.bookings} bookings</div>
                              <div>{row._count.ownedTurfs} turfs</div>
                            </td>
                            <td className="py-3">
                              <div className="flex flex-wrap gap-2 items-center">
                                <select
                                  aria-label={`Change role for ${row.name}`}
                                  value={row.role}
                                  disabled={busy || isSelf}
                                  onChange={(e) => handleRoleChange(row, e.target.value as AdminUserRow["role"])}
                                  className="h-9 px-2 bg-surface border border-edge rounded-lg text-chalk text-xs disabled:opacity-50"
                                >
                                  <option value="PLAYER">Player</option>
                                  <option value="OWNER">Owner</option>
                                  <option value="ADMIN">Admin</option>
                                </select>
                                <Button
                                  size="sm"
                                  variant="ghost"
                                  className={row.isBlocked ? "text-lime hover:bg-lime/10" : "text-coral hover:bg-coral/10"}
                                  disabled={busy || isSelf || row.role === "ADMIN"}
                                  loading={busy}
                                  onClick={() => handleToggleBlock(row)}
                                >
                                  {row.isBlocked ? "Unblock" : "Block"}
                                </Button>
                              </div>
                              {isSelf && <p className="text-xs text-muted mt-2">You cannot change your own account here.</p>}
                            </td>
                          </tr>
                        );
                      })}
                    </tbody>
                  </table>
                </div>

                <div className="flex items-center justify-between gap-4 pt-2">
                  <p className="text-sm text-muted">
                    Page {data.meta.page} of {data.meta.totalPages} ({data.meta.total} users)
                  </p>
                  <div className="flex gap-2">
                    <Button size="sm" variant="outline" disabled={page <= 1} onClick={() => setPage((p) => p - 1)}>Previous</Button>
                    <Button size="sm" variant="outline" disabled={page >= data.meta.totalPages} onClick={() => setPage((p) => p + 1)}>Next</Button>
                  </div>
                </div>
              </>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
