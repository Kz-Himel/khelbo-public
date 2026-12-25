"use client";

import { useState, useEffect } from "react";
import Link from "next/link";
import Image from "next/image";
import { useRouter } from "next/navigation";
import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { apiGet, apiDelete } from "@/lib/api";
import type { Turf } from "@/types/api";

const timeSlotFormat = (hour: number) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
};

export default function OwnerTurfsPage() {
  const router = useRouter();
  const [turfs, setTurfs] = useState<Turf[]>([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);
  const [deletingId, setDeletingId] = useState<string | null>(null);

  useEffect(() => {
    const fetchTurfs = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiGet<Turf[]>("/api/turfs/my-turfs");
        setTurfs(Array.isArray(data) ? data : []);
      } catch {
        setError("Failed to load turfs");
      } finally {
        setLoading(false);
      }
    };
    void fetchTurfs();
  }, []);

  const handleDelete = async (id: string) => {
    if (!confirm("Are you sure you want to delete this turf? This action cannot be undone.")) return;
    setDeletingId(id);
    setError(null);
    try {
      await apiDelete(`/api/turfs/${id}`);
      setTurfs((prev) => prev.filter((t) => t.id !== id));
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete turf");
    } finally {
      setDeletingId(null);
    }
  };

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div className="flex flex-col sm:flex-row sm:items-center sm:justify-between gap-4">
          <div>
            <h1 className="font-heading font-bold text-3xl text-chalk">My Turfs</h1>
            <p className="text-muted mt-1">Manage your turf listings</p>
          </div>
          <Link href="/dashboard/owner/turfs/new">
            <Button size="lg">Add New Turf</Button>
          </Link>
        </div>

        {error && (
          <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
            {error}
          </div>
        )}

        {loading ? (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {[...Array(3)].map((_, i) => (
              <Card key={i} variant="default" padding="lg" className="animate-pulse">
                <div className="h-48 bg-raised rounded-xl mb-4" />
                <div className="h-6 bg-raised rounded w-3/4 mb-2" />
                <div className="h-4 bg-raised rounded w-1/2 mb-4" />
                <div className="h-4 bg-raised rounded w-1/4" />
              </Card>
            ))}
          </div>
        ) : turfs.length === 0 ? (
          <EmptyState
            icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M3 7h18M5 7v10m14-10v10M3 17h18M9 7v10m6-10v10" /></svg>}
            title="No turfs yet"
            description="Create your first turf listing to start accepting bookings."
            action={{ label: "Add turf", onClick: () => router.push("/dashboard/owner/turfs/new") }}
          />
        ) : (
          <div className="grid grid-cols-1 sm:grid-cols-2 lg:grid-cols-3 gap-6">
            {turfs.map((turf) => (
              <Card key={turf.id} variant="default" padding="none" className="overflow-hidden flex flex-col">
                <div className="relative aspect-video bg-surface">
                  {turf.imageUrls.length > 0 ? (
                    <Image src={turf.imageUrls[0]} alt={`${turf.name} turf`} fill className="object-cover" sizes="(max-width: 640px) 100vw, (max-width: 1024px) 50vw, 33vw" />
                  ) : (
                    <div className="w-full h-full flex items-center justify-center text-muted">
                      <svg className="h-12 w-12" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                        <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                      </svg>
                    </div>
                  )}
                  <span className="absolute top-2 right-2 px-2 py-1 bg-night/85 border border-line rounded-full text-xs font-medium text-chalk">
                    {turf.sportType === "FOOTBALL" ? "Football" : turf.sportType === "BADMINTON" ? "Badminton" : "Cricket"}
                  </span>
                  {!turf.isActive && (
                    <span className="absolute top-2 left-2 px-2 py-1 bg-coral/90 rounded-full text-xs font-medium text-night">Inactive</span>
                  )}
                </div>
                <CardContent className="p-5 flex-1 flex flex-col">
                  <h2 className="font-heading font-semibold text-lg text-chalk mb-1 line-clamp-1">{turf.name}</h2>
                  <p className="text-muted text-sm mb-3 line-clamp-1">{turf.location}</p>
                  <div className="mb-4 flex items-center justify-between gap-3">
                    <span className="font-heading font-bold text-xl text-lime">BDT {turf.pricePerHour}<span className="text-sm font-medium text-muted">/hr</span></span>
                    <span className="text-muted text-sm">{timeSlotFormat(turf.openHour)} - {timeSlotFormat(turf.closeHour)}</span>
                  </div>
                  <div className="flex gap-2 mt-auto">
                    <Link href={`/dashboard/owner/turfs/${turf.id}`} className="flex-1">
                      <Button variant="outline" className="w-full" size="sm">Edit</Button>
                    </Link>
                    <Button variant="ghost" className="flex-1 text-coral hover:bg-coral/10" size="sm" onClick={() => handleDelete(turf.id)} disabled={deletingId === turf.id}>
                      {deletingId === turf.id ? <Spinner size="sm" /> : "Delete"}
                    </Button>
                  </div>
                </CardContent>
              </Card>
            ))}
          </div>
        )}
      </div>
    </ProtectedRoute>
  );
}
