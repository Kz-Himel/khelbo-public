"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";
import { Card, CardFooter } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { Spinner } from "@/components/Spinner";
import { useAuth } from "@/lib/auth";
import type { Turf } from "@/types/api";

const sportOptions = [
  { value: "FOOTBALL", label: "Football" },
  { value: "BADMINTON", label: "Badminton" },
  { value: "CRICKET", label: "Cricket" },
];

export default function EditTurfPage() {
  const params = useParams();
  const router = useRouter();
  const { user } = useAuth();
  const turfId = params.id as string;

  const [turf, setTurf] = useState<Turf | null>(null);
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    sportType: "FOOTBALL",
    pricePerHour: "",
    openHour: "",
    closeHour: "",
    imageUrls: "",
    description: "",
    isActive: true,
  });
  const [loading, setLoading] = useState(true);
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const fetchTurf = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiGet<Turf>(`/api/turfs/${turfId}`);
        if (user?.role !== "ADMIN" && data.ownerId !== user?.id) {
          router.push("/dashboard/owner/turfs");
          return;
        }
        setTurf(data);
        setFormData({
          name: data.name,
          location: data.location,
          sportType: data.sportType,
          pricePerHour: String(data.pricePerHour),
          openHour: String(data.openHour),
          closeHour: String(data.closeHour),
          imageUrls: data.imageUrls.join(", "),
          description: data.description || "",
          isActive: data.isActive,
        });
      } catch {
        setError("Failed to load turf");
      } finally {
        setLoading(false);
      }
    };
    void fetchTurf();
  }, [turfId, user?.id, user?.role, router]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const data = {
        name: formData.name.trim(),
        location: formData.location.trim(),
        sportType: formData.sportType as "FOOTBALL" | "BADMINTON" | "CRICKET",
        pricePerHour: Number(formData.pricePerHour),
        openHour: Number(formData.openHour),
        closeHour: Number(formData.closeHour),
        imageUrls: formData.imageUrls ? formData.imageUrls.split(",").map((u) => u.trim()).filter(Boolean) : [],
        description: formData.description.trim() || undefined,
        isActive: formData.isActive,
      };
      await apiPatch(`/api/turfs/${turfId}`, data);
      router.push("/dashboard/owner/turfs");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update turf");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this turf? This action cannot be undone.")) return;
    setSaving(true);
    setError(null);
    try {
      await apiDelete(`/api/turfs/${turfId}`);
      router.push("/dashboard/owner/turfs");
      router.refresh();
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete turf");
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="flex min-h-[40vh] items-center justify-center">
        <Spinner size="lg" />
      </div>
    );
  }

  if (error && !turf) {
    return (
      <div className="space-y-4 max-w-2xl">
        <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">{error}</div>
        <Button variant="outline" onClick={() => router.back()}>Go Back</Button>
      </div>
    );
  }

  if (!turf) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Edit Turf</h1>
          <p className="text-muted mt-1">Update your turf details, hours, and availability.</p>
        </div>
        <Button variant="ghost" onClick={handleDelete} className="text-coral hover:bg-coral/10 justify-start sm:justify-center" disabled={saving}>
          Delete turf
        </Button>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">{error}</div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input label="Turf Name" value={formData.name} onChange={(e) => setFormData({ ...formData, name: e.target.value })} required />
            <Input label="Location" value={formData.location} onChange={(e) => setFormData({ ...formData, location: e.target.value })} required />
          </div>

          <div>
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="sportType">Sport Type</label>
            <select id="sportType" value={formData.sportType} onChange={(e) => setFormData({ ...formData, sportType: e.target.value })} className="w-full min-h-11 rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent" required>
              {sportOptions.map((sport) => (<option key={sport.value} value={sport.value}>{sport.label}</option>))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input label="Price per Hour (BDT)" type="number" value={formData.pricePerHour} onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })} required min={1} />
            <Input label="Open Hour (0-23)" type="number" value={formData.openHour} onChange={(e) => setFormData({ ...formData, openHour: e.target.value })} required min={0} max={23} />
            <Input label="Close Hour (0-23)" type="number" value={formData.closeHour} onChange={(e) => setFormData({ ...formData, closeHour: e.target.value })} required min={0} max={23} />
          </div>

          <Input label="Image URLs" value={formData.imageUrls} onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })} placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg" helperText="Optional. Separate multiple image URLs with commas." />

          <div>
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="description">Description</label>
            <textarea id="description" value={formData.description} onChange={(e) => setFormData({ ...formData, description: e.target.value })} rows={4} className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none" />
          </div>

          <label className="flex items-center gap-3 text-chalk font-medium">
            <input type="checkbox" checked={formData.isActive} onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })} className="h-5 w-5 rounded border-edge bg-surface text-lime focus:ring-teal" />
            Turf is active and bookable
          </label>

          <CardFooter className="px-0 pb-0">
            <Button type="button" variant="ghost" onClick={() => router.back()}>Cancel</Button>
            <Button type="submit" loading={saving}>Save Changes</Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
