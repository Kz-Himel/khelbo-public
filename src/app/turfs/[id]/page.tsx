"use client";

import { useState, useEffect, useCallback } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { useAuth } from "@/lib/auth";
import type { Turf, Booking } from "@/types/api";

const timeSlotFormat = (hour: number) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
};

export default function TurfDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const turfId = params.id as string;

  const [turf, setTurf] = useState<Turf | null>(null);
  const [slots, setSlots] = useState<{ hour: number; available: boolean }[]>([]);
  const [selectedDate, setSelectedDate] = useState(() => {
    const today = new Date();
    return today.toISOString().split("T")[0];
  });
  const [selectedHour, setSelectedHour] = useState<number | null>(null);
  const [loading, setLoading] = useState(true);
  const [slotsLoading, setSlotsLoading] = useState(false);
  const [error, setError] = useState<string | null>(null);
  const [bookingError, setBookingError] = useState<string | null>(null);
  const [bookingLoading, setBookingLoading] = useState(false);
  const [showBookingModal, setShowBookingModal] = useState(false);
  const [contactPhone, setContactPhone] = useState("");
  const [note, setNote] = useState("");

  useEffect(() => {
    let mounted = true;
    const loadTurf = async () => {
      setLoading(true);
      setError(null);
      try {
        const data = await apiGet<Turf>(`/api/turfs/${turfId}`);
        if (mounted) setTurf(data);
      } catch {
        if (mounted) setError("Failed to load turf details");
      } finally {
        if (mounted) setLoading(false);
      }
    };
    loadTurf();
    return () => { mounted = false; };
  }, [turfId]);

  useEffect(() => {
    let mounted = true;
    const loadSlots = async () => {
      if (!selectedDate) return;
      setSlotsLoading(true);
      try {
        const data = await apiGet<{ slots: { hour: number; available: boolean }[] }>(`/api/turfs/${turfId}/slots?date=${selectedDate}`);
        if (mounted) setSlots(data.slots);
      } catch {
        if (mounted) setSlots([]);
      } finally {
        if (mounted) setSlotsLoading(false);
      }
    };
    loadSlots();
    return () => { mounted = false; };
  }, [turfId, selectedDate]);

  const handleBookSlot = (hour: number) => {
    if (!user) {
      router.push(`/login?callbackUrl=/turfs/${turfId}`);
      return;
    }
    setSelectedHour(hour);
    setShowBookingModal(true);
    setBookingError(null);
  };

  const handleBookingSubmit = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!selectedHour || !user) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const booking = await apiPost<{ booking: Booking }>("/api/bookings", {
        turfId,
        date: selectedDate,
        startHour: selectedHour,
        contactPhone: contactPhone || undefined,
        note: note || undefined,
      });
      setShowBookingModal(false);
      setSelectedHour(null);
      setContactPhone("");
      setNote("");
      router.push(`/booking/success?booking_id=${booking.booking.id}`);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setBookingError("This slot was just booked by someone else. Please select another slot.");
          // Reload slots by updating selectedDate to trigger the effect
          setSelectedDate(prev => prev);
        } else {
          setBookingError(err.message);
        }
      } else {
        setBookingError("Booking failed. Please try again.");
      }
    } finally {
      setBookingLoading(false);
    }
  };

  const minDate = new Date().toISOString().split("T")[0];

  if (loading) {
    return (
      <div className="space-y-6">
        <Card variant="default" padding="lg" className="animate-pulse">
          <div className="h-48 bg-raised rounded-xl mb-4" />
          <div className="h-6 bg-raised rounded w-3/4 mb-2" />
          <div className="h-4 bg-raised rounded w-1/2 mb-4" />
          <div className="h-4 bg-raised rounded w-1/4" />
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <ErrorState
        title="Turf Not Found"
        message={error}
        onRetry={() => router.refresh()}
      />
    );
  }

  if (!turf) {
    return null;
  }

  const availableSlots = slots.filter(s => s.available);
  const bookedSlots = slots.filter(s => !s.available);

  return (
    <div className="space-y-6">
      <Link href="/turfs" className="inline-flex items-center gap-2 text-muted hover:text-lime transition-colors">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to turfs
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card variant="default" padding="lg">
            <div className="relative aspect-video rounded-xl overflow-hidden mb-6">
              {turf.imageUrls.length > 0 ? (
                <img
                  src={turf.imageUrls[0]}
                  alt={turf.name}
                  className="w-full h-full object-cover"
                />
              ) : (
                <div className="w-full h-full flex items-center justify-center text-muted bg-surface">
                  <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2l1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
              {turf.imageUrls.length > 1 && (
                <div className="absolute bottom-2 right-2 flex gap-1">
                  {turf.imageUrls.slice(1, 4).map((url, i) => (
                    <img
                      key={i}
                      src={url}
                      alt=""
                      className="w-16 h-16 object-cover rounded-lg border-2 border-night cursor-pointer hover:opacity-80 transition-opacity"
                    />
                  ))}
                </div>
              )}
            </div>

            <div className="flex items-start justify-between gap-4 mb-4">
              <div className="flex-1">
                <div className="flex items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-lime/20 text-lime rounded-full text-sm font-medium">
                    {turf.sportType === "FOOTBALL" ? " Football" : turf.sportType === "BADMINTON" ? " Badminton" : " Cricket"}
                  </span>
                  {!turf.isActive && (
                    <span className="px-3 py-1 bg-coral/20 text-coral rounded-full text-sm font-medium">
                      Inactive
                    </span>
                  )}
                </div>
                <h1 className="font-heading font-bold text-2xl text-chalk">{turf.name}</h1>
                <p className="text-muted mt-1 flex items-center gap-1">
                  <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M17.657 16.657L13.414 20.9a1.998 1.998 0 01-2.827 0l-4.244-4.243a8 8 0 1111.314 0z" />
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" />
                  </svg>
                  {turf.location}
                </p>
              </div>
              <div className="text-right">
                <span className="font-heading font-bold text-3xl text-lime">BDT {turf.pricePerHour}</span>
                <span className="text-muted block text-sm">/ hour</span>
              </div>
            </div>

            {turf.description && (
              <div className="mb-6">
                <h3 className="font-heading font-semibold text-chalk mb-2">Description</h3>
                <p className="text-muted whitespace-pre-line">{turf.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-surface rounded-xl">
              <div>
                <p className="text-muted text-sm">Open Time</p>
                <p className="font-medium text-chalk">{timeSlotFormat(turf.openHour)}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Close Time</p>
                <p className="font-medium text-chalk">{timeSlotFormat(turf.closeHour)}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Total Slots</p>
                <p className="font-medium text-chalk">{slots.length}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Available Now</p>
                <p className="font-medium text-lime">{availableSlots.length}</p>
              </div>
            </div>

            <div>
              <h3 className="font-heading font-semibold text-chalk mb-4">Available Slots for {new Date(selectedDate).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric" })}</h3>
              <input
                type="date"
                value={selectedDate}
                onChange={(e) => setSelectedDate(e.target.value)}
                min={minDate}
                className="mb-4 w-full max-w-xs rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent"
              />
              {slotsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {[...Array(8)].map((_, i) => (
                    <div key={i} className="animate-pulse h-12 bg-raised rounded-xl" />
                  ))}
                </div>
              ) : slots.length === 0 ? (
                <EmptyState
                  title="No slots available"
                  description="This turf has no operating hours configured"
                />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-2">
                  {slots.map((slot) => (
                    <button
                      key={slot.hour}
                      onClick={() => handleBookSlot(slot.hour)}
                      disabled={!slot.available || authLoading}
                      className={`px-4 py-3 rounded-xl font-medium text-sm transition-colors ${
                        slot.available
                          ? "bg-surface border border-edge text-chalk hover:bg-raised hover:border-lime"
                          : "bg-raised border border-line text-muted cursor-not-allowed"
                      }`}
                    >
                      <div className="font-medium">{timeSlotFormat(slot.hour)}</div>
                      <div className="text-xs">{slot.available ? "Available" : "Booked"}</div>
                    </button>
                  ))}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card variant="default" padding="lg" className="sticky top-24">
            <CardHeader>
              <CardTitle>Book This Slot</CardTitle>
              <CardDescription>Select a time slot to continue</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              {selectedHour && (
                <div className="p-4 bg-lime/10 border border-lime/30 rounded-xl">
                  <p className="text-sm text-muted">Selected Slot</p>
                  <p className="font-heading font-semibold text-xl text-chalk">{timeSlotFormat(selectedHour)}</p>
                  <p className="text-sm text-muted">BDT {turf.pricePerHour}</p>
                </div>
              )}
              {user ? (
                <form onSubmit={handleBookingSubmit} className="space-y-4">
                  <Input
                    label="Contact Phone"
                    type="tel"
                    value={contactPhone}
                    onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContactPhone(e.target.value)}
                    placeholder="+880 XX XXX XXXX"
                    helperText="We'll contact you for confirmation"
                  />
                  <div>
                    <label className="block text-sm font-medium text-chalk mb-1.5">Note (Optional)</label>
                    <textarea
                      value={note}
                      onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
                      rows={3}
                      className="w-full rounded-xl bg-surface border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
                      placeholder="Any special requests..."
                    />
                  </div>
                  {bookingError && (
                    <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm">
                      {bookingError}
                    </div>
                  )}
                  <Button type="submit" className="w-full" size="lg" loading={bookingLoading}>
                    Book for BDT {turf.pricePerHour}
                  </Button>
                </form>
              ) : (
                <div className="text-center py-4">
                  <p className="text-muted mb-4">Please log in to book this turf</p>
                  <Button variant="outline" className="w-full" onClick={() => router.push(`/login?callbackUrl=/turfs/${turfId}`)}>
                    Log In to Book
                  </Button>
                </div>
              )}
            </CardContent>
          </Card>
        </div>
      </div>

      {showBookingModal && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night/80 backdrop-blur-sm">
          <div className="bg-surface rounded-2xl p-6 w-full max-w-md animate-in">
            <h3 className="font-heading font-semibold text-xl text-chalk mb-4">Confirm Booking</h3>
            <p className="text-muted mb-6">
              Book <strong className="text-chalk">{timeSlotFormat(selectedHour!)}</strong> on{" "}
              <strong className="text-chalk">{new Date(selectedDate).toLocaleDateString()}</strong> for{" "}
              <strong className="text-lime">BDT {turf.pricePerHour}</strong>?
            </p>
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <Input
                label="Contact Phone"
                type="tel"
                value={contactPhone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContactPhone(e.target.value)}
                placeholder="+880 XX XXX XXXX"
              />
              <div>
                <label className="block text-sm font-medium text-chalk mb-1.5">Note (Optional)</label>
                <textarea
                  value={note}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl bg-raised border border-line px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
                  placeholder="Any special requests..."
                />
              </div>
              {bookingError && (
                <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm">
                  {bookingError}
                </div>
              )}
              <div className="flex gap-2">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowBookingModal(false)}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" loading={bookingLoading}>
                  Confirm Booking
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
