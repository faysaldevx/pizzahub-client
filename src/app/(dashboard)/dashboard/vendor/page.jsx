"use client";

import Link from "next/link";
import { format } from "date-fns";
import { CheckCircle2, ClipboardList, Clock, Crown, PlusCircle, UtensilsCrossed } from "lucide-react";
import useFetch from "@/app/lib/useFetch";
import StatCard from "@/app/components/StatCard";
import PageSkeleton from "@/app/components/PageSkeleton";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageHeader from "@/app/components/dashboard/PageHeader";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/app/components/dashboard/Charts";
import { Button } from "@/components/ui/button";

export default function VendorOverview() {
  const { data: stats, loading, error, reload } = useFetch("/vendor/stats");

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const isPremium = stats.plan === "premium";

  return (
    <div>
      <PageHeader
        title="Vendor Overview"
        description="Here’s how your pizza business is doing today."
        action={
          <Button asChild>
            <Link href="/dashboard/vendor/add-item">
              <PlusCircle /> Add Menu Item
            </Link>
          </Button>
        }
      />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Menu Items" value={stats.totalItems} icon={UtensilsCrossed} tone="red" hint={`${stats.liveItems} live on the menu`} />
        <StatCard
          title="Active Items"
          value={isPremium ? stats.activeItems : `${stats.activeItems} / ${stats.itemLimit}`}
          icon={CheckCircle2}
          tone="basil"
          hint="Pending or approved and available"
        />
        <StatCard title="Pending Orders" value={stats.pendingOrders} icon={Clock} tone="cheese" hint="Waiting for your response" />
        <StatCard title="Accepted Orders" value={stats.acceptedOrders} icon={ClipboardList} tone="orange" hint={`${stats.totalOrders} order${stats.totalOrders === 1 ? "" : "s"} in total`} />
      </div>

      {/* Plan banner */}
      <div className="mt-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-gradient-to-r from-brand-red/10 via-brand-orange/10 to-transparent p-5">
        <div className="flex items-center gap-4">
          <span className="grid size-12 place-items-center rounded-xl bg-gradient-to-br from-amber-400 to-brand-orange text-white">
            <Crown className="size-6" />
          </span>
          <div>
            <p className="font-semibold">
              Current plan: <span className="capitalize">{stats.plan}</span>
            </p>
            <p className="text-sm text-muted-foreground">
              {isPremium
                ? `Unlimited items and featured placement until ${format(new Date(stats.subscriptionExpiresAt), "d MMM yyyy")}.`
                : `Free plan: up to ${stats.itemLimit} active items. Upgrade for unlimited items and featured placement.`}
            </p>
          </div>
        </div>
        {!isPremium && (
          <Button asChild>
            <Link href="/dashboard/vendor/subscription">Upgrade to Premium</Link>
          </Button>
        )}
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Orders by status" description="All orders for your menu items">
          <SimpleBarChart data={stats.ordersByStatus} />
        </ChartCard>
        <ChartCard title="Menu items by status" description="Approval status of your items">
          <SimplePieChart data={stats.itemsByStatus} />
        </ChartCard>
      </div>
    </div>
  );
}
