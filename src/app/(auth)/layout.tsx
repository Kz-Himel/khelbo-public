import type { ReactNode } from "react";
import { Suspense } from "react";
import { PageSpinner } from "@/components/Spinner";

export default function AuthLayout({ children }: { children: ReactNode }) {
  return (
    <div className="flex flex-col min-h-screen bg-night">
      <main className="flex-1 flex items-center justify-center px-4 py-12">
        <Suspense fallback={<PageSpinner />}>
          {children}
        </Suspense>
      </main>
    </div>
  );
}