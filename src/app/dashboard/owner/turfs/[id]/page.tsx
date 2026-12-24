"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import { apiGet, apiPatch, apiDelete } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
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
      try {
        const data = await apiGet<Turf>(`/api/turfs/${turfId}`);
        if (data.ownerId !== user?.id) {
          router.push("/dashboard/owner/turfs");
          return;
        }
        setTurf(data);
        setFormData({
          name: data.name,
          location: data.location,
          sportType: data.sportType,
          pricePerHour: data.pricePerHour.toString(),
          openHour: data.openHour.toString(),
          closeHour: data.closeHour.toString(),
          imageUrls: data.imageUrls.join(", "),
          description: data.description || "",
          isActive: data.isActive,
        });
      } catch (err) {
        setError("Failed to load turf");
      } finally {
        setLoading(false);
      }
    };
    fetchTurf();
  }, [turfId, user?.id]);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setSaving(true);
    try {
      const data = {
        name: formData.name,
        location: formData.location,
        sportType: formData.sportType as "FOOTBALL" | "BADMINTON" | "CRICKET",
        pricePerHour: Number(formData.pricePerHour),
        openHour: Number(formData.openHour),
        closeHour: Number(formData.closeHour),
        imageUrls: formData.imageUrls ? formData.imageUrls.split(",").map(u => u.trim()) : [],
        description: formData.description || undefined,
        isActive: formData.isActive,
      };
      await apiPatch(`/api/turfs/${turfId}`, data);
      router.push("/dashboard/owner/turfs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to update turf");
    } finally {
      setSaving(false);
    }
  };

  const handleDelete = async () => {
    if (!confirm("Are you sure you want to delete this turf? This action cannot be undone.")) return;
    setSaving(true);
    try {
      await apiDelete(`/api/turfs/${turfId}`);
      router.push("/dashboard/owner/turfs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to delete turf");
    } finally {
      setSaving(false);
    }
  };

  if (loading) {
    return (
      <div className="space-y-6 max-w-2xl">
        <Card variant="default" padding="lg" className="animate-pulse">
          <div className="h-6 bg-raised rounded w-3/4 mb-2" />
          <div className="h-4 bg-raised rounded w-1/2 mb-4" />
          <div className="h-4 bg-raised rounded w-1/4" />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="space-y-6 max-w-2xl">
        <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm">
          {error}
        </div>
        <Button variant="outline" onClick={() => router.back()}>
          Go Back
        </Button>
      </div>
    );
  }

  if (!turf) return null;

  return (
    <div className="space-y-6 max-w-2xl">
      <div className="flex items-center justify-between">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Edit Turf</h1>
          <p className="text-muted mt-1">Update your turf listing</p>
        </div>
        <Button variant="ghost" onClick={handleDelete} className="text-coral hover:bg-coral/10">
          Delete Turf
        </Button>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Turf Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              required
            />
            <Input
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              required
            />
          </div>

          <div>
            <label className="block text-sm font-medium text-chalk mb-1.5">Sport Type</label>
            <select
              value={formData.sportType}
              onChange={(e) => setFormData({ ...formData, sportType: e.target.value })}
              className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
              required
            >
              {sportOptions.map((sport) => (
                <option key={sport.value} value={sport.value}>{sport.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              label="Price per Hour (BDT )"
              type="number"
              value={formData.pricePerHour}
              onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
              required
              min="1"
            />
            <Input
              label="Open Hour (0-23)"
              type="number"
              value={formData.openHour}
              onChange={(e) => setFormData({ ...formData, openHour: e.target.value })}
              required
              min="0"
              max="23"
            />
            <Input
              label="Close Hour (0-23)"
              type="number"
              value={formData.closeHour}
              onChange={(e) => setFormData({ ...formData, closeHour: e.target.value })}
              required
              min="0"
              max="23"
            />
          </div>

          <Input
            label="Image URLs (comma separated)"
            value={formData.imageUrls}
            onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })}
            placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
            helperText="Enter image URLs separated by commas"
          />

          <div>
            <label className="block text-sm font-medium text-chalk mb-1.5">Description</label>
            <textarea
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
            />
          </div>

          <div className="flex items-center gap-3">
            <input
              type="checkbox"
              id="isActive"
              checked={formData.isActive}
              onChange={(e) => setFormData({ ...formData, isActive: e.target.checked })}
              className="h-5 w-5 rounded border-edge text-lime focus:ring-lime"
            />
            <label htmlFor="isActive" className="text-chalk font-medium">Active</label>
          </div>

          <CardFooter>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" loading={saving}>
              Save Changes
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
