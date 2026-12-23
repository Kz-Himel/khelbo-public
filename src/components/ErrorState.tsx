"use client";

import { Card, CardContent } from "./Card";
import { Button } from "./Button";

interface ErrorStateProps {
  title?: string;
  message: string;
  onRetry?: () => void;
  retryLabel?: string;
  className?: string;
}

export function ErrorState({ title = "Something went wrong", message, onRetry, retryLabel = "Try again", className = "" }: ErrorStateProps) {
  return (
    <Card variant="default" padding="lg" className={`text-center border-coral/30 ${className}`}>
      <CardContent className="flex flex-col items-center gap-4">
        <div className="text-coral">
          <svg className="h-12 w-12 mx-auto" fill="none" viewBox="0 0 24 24" stroke="currentColor">
            <path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M12 9v2m0 4h.01m-6.938 4h13.856c1.54 0 2.502-1.667 1.732-3L13.732 4c-.77-1.333-2.694-1.333-3.464 0L3.34 16c-.77 1.333.192 3 1.732 3z" />
          </svg>
        </div>
        <div>
          <h3 className="text-lg font-heading font-semibold text-chalk">{title}</h3>
          <p className="text-muted text-sm mt-1">{message}</p>
        </div>
        {onRetry && (
          <Button variant="outline" onClick={onRetry}>
            {retryLabel}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}