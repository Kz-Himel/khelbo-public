"use client";

import { Card, CardContent } from "./Card";
import { Button } from "./Button";

interface EmptyStateProps {
  icon?: React.ReactNode;
  title: string;
  description?: string;
  action?: {
    label: string;
    onClick: () => void;
  };
  className?: string;
}

export function EmptyState({ icon, title, description, action, className = "" }: EmptyStateProps) {
  return (
    <Card variant="default" padding="lg" className={`text-center ${className}`}>
      <CardContent className="flex flex-col items-center gap-4">
        {icon && <div className="text-muted">{icon}</div>}
        <div>
          <h3 className="text-lg font-heading font-semibold text-chalk">{title}</h3>
          {description && <p className="text-muted text-sm mt-1">{description}</p>}
        </div>
        {action && (
          <Button size="sm" onClick={action.onClick}>
            {action.label}
          </Button>
        )}
      </CardContent>
    </Card>
  );
}