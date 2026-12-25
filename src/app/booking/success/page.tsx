"use client";

import { useEffect, useState } from "react";
import { useSearchParams } from "next/navigation";
import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";
import { Spinner } from "@/components/Spinner";
import { apiGet, ApiError } from "@/lib/api";
import type { Booking } from "@/types/api";

export default function BookingSuccessPage() {
  const searchParams = useSearchParams();
  const bookingId = searchParams.get("booking_id") || searchParams.get("session_id");

  const [booking, setBooking] = useState<Booking | null>(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState<string | null>(null);

  useEffect(() => {
    const checkBooking = async () => {
      if (!bookingId) {
        setError("No booking ID was provided. Open this page from a completed checkout or from your bookings list.");
        setLoading(false);
        return;
      }

      setLoading(true);
      try {
        const data = await apiGet<Booking>(`/api/bookings/${bookingId}`);
        setBooking(data);
      } catch (err) {
        if (err instanceof ApiError && err.status === 404) {
          setError("Booking not found. Please check your bookings in the dashboard.");
        } else if (err instanceof ApiError && (err.status === 401 || err.status === 403)) {
          setError("Please sign in to view this booking.");
        } else {
          setError("Could not verify this booking right now. Check your dashboard for the latest status.");
        }
      } finally {
        setLoading(false);
      }
    };

    void checkBooking();
  }, [bookingId]);

  const formatDate = (dateStr: string) =>
    new Date(dateStr).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });

  const timeSlotFormat = (hour: number) => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  if (loading) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-night">
        <Card variant="raised" padding="lg" className="w-full max-w-md text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <Spinner size="lg" />
            <p className="text-muted" aria-live="polite">Verifying your booking...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error || !booking) {
    return (
      <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-night">
        <Card variant="default" padding="lg" className="w-full max-w-md text-center border-coral/30">
          <CardHeader>
            <div className="mx-auto mb-4 flex h-14 w-14 items-center justify-center rounded-full bg-coral/10 text-coral">
              <svg className="h-7 w-7" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.8} d="M12 9v3m0 3h.01M10.29 3.86l-7.5 13A2 2 0 004.53 20h14.94a2 2 0 001.74-3.14l-7.5-13a2 2 0 00-3.42 0z" />
              </svg>
            </div>
            <CardTitle>Could not verify booking</CardTitle>
            <CardDescription>{error ?? "Booking details are unavailable."}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link href="/dashboard/player/bookings"><Button className="w-full" size="lg">View my bookings</Button></Link>
            <Link href="/turfs"><Button variant="outline" className="w-full" size="lg">Browse turfs</Button></Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  return (
    <div className="min-h-[calc(100vh-4rem)] flex items-center justify-center px-4 py-12 bg-night">
      <Card variant="raised" padding="lg" className="w-full max-w-md">
        <CardHeader className="text-center">
          <div className="mx-auto mb-4 flex h-16 w-16 items-center justify-center rounded-full bg-lime/15 text-lime border border-lime/20">
            <svg className="h-8 w-8" fill="none" viewBox="0 0 24 24" stroke="currentColor" aria-hidden="true">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <CardTitle className="text-2xl">Booking received</CardTitle>
          <CardDescription>
            {booking.status === "PENDING"
              ? "Your slot request was created. Complete payment from your bookings page if needed."
              : "Your booking details are below."}
          </CardDescription>
        </CardHeader>
        <CardContent className="space-y-5">
          <div className="bg-surface rounded-xl p-4 border border-line">
            <p className="text-muted text-sm mb-3">Booking details</p>
            <dl className="space-y-2 text-sm">
              <div className="flex justify-between gap-4"><dt className="text-muted">Turf</dt><dd className="font-medium text-chalk text-right">{booking.turf?.name ?? "Turf"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Sport</dt><dd className="font-medium text-chalk text-right">{booking.turf?.sportType ?? "-"}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Date</dt><dd className="font-medium text-chalk text-right">{formatDate(booking.date)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Time</dt><dd className="font-medium text-chalk text-right">{timeSlotFormat(booking.startHour)}</dd></div>
              <div className="flex justify-between gap-4"><dt className="text-muted">Amount</dt><dd className="font-heading font-bold text-lg text-lime">BDT {booking.amount}</dd></div>
              <div className="flex justify-between gap-4 items-center"><dt className="text-muted">Status</dt><dd><span className="px-2 py-1 bg-amber/20 text-amber rounded-full text-xs font-medium">{booking.status}</span></dd></div>
            </dl>
          </div>
          <div className="flex flex-col gap-2">
            <Link href="/dashboard/player/bookings"><Button className="w-full" size="lg">View my bookings</Button></Link>
            <Link href="/turfs"><Button variant="outline" className="w-full" size="lg">Book another turf</Button></Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}
