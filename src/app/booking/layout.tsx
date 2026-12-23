import type { ReactNode } from "react";
import { Suspense } from "react";
import { PageSpinner } from "@/components/Spinner";

export default function BookingLayout({ children }: { children: ReactNode }) {
  return (
    <Suspense fallback={<PageSpinner />}>
      {children}
    </Suspense>
  );
}