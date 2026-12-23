"use client";

import { useState } from "react";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Input } from "@/components/Input";
import { Button } from "@/components/Button";
import { useAuth } from "@/lib/auth";
import { apiPatch } from "@/lib/api";

export default function OwnerProfilePage() {
  const { user, refresh } = useAuth();
  const [formData, setFormData] = useState({ name: user?.name || "", email: user?.email || "" });
  const [loading, setLoading] = useState(false);
  const [message, setMessage] = useState<{ type: "success" | "error"; text: string } | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setMessage(null);
    setLoading(true);
    try {
      await apiPatch("/api/users/me", formData);
      await refresh();
      setMessage({ type: "success", text: "Profile updated successfully" });
    } catch (_err) {
      setMessage({ type: "error", text: "Failed to update profile" });
    } finally {
      setLoading(false);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6 max-w-md">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Profile</h1>
          <p className="text-muted mt-1">Manage your account settings</p>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Personal Information</CardTitle>
            <CardDescription>Update your name and email</CardDescription>
          </CardHeader>
          <CardContent className="space-y-4">
            {message && (
              <div className={`p-3 rounded-xl text-sm ${message.type === "success" ? "bg-lime/10 text-lime" : "bg-coral/10 text-coral"}`}>
                {message.text}
              </div>
            )}
            <form onSubmit={handleSubmit} className="space-y-4">
              <Input
                label="Name"
                type="text"
                value={formData.name}
                onChange={(e) => setFormData({ ...formData, name: e.target.value })}
                autoComplete="name"
                placeholder="John Doe"
              />
              
              <Input
                label="Email"
                type="email"
                value={formData.email}
                onChange={(e) => setFormData({ ...formData, email: e.target.value })}
                autoComplete="email"
                placeholder="you@example.com"
              />
              
              <div className="text-sm text-muted">
                <p>Role: <span className="font-medium text-chalk">{user?.role}</span></p>
                <p>Member since: <span className="font-medium text-chalk">{user?.createdAt ? new Date(user.createdAt).toLocaleDateString() : "-"}</span></p>
              </div>

              <Button type="submit" className="w-full" loading={loading}>
                Save Changes
              </Button>
            </form>
          </CardContent>
        </Card>

        <Card variant="default" padding="lg" className="border-coral/30">
          <CardHeader>
            <CardTitle className="text-coral">Danger Zone</CardTitle>
            <CardDescription>Irreversible actions</CardDescription>
          </CardHeader>
          <CardContent>
            <Button variant="ghost" className="w-full justify-start text-coral hover:bg-coral/10">
              Delete Account
            </Button>
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}