"use client";

import { useEffect } from "react";
import { useRouter, usePathname } from "next/navigation";
import { useAuth } from "@/lib/auth";
import { PageSpinner } from "@/components/Spinner";

interface ProtectedRouteProps {
  children: React.ReactNode;
  allowedRoles?: ("PLAYER" | "OWNER" | "ADMIN")[];
  fallbackPath?: string;
}

export function ProtectedRoute({ 
  children, 
  allowedRoles, 
  fallbackPath = "/login" 
}: ProtectedRouteProps) {
  const { user, loading, refresh } = useAuth();
  const router = useRouter();
  const pathname = usePathname();

  useEffect(() => {
    if (!loading) {
      if (!user) {
        const callbackUrl = encodeURIComponent(pathname);
        router.push(`${fallbackPath}?callbackUrl=${callbackUrl}`);
        return;
      }
      
      if (allowedRoles && !allowedRoles.includes(user.role)) {
        router.push("/");
        return;
      }
    }
  }, [user, loading, allowedRoles, router, pathname, fallbackPath]);

  if (loading) {
    return <PageSpinner />;
  }

  if (!user) {
    return null;
  }

  if (allowedRoles && !allowedRoles.includes(user.role)) {
    return null;
  }

  return <>{children}</>;
}