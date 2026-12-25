"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { apiPost } from "@/lib/api";
import { Card, CardFooter } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";

const sportOptions = [
  { value: "FOOTBALL", label: "Football" },
  { value: "BADMINTON", label: "Badminton" },
  { value: "CRICKET", label: "Cricket" },
];

export default function NewTurfPage() {
  const router = useRouter();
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
        name: formData.name.trim(),
        location: formData.location.trim(),
        sportType: formData.sportType as "FOOTBALL" | "BADMINTON" | "CRICKET",
        pricePerHour: Number(formData.pricePerHour),
        openHour: Number(formData.openHour),
        closeHour: Number(formData.closeHour),
        imageUrls: formData.imageUrls
          ? formData.imageUrls.split(",").map((u) => u.trim()).filter(Boolean)
          : [],
        description: formData.description.trim() || undefined,
      };
      await apiPost("/api/turfs", data);
      router.push("/dashboard/owner/turfs");
      router.refresh();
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
        <p className="text-muted mt-1">Create a new turf listing for players to book.</p>
      </div>

      <Card variant="default" padding="lg">
        <form onSubmit={handleSubmit} className="space-y-6">
          {error && (
            <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
              {error}
            </div>
          )}

          <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
            <Input
              label="Turf Name"
              value={formData.name}
              onChange={(e) => setFormData({ ...formData, name: e.target.value })}
              placeholder="e.g., Green Field Arena"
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
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="sportType">Sport Type</label>
            <select
              id="sportType"
              value={formData.sportType}
              onChange={(e) => setFormData({ ...formData, sportType: e.target.value })}
              className="w-full min-h-11 rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
              required
            >
              {sportOptions.map((sport) => (
                <option key={sport.value} value={sport.value}>{sport.label}</option>
              ))}
            </select>
          </div>

          <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
            <Input
              label="Price per Hour (BDT)"
              type="number"
              value={formData.pricePerHour}
              onChange={(e) => setFormData({ ...formData, pricePerHour: e.target.value })}
              placeholder="1500"
              required
              min={1}
            />
            <Input
              label="Open Hour (0-23)"
              type="number"
              value={formData.openHour}
              onChange={(e) => setFormData({ ...formData, openHour: e.target.value })}
              placeholder="8"
              required
              min={0}
              max={23}
            />
            <Input
              label="Close Hour (0-23)"
              type="number"
              value={formData.closeHour}
              onChange={(e) => setFormData({ ...formData, closeHour: e.target.value })}
              placeholder="22"
              required
              min={0}
              max={23}
            />
          </div>

          <Input
            label="Image URLs"
            value={formData.imageUrls}
            onChange={(e) => setFormData({ ...formData, imageUrls: e.target.value })}
            placeholder="https://example.com/image1.jpg, https://example.com/image2.jpg"
            helperText="Optional. Separate multiple image URLs with commas."
          />

          <div>
            <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="description">Description</label>
            <textarea
              id="description"
              value={formData.description}
              onChange={(e) => setFormData({ ...formData, description: e.target.value })}
              rows={4}
              className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
              placeholder="Describe facilities, surface, parking, rules, and amenities."
            />
          </div>

          <CardFooter className="px-0 pb-0">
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

