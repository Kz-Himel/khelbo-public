"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";

export function HomeHeroSearch() {
  const router = useRouter();
  const [location, setLocation] = useState("");
  const [sportType, setSportType] = useState("");
  const [date, setDate] = useState("");

  const onSubmit = (e: React.FormEvent) => {
    e.preventDefault();
    const params = new URLSearchParams();
    if (location.trim()) params.set("location", location.trim());
    if (sportType) params.set("sportType", sportType);
    if (date) params.set("date", date);
    const q = params.toString();
    router.push(q ? `/turfs?${q}` : "/turfs");
  };

  return (
    <form onSubmit={onSubmit} className="mx-auto mt-10 max-w-4xl rounded-2xl border border-line bg-surface/90 p-3 sm:p-4 backdrop-blur-sm">
      <div className="grid grid-cols-1 gap-3 md:grid-cols-[1.2fr_0.9fr_0.9fr_auto]">
        <Input
          label="Location"
          placeholder="Area or city"
          value={location}
          onChange={(e) => setLocation(e.target.value)}
          className="bg-night/40"
        />
        <div>
          <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="hero-sport">Sport</label>
          <select
            id="hero-sport"
            value={sportType}
            onChange={(e) => setSportType(e.target.value)}
            className="w-full min-h-11 rounded-xl bg-night/40 border border-edge px-4 py-2.5 text-chalk focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
          >
            <option value="">Any sport</option>
            <option value="FOOTBALL">Football</option>
            <option value="BADMINTON">Badminton</option>
            <option value="CRICKET">Cricket</option>
          </select>
        </div>
        <Input
          label="Date"
          type="date"
          value={date}
          onChange={(e) => setDate(e.target.value)}
          className="bg-night/40"
        />
        <div className="flex items-end">
          <Button type="submit" size="lg" className="w-full md:w-auto">
            Find turfs
          </Button>
        </div>
      </div>
    </form>
  );
}
