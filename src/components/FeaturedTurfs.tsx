"use client";

import Link from "next/link";
import Image from "next/image";
import { useQuery } from "@tanstack/react-query";
import { useRouter } from "next/navigation";
import { apiGet } from "@/lib/api";
import { Card, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import type { PaginatedResponse, Turf } from "@/types/api";

export function FeaturedTurfs() {
  const router = useRouter();
  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<Turf>>({
    queryKey: ["featured-turfs"],
    queryFn: () => apiGet<PaginatedResponse<Turf>>("/api/turfs?limit=3&sortBy=createdAt&sortOrder=desc"),
  });

  if (isLoading) {
    return (
      <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading featured turfs">
        {[...Array(3)].map((_, i) => (
          <Card key={i} variant="default" padding="none" className="overflow-hidden animate-pulse">
            <div className="aspect-[4/3] bg-raised" />
            <div className="p-5 space-y-3">
              <div className="h-5 bg-raised rounded w-3/4" />
              <div className="h-4 bg-raised rounded w-1/2" />
              <div className="h-4 bg-raised rounded w-1/3" />
            </div>
          </Card>
        ))}
      </div>
    );
  }

  if (error) {
    return <ErrorState title="Could not load featured turfs" message={error.message} onRetry={() => refetch()} />;
  }

  const turfs = data?.data ?? [];
  if (turfs.length === 0) {
    return (
      <EmptyState
        icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M5 7v10m14-10v10M3 17h18M9 7v10m6-10v10" /></svg>}
        title="No turfs listed yet"
        description="New turfs will appear here as owners add them."
        action={{ label: "Browse all turfs", onClick: () => router.push("/turfs") }}
      />
    );
  }

  return (
    <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
      {turfs.map((turf) => (
        <Link key={turf.id} href={`/turfs/${turf.id}`} className="group block rounded-2xl focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
          <Card variant="raised" padding="none" className="overflow-hidden h-full transition-transform duration-200 group-hover:-translate-y-1 group-hover:border-lime/40">
            <div className="relative aspect-[4/3] bg-surface">
              {turf.imageUrls.length > 0 ? (
                <Image src={turf.imageUrls[0]} alt={`${turf.name} turf`} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted bg-[linear-gradient(180deg,#1A3F36_0%,#12302A_100%)]">
                  <svg className="h-14 w-14" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" /></svg>
                </div>
              )}
              <span className="absolute top-3 left-3 px-3 py-1 bg-night/85 border border-line rounded-full text-xs font-medium text-chalk">
                {turf.sportType === "FOOTBALL" ? "Football" : turf.sportType === "BADMINTON" ? "Badminton" : "Cricket"}
              </span>
            </div>
            <CardContent className="p-5 flex flex-col gap-3">
              <div>
                <h3 className="font-heading font-semibold text-lg text-chalk line-clamp-1">{turf.name}</h3>
                <p className="text-muted text-sm mt-1 line-clamp-1">{turf.location}</p>
              </div>
              <div className="mt-auto pt-3 border-t border-line flex items-end justify-between gap-4">
                <p className="font-heading font-bold text-xl text-lime">BDT {turf.pricePerHour}<span className="text-sm font-medium text-muted">/hr</span></p>
                <span className="text-sm text-teal">View slots</span>
              </div>
            </CardContent>
          </Card>
        </Link>
      ))}
    </div>
  );
}
