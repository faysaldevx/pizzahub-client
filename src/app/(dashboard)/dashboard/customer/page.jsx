"use client";

import Link from "next/link";
import { Ban, CheckCircle2, ClipboardList, Clock, Heart, XCircle } from "lucide-react";
import useFetch from "@/app/lib/useFetch";
import StatCard from "@/app/components/StatCard";
import PageSkeleton from "@/app/components/PageSkeleton";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageHeader from "@/app/components/dashboard/PageHeader";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/app/components/dashboard/Charts";
import { Button } from "@/components/ui/button";

export default function CustomerOverview() {
  const { data: stats, loading, error, reload } = useFetch("/customer/stats");

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        title="My Overview"
        description="A quick look at all your PizzaHub orders."
        action={
          <Button asChild>
            <Link href="/menu">Order more pizza</Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-5">
        <StatCard title="Total Orders" value={stats.totalOrders} icon={ClipboardList} tone="red" />
        <StatCard title="Pending" value={stats.pendingOrders} icon={Clock} tone="cheese" />
        <StatCard title="Accepted" value={stats.acceptedOrders} icon={CheckCircle2} tone="basil" />
        <StatCard title="Rejected" value={stats.rejectedOrders} icon={XCircle} tone="red" />
        <StatCard title="Cancelled" value={stats.cancelledOrders} icon={Ban} tone="orange" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Orders by status" description="How your orders are going">
          <SimpleBarChart data={stats.ordersByStatus} color="var(--chart-2)" />
        </ChartCard>
        <ChartCard title="Order breakdown" description="Share of each status">
          <SimplePieChart data={stats.ordersByStatus} />
        </ChartCard>
      </div>

      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5">
        <p className="flex items-center gap-2 text-sm">
          <Heart className="size-4 text-primary" /> You have <b>{stats.favoritesCount}</b> saved favorite
          {stats.favoritesCount === 1 ? "" : "s"}.
        </p>
        <Button variant="outline" size="sm" asChild>
          <Link href="/dashboard/customer/favorites">View favorites</Link>
        </Button>
      </div>
    </div>
  );
}
