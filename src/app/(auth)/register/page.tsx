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

export default function RegisterPage() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const { refresh } = useAuth();
  const callbackUrl = searchParams.get("callbackUrl") || "/";

  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    confirmPassword: "",
    role: "PLAYER" as "PLAYER" | "OWNER",
  });
  const [errors, setErrors] = useState<Record<string, string[]>>({});
  const [serverError, setServerError] = useState("");
  const [loading, setLoading] = useState(false);

  const validate = () => {
    const newErrors: Record<string, string[]> = {};
    if (!formData.name.trim()) newErrors.name = ["Name is required"];
    else if (formData.name.length < 2) newErrors.name = ["Name must be at least 2 characters"];
    if (!formData.email) newErrors.email = ["Email is required"];
    else if (!/^[^\s@]+@[^\s@]+\.[^\s@]+$/.test(formData.email)) newErrors.email = ["Invalid email format"];
    if (!formData.password) newErrors.password = ["Password is required"];
    else if (formData.password.length < 8) newErrors.password = ["Password must be at least 8 characters"];
    if (formData.password !== formData.confirmPassword) newErrors.confirmPassword = ["Passwords do not match"];
    setErrors(newErrors);
    return Object.keys(newErrors).length === 0;
  };

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setServerError("");
    if (!validate()) return;

    setLoading(true);
    try {
      const { name, email, password, role } = formData;
      await apiPost("/api/auth/register", { name, email, password, role });
      await refresh();
      router.push(callbackUrl);
      router.refresh();
    } catch (err) {
      if (err instanceof ApiError) {
        setServerError(err.message);
        if (err.errors) setErrors(err.errors);
      } else {
        setServerError("Registration failed. Please try again.");
      }
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-10 sm:py-12 bg-night">
      <Card variant="raised" padding="lg" className="w-full max-w-md">
        <CardHeader className="text-center">
          <CardTitle className="text-2xl sm:text-[2rem]">Create an account</CardTitle>
          <CardDescription>Join Khelbo and start booking turfs</CardDescription>
        </CardHeader>

        <CardContent className="space-y-5">
          {serverError && (
            <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
              {serverError}
            </div>
          )}

          <form onSubmit={handleSubmit} className="space-y-4">
            <Input
              label="Name"
              type="text"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              error={errors.name?.[0]}
              autoComplete="name"
              placeholder="Your name"
            />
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
              autoComplete="new-password"
              placeholder="At least 8 characters"
              helperText="At least 8 characters"
            />
            <Input
              label="Confirm Password"
              type="password"
              value={formData.confirmPassword}
              onChange={(e) => setFormData({ ...formData, confirmPassword: e.target.value })}
              error={errors.confirmPassword?.[0]}
              autoComplete="new-password"
              placeholder="Repeat your password"
            />

            <fieldset className="space-y-2">
              <legend className="block text-sm font-medium text-chalk">I want to</legend>
              <div className="grid grid-cols-2 gap-3">
                {([
                  { value: "PLAYER", label: "Play", desc: "Book turfs" },
                  { value: "OWNER", label: "Host", desc: "List turfs" },
                ] as const).map((option) => {
                  const selected = formData.role === option.value;
                  return (
                    <label key={option.value} className="relative cursor-pointer">
                      <input
                        type="radio"
                        name="role"
                        value={option.value}
                        checked={selected}
                        onChange={() => setFormData({ ...formData, role: option.value })}
                        className="sr-only peer"
                      />
                      <div className={`min-h-11 rounded-xl border-2 p-4 text-center transition-colors peer-focus-visible:ring-2 peer-focus-visible:ring-teal ${selected ? "border-lime bg-lime/10" : "border-line hover:border-edge bg-surface"}`}>
                        <div className="font-medium text-chalk">{option.label}</div>
                        <div className="text-xs text-muted mt-1">{option.desc}</div>
                      </div>
                    </label>
                  );
                })}
              </div>
            </fieldset>

            <Button type="submit" className="w-full" size="lg" loading={loading}>
              Create account
            </Button>
          </form>

          <p className="text-center text-sm text-muted">
            Already have an account?{" "}
            <Link href={`/login?callbackUrl=${encodeURIComponent(callbackUrl)}`} className="text-teal hover:text-lime underline-offset-4 hover:underline font-medium focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal rounded-sm">
              Sign in
            </Link>
          </p>
        </CardContent>
      </Card>
    </div>
  );
}
