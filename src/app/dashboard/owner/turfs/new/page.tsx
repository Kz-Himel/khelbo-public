"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost, apiPatch } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent, CardFooter } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { useAuth } from "@/lib/auth";

const sportOptions = [
  { value: "FOOTBALL", label: "Football" },
  { value: "BADMINTON", label: "Badminton" },
  { value: "CRICKET", label: "Cricket" },
];

export default function NewTurfPage() {
  const router = useRouter();
  const { user } = useAuth();
  const [formData, setFormData] = useState({
    name: "",
    location: "",
    sportType: "FOOTBALL",
    pricePerHour: "",
    openHour: "8",
    closeHour: "22",
    imageUrls: "",
    description: "",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);

  const handleSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(null);
    setLoading(true);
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
      };
      await apiPost("/api/turfs", data);
      router.push("/dashboard/owner/turfs");
    } catch (err) {
      setError(err instanceof Error ? err.message : "Failed to create turf");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="space-y-6 max-w-2xl">
      <div>
        <h1 className="font-heading font-bold text-3xl text-chalk">Add New Turf</h1>
        <p className="text-muted mt-1">Create a new turf listing</p>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Turf Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Green Field Football Ground"
              required
            />
            <Input
              label="Location"
              value={formData.location}
              onChange={(e) => setFormData({ ...formData, location: e.target.value })}
              placeholder="e.g., Dhanmondi, Dhaka"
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
              placeholder="500"
              required
              min="1"
            />
            <Input
              label="Open Hour (0-23)"
              type="number"
              value={formData.openHour}
              onChange={(e) => setFormData({ ...formData, openHour: e.target.value })}
              placeholder="8"
              required
              min="0"
              max="23"
            />
            <Input
              label="Close Hour (0-23)"
              type="number"
              value={formData.closeHour}
              onChange={(e) => setFormData({ ...formData, closeHour: e.target.value })}
              placeholder="22"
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
              placeholder="Describe your turf - facilities, amenities, rules, etc."
            />
          </div>

          <CardFooter>
            <Button type="button" variant="ghost" onClick={() => router.back()}>
              Cancel
            </Button>
            <Button type="submit" loading={loading}>
              Create Turf
            </Button>
          </CardFooter>
        </form>
      </Card>
    </div>
  );
}
