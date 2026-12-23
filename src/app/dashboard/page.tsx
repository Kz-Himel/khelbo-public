"use client";

import { useEffect } from "react";
import { useRouter } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { PageSpinner } from "@/components/Spinner";

export default function DashboardRootPage() {
  const { user, loading } = useAuth();
  const router = useRouter();

  useEffect(() => {
    if (!loading && user) {
      if (user.role === "PLAYER") {
        router.push("/dashboard/player");
      } else if (user.role === "OWNER") {
        router.push("/dashboard/owner");
      } else if (user.role === "ADMIN") {
        router.push("/dashboard/admin");
      }
    }
  }, [user, loading, router]);

  if (loading) {
    return <PageSpinner />;
  }

  return null;
}