"use client";

import Link from "next/link";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { useState } from "react";
import { useRouter, useSearchParams } from "next/navigation";
import { apiPost, ApiError } from "@/lib/api";
import { useAuth } from "@/lib/auth";

export const dynamic = "force-dynamic";

export default function LoginPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [formData, setFormData] = useState({ email: "", password: "" });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string[]> = {};
    if (!formData.email) newErrors.email = ["Email is required"];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = ["Invalid email format"];
    if (!formData.password) newErrors.password = ["Password is required"];
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      await apiPost("/api/auth/login", formData);
      await refresh();
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) setErrors(err.errors);
      } else {
        setServerError("Login failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 sm:py-12 bg-night">
      <Card variant="raised" padding="lg" className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl sm:text-[2rem]">Welcome back</CardTitle>
          <CardDescription>Sign in to your Khelbo account</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {serverError && (
            <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Email"
              type="email"
              value={formData.email}
              onChange={(e) => setFormData({ ...formData, email: e.target.value })}
              error={errors.email?.[0]}
              autoComplete="email"
              placeholder="you@example.com"
            />
            <Input
              label="Password"
              type="password"
              value={formData.password}
              onChange={(e) => setFormData({ ...formData, password: e.target.value })}
              error={errors.password?.[0]}
              autoComplete="current-password"
              placeholder="Enter your password"
            />
            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Sign in
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            Don&apos;t have an account?{" "}
            <Link href={`/register?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-teal hover:text-lime underline-offset-4 hover:underline font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">
              Sign up
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
