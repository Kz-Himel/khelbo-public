"use client";

import { useState, useEffect } from "react";
import { useParams, useRouter } from "next/navigation";
import Link from "next/link";
import Image from "next/image";
import { apiGet, apiPost, ApiError } from "@/lib/api";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Input } from "@/components/Input";
import { EmptyState } from "@/components/EmptyState";
import { ErrorState } from "@/components/ErrorState";
import { Spinner } from "@/components/Spinner";
import { useAuth } from "@/lib/auth";
import type { Turf, Booking } from "@/types/api";

const timeSlotFormat = (hour: number) => {
  const period = hour >= 12 ? "PM" : "AM";
  const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
  return `${displayHour}:00 ${period}`;
};

function sportLabel(sportType: Turf["sportType"]) {
  if (sportType === "FOOTBALL") return "Football";
  if (sportType === "BADMINTON") return "Badminton";
  return "Cricket";
}

export default function TurfDetailPage() {
  const params = useParams();
  const router = useRouter();
  const { user, loading: authLoading } = useAuth();
  const turfId = params.id as string;

  const [turf, setTurf] = useState<Turf | null>(null);
  const [slots, setSlots] = useState<{ hour: number; available: boolean }[]>([]);
  const [selectedDate, setSelectedDate] = useState(() => new Date().toISOString().split("T")[0]);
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
    void loadTurf();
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
    void loadSlots();
    return () => { mounted = false; };
  }, [turfId, selectedDate]);

  const refreshSlots = async () => {
    try {
      const data = await apiGet<{ slots: { hour: number; available: boolean }[] }>(`/api/turfs/${turfId}/slots?date=${selectedDate}`);
      setSlots(data.slots);
    } catch {
      setSlots([]);
    }
  };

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
    if (selectedHour === null || !user) return;
    setBookingLoading(true);
    setBookingError(null);
    try {
      const booking = await apiPost<Booking>("/api/bookings", {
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
      router.push(`/booking/success?booking_id=${booking.id}`);
    } catch (err: unknown) {
      if (err instanceof ApiError) {
        if (err.status === 409) {
          setBookingError("This slot was just booked by someone else. Please select another slot.");
          await refreshSlots();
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
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <div className="flex min-h-[40vh] items-center justify-center"><Spinner size="lg" /></div>
      </div>
    );
  }

  if (error || !turf) {
    return (
      <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8">
        <ErrorState title="Turf not found" message={error || "This turf could not be loaded."} onRetry={() => router.refresh()} />
      </div>
    );
  }

  const availableSlots = slots.filter((s) => s.available);

  return (
    <div className="mx-auto max-w-7xl px-4 py-8 sm:px-6 lg:px-8 space-y-6">
      <Link href="/turfs" className="inline-flex min-h-11 items-center gap-2 text-muted hover:text-lime transition-colors rounded-md focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal">
        <svg className="h-5 w-5" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
          <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M10 19l-7-7m0 0l7-7m-7 7h18" />
        </svg>
        Back to turfs
      </Link>

      <div className="grid grid-cols-1 lg:grid-cols-3 gap-6">
        <div className="lg:col-span-2 space-y-6">
          <Card variant="default" padding="lg">
            <div className="relative aspect-video rounded-xl overflow-hidden mb-6 bg-surface">
              {turf.imageUrls.length > 0 ? (
                <Image src={turf.imageUrls[0]} alt={`${turf.name} turf`} fill className="object-cover" sizes="(max-width: 1024px) 100vw, 66vw" priority />
              ) : (
                <div className="absolute inset-0 flex items-center justify-center text-muted bg-[linear-gradient(180deg,#1A3F36_0%,#12302A_100%)]">
                  <svg className="h-16 w-16" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                    <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.2} d="M4 16l4.586-4.586a2 2 0 012.828 0L16 16m-2-2 1.586-1.586a2 2 0 012.828 0L20 14m-6-6h.01M6 20h12a2 2 0 002-2V6a2 2 0 00-2-2H6a2 2 0 00-2 2v12a2 2 0 002 2z" />
                  </svg>
                </div>
              )}
            </div>

            <div className="flex flex-col gap-4 sm:flex-row sm:items-start sm:justify-between mb-5">
              <div className="flex-1 min-w-0">
                <div className="flex flex-wrap items-center gap-2 mb-2">
                  <span className="px-3 py-1 bg-lime/15 text-lime border border-lime/20 rounded-full text-sm font-medium">{sportLabel(turf.sportType)}</span>
                  {!turf.isActive && <span className="px-3 py-1 bg-coral/15 text-coral border border-coral/20 rounded-full text-sm font-medium">Inactive</span>}
                </div>
                <h1 className="font-heading font-bold text-3xl text-chalk">{turf.name}</h1>
                <p className="text-muted mt-2 flex items-center gap-2">
                  <svg className="h-5 w-5 shrink-0" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M17.657 16.657 13.414 20.9a2 2 0 01-2.828 0l-4.243-4.243a8 8 0 1111.314 0z" /><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M15 11a3 3 0 11-6 0 3 3 0 016 0z" /></svg>
                  <span>{turf.location}</span>
                </p>
              </div>
              <div className="sm:text-right shrink-0">
                <p className="font-heading font-bold text-3xl text-lime">BDT {turf.pricePerHour}</p>
                <p className="text-muted text-sm">per hour</p>
              </div>
            </div>

            {turf.description && (
              <div className="mb-6">
                <h2 className="font-heading font-semibold text-lg text-chalk mb-2">About this turf</h2>
                <p className="text-muted whitespace-pre-line leading-7">{turf.description}</p>
              </div>
            )}

            <div className="grid grid-cols-2 md:grid-cols-4 gap-4 mb-6 p-4 bg-surface border border-line rounded-xl">
              <div>
                <p className="text-muted text-sm">Opens</p>
                <p className="font-medium text-chalk mt-1">{timeSlotFormat(turf.openHour)}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Closes</p>
                <p className="font-medium text-chalk mt-1">{timeSlotFormat(turf.closeHour)}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Total slots</p>
                <p className="font-medium text-chalk mt-1">{slots.length}</p>
              </div>
              <div>
                <p className="text-muted text-sm">Available</p>
                <p className="font-medium text-lime mt-1">{availableSlots.length}</p>
              </div>
            </div>

            <div>
              <div className="flex flex-col gap-3 sm:flex-row sm:items-end sm:justify-between mb-4">
                <div>
                  <h2 className="font-heading font-semibold text-lg text-chalk">Available slots</h2>
                  <p className="text-sm text-muted mt-1">Choose a date, then pick an open hour.</p>
                </div>
                <div className="w-full sm:w-56">
                  <Input label="Date" type="date" value={selectedDate} min={minDate} onChange={(e) => { setSelectedDate(e.target.value); setSelectedHour(null); }} />
                </div>
              </div>

              {slotsLoading ? (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3" aria-label="Loading slots">
                  {[...Array(8)].map((_, i) => <div key={i} className="h-[72px] animate-pulse rounded-xl bg-raised" />)}
                </div>
              ) : slots.length === 0 ? (
                <EmptyState title="No slots available" description="This turf has no operating hours configured for this day." />
              ) : (
                <div className="grid grid-cols-2 sm:grid-cols-3 lg:grid-cols-4 gap-3">
                  {slots.map((slot) => {
                    const selected = selectedHour === slot.hour;
                    return (
                      <button
                        key={slot.hour}
                        type="button"
                        onClick={() => handleBookSlot(slot.hour)}
                        disabled={!slot.available || authLoading || !turf.isActive}
                        aria-pressed={selected}
                        aria-label={`${timeSlotFormat(slot.hour)} ${slot.available ? "available" : "booked"}`}
                        className={`min-h-[72px] rounded-xl border px-3 py-3 text-sm transition-colors focus-visible:outline-none focus-visible:ring-2 focus-visible:ring-teal ${
                          !slot.available || !turf.isActive
                            ? "bg-raised border-line text-muted cursor-not-allowed"
                            : selected
                              ? "bg-lime/10 border-lime text-chalk"
                              : "bg-surface border-edge text-chalk hover:bg-raised hover:border-lime/60"
                        }`}
                      >
                        <div className="font-semibold">{timeSlotFormat(slot.hour)}</div>
                        <div className={`mt-1 text-xs ${slot.available ? "text-muted" : "text-coral"}`}>{slot.available ? "Available" : "Booked"}</div>
                      </button>
                    );
                  })}
                </div>
              )}
            </div>
          </Card>
        </div>

        <div className="lg:col-span-1">
          <Card variant="default" padding="lg" className="lg:sticky lg:top-24">
            <CardHeader>
              <CardTitle>Book this turf</CardTitle>
              <CardDescription>Select an available slot to continue.</CardDescription>
            </CardHeader>
            <CardContent className="space-y-4">
              <div className="rounded-xl border border-line bg-surface p-4">
                <p className="text-sm text-muted">Selected slot</p>
                <p className="font-heading font-semibold text-xl text-chalk mt-1">
                  {selectedHour !== null ? timeSlotFormat(selectedHour) : "No slot selected"}
                </p>
                <p className="text-sm text-muted mt-1">{new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" })}</p>
                <p className="text-sm text-lime mt-3 font-medium">BDT {turf.pricePerHour} per hour</p>
              </div>

              {user ? (
                <Button className="w-full" size="lg" onClick={() => selectedHour !== null && setShowBookingModal(true)} disabled={selectedHour === null || !turf.isActive}>
                  Continue to booking
                </Button>
              ) : (
                <div className="space-y-3">
                  <p className="text-sm text-muted">Log in to book this turf.</p>
                  <Button variant="outline" className="w-full" onClick={() => router.push(`/login?callbackUrl=/turfs/${turfId}`)}>
                    Log in to book
                  </Button>
                </div>
              )}

              <p className="text-xs text-muted leading-5">You&apos;ll confirm details in the next step. Payment is completed from your bookings page after the booking is created.</p>
            </CardContent>
          </Card>
        </div>
      </div>

      {showBookingModal && selectedHour !== null && (
        <div className="fixed inset-0 z-50 flex items-center justify-center p-4 bg-night/80 backdrop-blur-sm" role="dialog" aria-modal="true" aria-label="Confirm booking">
          <div className="bg-surface border border-line rounded-2xl p-6 w-full max-w-md shadow-xl">
            <h2 className="font-heading font-semibold text-xl text-chalk mb-2">Confirm booking</h2>
            <p className="text-muted mb-5">
              <span className="text-chalk font-medium">{turf.name}</span> on{" "}
              <span className="text-chalk font-medium">{new Date(`${selectedDate}T00:00:00`).toLocaleDateString("en-US", { month: "short", day: "numeric", year: "numeric" })}</span>{" "}
              at <span className="text-chalk font-medium">{timeSlotFormat(selectedHour)}</span> for{" "}
              <span className="text-lime font-semibold">BDT {turf.pricePerHour}</span>.
            </p>
            <form onSubmit={handleBookingSubmit} className="space-y-4">
              <Input
                label="Contact phone (optional)"
                type="tel"
                value={contactPhone}
                onChange={(e: React.ChangeEvent<HTMLInputElement>) => setContactPhone(e.target.value)}
                placeholder="01XXXXXXXXX"
              />
              <div>
                <label className="block text-sm font-medium text-chalk mb-1.5" htmlFor="booking-note">Note (optional)</label>
                <textarea
                  id="booking-note"
                  value={note}
                  onChange={(e: React.ChangeEvent<HTMLTextAreaElement>) => setNote(e.target.value)}
                  rows={3}
                  className="w-full rounded-xl bg-night/40 border border-edge px-4 py-2.5 text-chalk placeholder:text-muted focus:outline-none focus:ring-2 focus:ring-teal focus:border-transparent resize-none"
                  placeholder="Any special requests..."
                />
              </div>
              {bookingError && (
                <div className="p-3 rounded-xl bg-coral/10 border border-coral/30 text-coral text-sm" role="alert">
                  {bookingError}
                </div>
              )}
              <div className="flex gap-3 pt-1">
                <Button type="button" variant="ghost" className="flex-1" onClick={() => setShowBookingModal(false)} disabled={bookingLoading}>
                  Cancel
                </Button>
                <Button type="submit" className="flex-1" loading={bookingLoading}>
                  Confirm booking
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
}
