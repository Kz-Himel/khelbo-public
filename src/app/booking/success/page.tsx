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
        setError("No booking ID provided");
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
        } else {
          setError("Failed to verify booking. Please check your dashboard.");
        }
      } finally {
        setLoading(false);
      }
    };

    checkBooking();
  }, [bookingId]);

  if (loading) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-night">
        <Card variant="raised" padding="lg" className="w-full max-w-md text-center">
          <CardContent className="flex flex-col items-center gap-4">
            <Spinner size="lg" />
            <p className="text-muted">Verifying your booking...</p>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (error) {
    return (
      <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-night">
        <Card variant="default" padding="lg" className="w-full max-w-md text-center border-coral/30">
          <CardHeader>
            <div className="text-coral mb-4">
              <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
                <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
              </svg>
            </div>
            <CardTitle>Unable to Verify</CardTitle>
            <CardDescription>{error}</CardDescription>
          </CardHeader>
          <CardContent className="flex flex-col gap-3">
            <Link href="/dashboard/player/bookings">
              <Button className="w-full" size="lg">View My Bookings</Button>
            </Link>
            <Link href="/turfs">
              <Button variant="outline" className="w-full" size="lg">Browse Turfs</Button>
            </Link>
          </CardContent>
        </Card>
      </div>
    );
  }

  if (!booking) {
    return null;
  }

  const formatDate = (dateStr: string) => {
    return new Date(dateStr).toLocaleDateString("en-US", { weekday: "long", month: "short", day: "numeric", year: "numeric" });
  };

  const timeSlotFormat = (hour: number) => {
    const period = hour >= 12 ? "PM" : "AM";
    const displayHour = hour === 0 ? 12 : hour > 12 ? hour - 12 : hour;
    return `${displayHour}:00 ${period}`;
  };

  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-night">
      <Card variant="raised" padding="lg" className="w-full max-w-md text-center">
        <CardHeader>
          <div className="text-lime mb-4">
            <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={2} d="M5 13l4 4L19 7" />
            </svg>
          </div>
          <CardTitle className="text-2xl">Booking Confirmed!</CardTitle>
          <CardDescription>Your slot is secured. Complete payment to confirm.</CardDescription>
        </CardHeader>
        <CardContent className="space-y-4 text-left">
          <div className="bg-surface rounded-xl p-4">
            <p className="text-muted text-sm mb-2">Booking Details</p>
            <div className="space-y-2">
              <div className="flex justify-between">
                <span className="text-muted">Turf</span>
                <span className="font-medium text-chalk">{booking.turf?.name}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Sport</span>
                <span className="font-medium text-chalk">{booking.turf?.sportType}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Date</span>
                <span className="font-medium text-chalk">{formatDate(booking.date)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Time</span>
                <span className="font-medium text-chalk">{timeSlotFormat(booking.startHour)}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Amount</span>
                <span className="font-heading font-bold text-xl text-lime">৳{booking.amount}</span>
              </div>
              <div className="flex justify-between">
                <span className="text-muted">Status</span>
                <span className="px-2 py-1 bg-amber/20 text-amber rounded-full text-sm font-medium">{booking.status}</span>
              </div>
            </div>
          </div>
          <div className="flex flex-col gap-2">
            {booking.status === "PENDING" && (
              <Link href={`/dashboard/player/bookings`}>
                <Button className="w-full" size="lg">Complete Payment</Button>
              </Link>
            )}
            <Link href="/dashboard/player/bookings">
              <Button variant="outline" className="w-full" size="lg">View Booking</Button>
            </Link>
            <Link href="/turfs">
              <Button variant="ghost" className="w-full" size="lg">Book Another Turf</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}