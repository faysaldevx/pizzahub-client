"use client";

import { ClipboardList, DollarSign, Hourglass, Receipt, Store, UserRound, Users, UtensilsCrossed } from "lucide-react";
import useFetch from "@/app/lib/useFetch";
import { formatPrice } from "@/app/lib/constants";
import StatCard from "@/app/components/StatCard";
import PageSkeleton from "@/app/components/PageSkeleton";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageHeader from "@/app/components/dashboard/PageHeader";
import { ChartCard, SimpleBarChart, SimplePieChart } from "@/app/components/dashboard/Charts";

export default function AdminOverview() {
  const { data: stats, loading, error, reload } = useFetch("/admin/stats");

  if (loading) return <PageSkeleton />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader title="Admin Overview" description="Platform-wide numbers for PizzaHub." />

      <div className="grid gap-4 sm:grid-cols-2 xl:grid-cols-4">
        <StatCard title="Total Users" value={stats.totalUsers} icon={Users} tone="red" />
        <StatCard title="Vendors" value={stats.totalVendors} icon={Store} tone="orange" />
        <StatCard title="Customers" value={stats.totalCustomers} icon={UserRound} tone="basil" />
        <StatCard title="Menu Items" value={stats.totalMenuItems} icon={UtensilsCrossed} tone="cheese" />
        <StatCard title="Pending Items" value={stats.pendingItems} icon={Hourglass} tone="cheese" hint="Waiting for your review" />
        <StatCard title="Total Orders" value={stats.totalOrders} icon={ClipboardList} tone="orange" />
        <StatCard title="Transactions" value={stats.totalTransactions} icon={Receipt} tone="red" />
        <StatCard title="Revenue" value={formatPrice(stats.totalRevenue)} icon={DollarSign} tone="basil" hint="From paid subscriptions" />
      </div>

      <div className="mt-6 grid gap-6 lg:grid-cols-2">
        <ChartCard title="Subscription revenue" description="Paid transactions, last 6 months (USD)">
          <SimpleBarChart data={stats.monthlyRevenue} dataKey="revenue" xKey="month" color="var(--chart-4)" />
        </ChartCard>
        <ChartCard title="Users by role">
          <SimplePieChart data={stats.usersByRole} />
        </ChartCard>
        <ChartCard title="Menu items by status">
          <SimpleBarChart data={stats.itemsByStatus} color="var(--chart-2)" />
        </ChartCard>
        <ChartCard title="Menu items by category">
          <SimplePieChart data={stats.itemsByCategory} />
        </ChartCard>
      </div>
    </div>
  );
}
