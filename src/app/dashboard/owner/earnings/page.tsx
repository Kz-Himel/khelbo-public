"use client";

import { ProtectedRoute } from "@/components/ProtectedRoute";
import { Card, CardHeader, CardTitle, CardDescription, CardContent } from "@/components/Card";
import { EmptyState } from "@/components/EmptyState";
import { Spinner } from "@/components/Spinner";
import { ErrorState } from "@/components/ErrorState";
import { useOwnerDashboard, useOwnerEarningsChart } from "@/features/dashboard/hooks";

function formatMonthLabel(key: string) {
  return new Date(`${key}-01T00:00:00Z`).toLocaleDateString("en-US", { month: "short", year: "2-digit", timeZone: "UTC" });
}

export default function OwnerEarningsPage() {
  const { data: stats, isLoading: statsLoading, error: statsError, refetch: refetchStats } = useOwnerDashboard();
  const { data: chart, isLoading: chartLoading, error: chartError, refetch: refetchChart } = useOwnerEarningsChart();

  const isLoading = statsLoading || chartLoading;
  const error = statsError || chartError;

  if (isLoading) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <div className="flex min-h-[60vh] items-center justify-center"><Spinner size="lg" /></div>
      </ProtectedRoute>
    );
  }

  if (error) {
    return (
      <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
        <ErrorState
          title="Failed to Load Earnings"
          message={error.message}
          onRetry={() => { void refetchStats(); void refetchChart(); }}
        />
      </ProtectedRoute>
    );
  }

  if (!stats || !chart) return null;

  const lastMonthValue = chart.data.length >= 2 ? chart.data[chart.data.length - 2] : 0;
  const thisMonthValue = chart.data.length >= 1 ? chart.data[chart.data.length - 1] : 0;
  const hasData = chart.data.some((v) => v > 0);
  const maxValue = Math.max(...chart.data, 1);

  return (
    <ProtectedRoute allowedRoles={["OWNER", "ADMIN"]}>
      <div className="space-y-6">
        <div>
          <h1 className="font-heading font-bold text-3xl text-chalk">Earnings</h1>
          <p className="text-muted mt-1">Track your revenue from successful payments</p>
        </div>

        <div className="grid grid-cols-1 md:grid-cols-3 gap-6">
          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-lime">BDT {thisMonthValue}</div>
              <div className="text-muted">This Month</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-teal">BDT {lastMonthValue}</div>
              <div className="text-muted">Last Month</div>
            </CardContent>
          </Card>

          <Card variant="raised" padding="lg">
            <CardContent className="flex flex-col items-center text-center gap-2">
              <div className="font-heading font-bold text-4xl text-chalk">BDT {stats.totalEarnings}</div>
              <div className="text-muted">Total Earnings</div>
            </CardContent>
          </Card>
        </div>

        <Card variant="default" padding="lg">
          <CardHeader>
            <CardTitle>Earnings Overview</CardTitle>
            <CardDescription>Successful payments over the last 12 months</CardDescription>
          </CardHeader>
          <CardContent>
            {!hasData ? (
              <div className="h-64 flex items-center justify-center">
                <EmptyState
                  icon={<svg className="h-12 w-12 text-muted" fill="none" viewBox="0 0 24 24" stroke="currentColor"><path strokeLinecap="round" strokeLinejoin="round" strokeWidth={1.5} d="M9 19v-6a2 2 0 00-2-2H5a2 2 0 00-2 2v6a2 2 0 002 2h2a2 2 0 002-2zm0 0V9a2 2 0 012-2h2a2 2 0 012 2v10m-6 0a2 2 0 002 2h2a2 2 0 002-2m0 0V5a2 2 0 012-2h2a2 2 0 012 2v14a2 2 0 01-2 2h-2a2 2 0 01-2-2z" /></svg>}
                  title="No earnings data"
                  description="Earnings will appear after successful booking payments"
                />
              </div>
            ) : (
              <div className="space-y-4">
                <div className="h-64 flex items-end gap-2">
                  {chart.data.map((value, index) => {
                    const height = (value / maxValue) * 100;
                    return (
                      <div key={chart.labels[index]} className="flex-1 min-w-0 flex flex-col items-center gap-2 h-full justify-end">
                        <div className="text-[10px] text-muted hidden md:block">BDT {value}</div>
                        <div className="w-full flex items-end justify-center h-full">
                          <div
                            className="w-full max-w-10 bg-gradient-to-t from-lime to-teal rounded-t-lg min-h-[4px]"
                            style={{ height: `${Math.max(height, 2)}%` }}
                            title={`${formatMonthLabel(chart.labels[index])}: BDT ${value}`}
                          />
                        </div>
                        <div className="text-[10px] text-muted truncate w-full text-center">
                          {formatMonthLabel(chart.labels[index])}
                        </div>
                      </div>
                    );
                  })}
                </div>
                <p className="text-xs text-muted">Amounts are based on succeeded payments for your turfs.</p>
              </div>
            )}
          </CardContent>
        </Card>
      </div>
    </ProtectedRoute>
  );
}
