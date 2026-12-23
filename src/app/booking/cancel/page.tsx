"use client";

import Link from "next/link";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { Button } from "@/components/Button";

export default function BookingCancelPage() {
  return (
    <div className="min-h-screen flex items-center justify-center px-4 py-12 bg-night">
      <Card variant="default" padding="lg" className="w-full max-w-md text-center border-coral/30">
        <CardHeader>
          <div className="text-coral mb-4">
            <svg className="h-16 w-16 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
              <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M6 18L18 6M6 6l12 12" />
            </svg>
          </div>
          <CardTitle className="text-2xl">Payment Cancelled</CardTitle>
          <CardDescription>Your payment was not completed. Your booking slot has been released.</CardDescription>
        </CardHeader>
        <CardContent className="flex flex-col gap-3">
          <p className="text-muted">
            No charges were made. You can try booking again or choose a different time slot.
          </p>
          <div className="flex flex-col gap-2">
            <Link href="/turfs">
              <Button className="w-full" size="lg">Browse Turfs</Button>
            </Link>
            <Link href="/dashboard/player/bookings">
              <Button variant="outline" className="w-full" size="lg">My Bookings</Button>
            </Link>
          </div>
        </CardContent>
      </Card>
    </div>
  );
}