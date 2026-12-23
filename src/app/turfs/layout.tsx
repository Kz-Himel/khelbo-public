import type { ReactNode } from "react";
import { Suspense } from "react";
import { PageSpinner } from "@/components/Spinner";

export default function TurfsLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSpinner />}>
      {children}
    </Suspense>
  );
}