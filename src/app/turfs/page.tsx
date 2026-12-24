"use client";

import { useState, useEffect, useCallback } from "react";
import { useSearchParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiGet } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Spinner } from "@/components/Spinner";
import { EmptyState } from "@/components/EmptyState";
import type { Turf, PaginatedResponse } from "@/types/api";

const sportOptions = [
  { value: "FOOTBALL", label: "Football", icon: "" },
  { value: "BADMINTON", label: "Badminton", icon: "" },
  { value: "CRICKET", label: "Cricket", icon: "" },
];

const sortOptions = [
  { value: "createdAt", label: "Newest" },
  { value: "pricePerHour", label: "Price: Low to High", order: "asc" },
  { value: "pricePerHour", label: "Price: High to Low", order: "desc" },
  { value: "name", label: "Name A-Z" },
];

export default function TurfsPage() {
  const searchParams = useSearchParams();
  const router = useRouter();

  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [pagination, setPagination] = useState({
    total: 0,
    page: 1,
    limit: 12,
    totalPages: 0,
  });

  const [filters, setFilters] = useState({
    search: searchParams.get("search") || "",
    sportType: searchParams.get("sportType") || "",
    location: searchParams.get("location") || "",
    minPrice: searchParams.get("minPrice") || "",
    maxPrice: searchParams.get("maxPrice") || "",
    sortBy: searchParams.get("sortBy") || "createdAt",
    sortOrder: searchParams.get("sortOrder") || "desc",
  });

  useEffect(() => {
    const page = searchParams.get("page") ? parseInt(searchParams.get("page")!) : 1;
    let mounted = true;
    const loadTurfs = async () => {
      if (!mounted) return;
      setLoading(true);
      setError(null);
      try {
        const params = new URLSearchParams();
        if (filters.search) params.set("search", filters.search);
        if (filters.sportType) params.set("sportType", filters.sportType);
        if (filters.location) params.set("location", filters.location);
        if (filters.minPrice) params.set("minPrice", filters.minPrice);
        if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
        params.set("sortBy", filters.sortBy);
        params.set("sortOrder", filters.sortOrder);
        params.set("page", page.toString());
        params.set("limit", pagination.limit.toString());

        const data = await apiGet<PaginatedResponse<Turf>>(`/api/turfs?${params.toString()}`);
        if (mounted) {
          setTurfs(data.data);
          setPagination(prev => ({ ...prev, ...data.meta, page }));
        }
      } catch {
        if (mounted) setError("Failed to load turfs. Please try again.");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadTurfs();
    return () => { mounted = false; };
  }, [filters, pagination.limit, searchParams.get("page")]);

  const handleFilterChange = (key: string, value: string) => {
    setFilters(prev => ({ ...prev, [key]: value }));
  };

  const handleSearch = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (filters.search) params.set("search", filters.search);
    if (filters.sportType) params.set("sportType", filters.sportType);
    if (filters.location) params.set("location", filters.location);
    if (filters.minPrice) params.set("minPrice", filters.minPrice);
    if (filters.maxPrice) params.set("maxPrice", filters.maxPrice);
    params.set("sortBy", filters.sortBy);
    params.set("sortOrder", filters.sortOrder);
    router.push(`/turfs?${params.toString()}`);
  };

  const handlePageChange = (page: number) => {
    const params = new URLSearchParams(searchParams.toString());
    params.set("page", page.toString());
    router.push(`/turfs?${params.toString()}`);
  };

  const hasActiveFilters = filters.search || filters.sportType || filters.location || filters.minPrice || filters.maxPrice;

  return (
    <div className="space-y-6">
      <div>
        <h1 className="font-heading font-bold text-3xl text-chalk">Browse Turfs</h1>
        <p className="text-muted mt-1">Find the perfect turf for your game</p>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={handleSearch} className="space-y-4 md:space-y-0 md:grid md:grid-cols-12 md:gap-4 md:items-end">
          <div className="md:col-span-4">
            <Input
              label="Search"
              placeholder="Search by name, location..."
              value={filters.search}
              onChange={(e) => handleFilterChange("search", e.target.value)}
            />
          </div>

          <div className="md:col-span-3">
            <label className="block text-sm font-medium text-chalk mb-1.5">Sport</label>
            <select
              value={filters.sportType}
              onChange={(e) => handleFilterChange("sportType", e.target.value)}
              className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
            >
              <option value="">All Sports</option>
              {sportOptions.map((sport) => (
                <option key={sport.value} value={sport.value}>
                  {sport.icon} {sport.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-3">
            <Input
              label="Location"
              placeholder="Area, city..."
              value={filters.location}
              onChange={(e) => handleFilterChange("location", e.target.value)}
            />
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-chalk mb-1.5">Price Range (BDT /hr)</label>
            <div className="flex gap-2">
              <Input
                type="number"
                placeholder="Min"
                value={filters.minPrice}
                onChange={(e) => handleFilterChange("minPrice", e.target.value)}
                className="w-1/2"
              />
              <Input
                type="number"
                placeholder="Max"
                value={filters.maxPrice}
                onChange={(e) => handleFilterChange("maxPrice", e.target.value)}
                className="w-1/2"
              />
            </div>
          </div>

          <div className="md:col-span-2">
            <label className="block text-sm font-medium text-chalk mb-1.5">Sort By</label>
            <select
              value={`${filters.sortBy}:${filters.sortOrder}`}
              onChange={(e) => {
                const [sortBy, sortOrder] = e.target.value.split(":");
                handleFilterChange("sortBy", sortBy);
                handleFilterChange("sortOrder", sortOrder);
              }}
              className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
            >
              {sortOptions.map((opt) => (
                <option key={`${opt.value}:${opt.order || "desc"}`} value={`${opt.value}:${opt.order || "desc"}`}>
                  {opt.label}
                </option>
              ))}
            </select>
          </div>

          <div className="md:col-span-12 flex gap-2">
            <Button type="submit" className="flex-1" size="lg">
              Search
            </Button>
            {hasActiveFilters && (
              <Button type="button" variant="outline" onClick={() => {
                setFilters({
                  search: "",
                  sportType: "",
                  location: "",
                  minPrice: "",
                  maxPrice: "",
                  sortBy: "createdAt",
                  sortOrder: "desc",
                });
                router.push("/turfs");
              }}>
                Clear Filters
              </Button>
            )}
          </div>
        </form>
      </Card>

      {loading ? (
        <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
          {[...Array(4)].map((_, i) => (
            <Card key={i} variant="default" padding="lg" className="animate-pulse">
              <div className="h-48 bg-raised rounded-xl mb-4" />
              <div className="h-6 bg-raised rounded w-3/4 mb-2" />
              <div className="h-4 bg-raised rounded w-1/2 mb-4" />
              <div className="h-4 bg-raised rounded w-1/4" />
            </Card>
          ))}
        </div>
      ) : error ? (
        <div className="text-center py-12">
          <p className="text-coral mb-4">{error}</p>
          <Button variant="outline" onClick={() => router.refresh()}>
            Try Again
          </Button>
        </div>
      ) : turfs.length === 0 ? (
        <EmptyState
          icon={<svg className="h-16 w-16 mx-auto text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M19 21V5a2 2 0 00-2-2H7a2 2 0 00-2 2v16m14 0h2m-2 0h-5m-9 0H3m2 0h5M9 7h1m-1 4h1m4-4h1m-1 4h1m-5 10v-5a1 1 0 011-1h2a1 1 0 011 1v5m-4 0h4" /></svg>}
          title="No turfs found"
          description={hasActiveFilters ? "Try adjusting your filters" : "No turfs listed yet"}
          action={hasActiveFilters ? { label: "Clear Filters", onClick: () => router.push("/turfs") } : undefined}
        />
      ) : (
        <>
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4 gap-6">
            {turfs.map((turf) => (
              <Link key={turf.id} href={`/turfs/${turf.id}`}>
                <Card variant="raised" padding="lg" className="hover:border-lime/50 transition-colors h-full flex flex-col">
                  <div className="relative aspect-video mb-4 rounded-xl overflow-hidden bg-surface">
                    {turf.imageUrls.length > 0 ? (
                      <img
                        src={turf.imageUrls[0]}
                        alt={turf.name}
                        className="w-full h-full object-cover"
                      />
                    ) : (
                      <div className="w-full h-full flex items-center justify-center text-muted">
                        <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                        </svg>
                      </div>
                    )}
                    <span className="absolute top-2 right-2 px-2 py-1 bg-night/80 backdrop-blur-sm rounded-full text-xs font-medium text-chalk">
                      {turf.sportType === "FOOTBALL" ? " Football" : turf.sportType === "BADMINTON" ? " Badminton" : " Cricket"}
                    </span>
                    {!turf.isActive && (
                      <span className="absolute top-2 left-2 px-2 py-1 bg-coral/90 rounded-full text-xs font-medium text-night">
                        Inactive
                      </span>
                    )}
                  </div>
                  <div className="flex-1 flex flex-col">
                    <h3 className="font-heading font-semibold text-lg text-chalk mb-1 line-clamp-1">{turf.name}</h3>
                    <p className="text-muted text-sm mb-3 flex items-center gap-1">
                      <svg className="h-4 w-4" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                      </svg>
                      {turf.location}
                    </p>
                    <div className="mt-auto pt-4 border-t border-line flex items-center justify-between">
                      <span className="font-heading font-bold text-xl text-lime">BDT {turf.pricePerHour}/hr</span>
                      <span className="text-muted text-sm">{turf.openHour}:00 - {turf.closeHour}:00</span>
                    </div>
                  </div>
                </Card>
              </Link>
            ))}
          </div>

          {pagination.totalPages > 1 && (
            <div className="flex items-center justify-center gap-2 mt-8">
              <Button
                variant="outline"
                disabled={pagination.page === 1}
                onClick={() => handlePageChange(pagination.page - 1)}
              >
                Previous
              </Button>
              <span className="text-muted">
                Page {pagination.page} of {pagination.totalPages} ({pagination.total} results)
              </span>
              <Button
                variant="outline"
                disabled={pagination.page === pagination.totalPages}
                onClick={() => handlePageChange(pagination.page + 1)}
              >
                Next
              </Button>
            </div>
          )}
        </>
      )}
    </div>
  );
}
