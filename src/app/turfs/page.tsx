"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { useQuery } from "@tanstack/react-query";
import Link from "next/link";
import Image from "next/image";
import { apiGet } from "@/lib/api";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import type { Turf, PaginatedResponse } from "@/types/api";

const sportOptions = [
  { value: "FOOTBALL", label: "Football" },
  { value: "BADMINTON", label: "Badminton" },
  { value: "CRICKET", label: "Cricket" },
];

export default function TurfsPage() {
  const searchParams = typeof window !== "undefined" ? new URLSearchParams(window.location.search) : new URLSearchParams();
  const router = useRouter();

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    sportType: searchParams.get("sportType") || searchParams.get("sport") || "",
    location: searchParams.get("location") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortOrder: searchParams.get("sortOrder") || "desc",
  });

  const page = searchParams.get("page") ? parseInt(searchParams.get("page")!, 10) : 1;
  const limit = 12;

  const queryString = (() => {
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.sportType) params.set("sportType", filters.sportType);
    if (filters.location) params.set("location", filters.location);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    params.set("sortBy", filters.sortBy);
    params.set("sortOrder", filters.sortOrder);
    params.set("page", String(page));
    params.set("limit", String(limit));
    return params.toString();
  })();

  const { data, isLoading, error, refetch } = useQuery<PaginatedResponse<Turf>>({
    queryKey: ["turfs", queryString],
    queryFn: () => apiGet<PaginatedResponse<Turf>>(`/api/turfs?${queryString}`),
  });

  const handleFilterChange = (key: keyof typeof filters, value: string) => {
    setFilters((prev) => ({ ...prev, [key]: value }));
  };

  const applyFilters = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.sportType) params.set("sportType", filters.sportType);
    if (filters.location) params.set("location", filters.location);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    params.set("sortBy", filters.sortBy);
    params.set("sortOrder", filters.sortOrder);
    params.set("page", "1");
    router.push(`/turfs?${params.toString()}`);
  };

  const clearFilters = () => {
    setFilters({ search: "", sportType: "", location: "", minPrice: "", maxPrice: "", sortBy: "createdAt", sortOrder: "desc" });
    router.push("/turfs");
  };

  const handlePageChange = (nextPage: number) => {
    const params = new URLSearchParams(queryString);
    params.set("page", String(nextPage));
    router.push(`/turfs?${params.toString()}`);
  };

  const turfs = data?.data ?? [];
  const pagination = data?.meta ?? { total: 0, page: 1, limit, totalPages: 0 };
  const hasActiveFilters = Boolean(filters.search || filters.sportType || filters.location || filters.minPrice || filters.maxPrice);

  return (
    <div className="max-w-7xl mx-auto px-4 sm:px-6 lg:px-8 py-8 sm:py-10 space-y-6">
      <div>
        <p className="text-teal text-sm font-medium uppercase tracking-[0.16em] mb-2">Find a match</p>
        <h1 className="font-heading font-bold text-3xl sm:text-4xl text-chalk">Browse turfs</h1>
        <p className="text-muted mt-2 max-w-2xl">Search by location, sport, and price. Pick a slot that fits your game.</p>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={applyFilters} className="grid grid-cols-1 md:grid-cols-2 xl:grid-cols-12 gap-4 items-end">
          <div className="xl:col-span-3">
            <Input label="Search" placeholder="Turf name or area" value={filters.search} onChange={(e) => handleFilterChange("search", e.target.value)} />
          </div>
          <div className="xl:col-span-2">
            <Input label="Location" placeholder="Area, city" value={filters.location} onChange={(e) => handleFilterChange("location", e.target.value)} />
          </div>
          <div className="xl:col-span-2">
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="sportType">Sport</label>
            <select id="sportType" value={filters.sportType} onChange={(e) => handleFilterChange("sportType", e.target.value)} className="w-full min-h-11 rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent">
              <option value="">All sports</option>
              {sportOptions.map((sport) => <option key={sport.value} value={sport.value}>{sport.label}</option>)}
            </select>
          </div>
          <div className="xl:col-span-2">
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="sort">Sort by</label>
            <select id="sort" value={`${filters.sortBy}:${filters.sortOrder}`} onChange={(e) => { const [sortBy, sortOrder] = e.target.value.split(":"); handleFilterChange("sortBy", sortBy); handleFilterChange("sortOrder", sortOrder); }} className="w-full min-h-11 rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent">
              <option value="createdAt:desc">Newest</option>
              <option value="pricePerHour:asc">Price: low to high</option>
              <option value="pricePerHour:desc">Price: high to low</option>
              <option value="name:asc">Name: A to Z</option>
            </select>
          </div>
          <div className="xl:col-span-3 grid grid-cols-2 gap-3">
            <Input label="Min BDT/hr" type="number" min={0} value={filters.minPrice} onChange={(e) => handleFilterChange("minPrice", e.target.value)} />
            <Input label="Max BDT/hr" type="number" min={0} value={filters.maxPrice} onChange={(e) => handleFilterChange("maxPrice", e.target.value)} />
          </div>
          <div className="xl:col-span-12 flex flex-col sm:flex-row gap-3">
            <Button type="submit" size="lg" className="sm:min-w-40">Search</Button>
            {hasActiveFilters && <Button type="button" variant="outline" size="lg" onClick={clearFilters}>Clear filters</Button>}
          </div>
        </form>
      </Card>

      {isLoading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6" aria-label="Loading turfs">
          {[...Array(6)].map((_, i) => (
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
      ) : error ? (
        <ErrorState title="Could not load turfs" message={error.message} onRetry={() => refetch()} />
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M5 7v10m14-10v10M3 17h18M9 7v10m6-10v10" /></svg>}
          title="No turfs found"
          description={hasActiveFilters ? "Try a different location, sport, or price range." : "Turfs will appear here once owners list them."}
          action={hasActiveFilters ? { label: "Clear filters", onClick: clearFilters } : undefined}
        />
      ) : (
        <>
          <p className="text-sm text-muted">{pagination.total} turf{pagination.total === 1 ? "" : "s"} found</p>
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
                      <h2 className="font-heading font-semibold text-lg text-chalk line-clamp-1">{turf.name}</h2>
                      <p className="text-muted text-sm mt-1 flex items-center gap-2">
                        <svg className="h-4 w-4 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657 13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                        <span className="line-clamp-1">{turf.location}</span>
                      </p>
                    </div>
                    <div className="mt-auto pt-3 border-t border-line flex items-end justify-between gap-4">
                      <div>
                        <p className="text-xs text-muted uppercase tracking-wide">Price</p>
                        <p className="font-heading font-bold text-xl text-lime">BDT {turf.pricePerHour}<span className="text-sm font-medium text-muted">/hr</span></p>
                      </div>
                      <p className="text-sm text-muted">{turf.openHour}:00 - {turf.closeHour}:00</p>
                    </div>
                  </CardContent>
                </Card>
              </Link>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex flex-col sm:flex-row items-center justify-center gap-3 pt-2">
              <Button variant="outline" disabled={pagination.page <= 1} onClick={() => handlePageChange(pagination.page - 1)}>Previous</Button>
              <p className="text-sm text-muted">Page {pagination.page} of {pagination.totalPages}</p>
              <Button variant="outline" disabled={pagination.page >= pagination.totalPages} onClick={() => handlePageChange(pagination.page + 1)}>Next</Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
