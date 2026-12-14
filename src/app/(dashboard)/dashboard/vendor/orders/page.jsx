"use client";

import Image from "@/app/components/SafeImage";
import { useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Check, Loader2, MessageSquare, X } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { formatPrice } from "@/app/lib/constants";
import PageHeader from "@/app/components/dashboard/PageHeader";
import StatusBadge from "@/app/components/StatusBadge";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { getInitials } from "@/app/components/Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";
import { Tabs, TabsList, TabsTrigger } from "@/components/ui/tabs";

const FILTERS = ["all", "pending", "accepted", "rejected", "cancelled"];

export default function VendorOrdersPage() {
  const { data: orders, setData: setOrders, loading, error, reload } = useFetch("/vendor/orders");
  const [filter, setFilter] = useState("all");
  const [working, setWorking] = useState(null); // `${id}:${status}`

  const updateStatus = async (order, status) => {
    setWorking(`${order._id}:${status}`);
    try {
      const data = await apiRequest(`/vendor/orders/${order._id}`, { method: "PATCH", body: { status } });
      setOrders(orders.map((o) => (o._id === order._id ? { ...o, status } : o)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
      reload(); // the order may have been cancelled meanwhile
    } finally {
      setWorking(null);
    }
  };

  if (loading) return <PageSkeleton cards={0} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const visible = filter === "all" ? orders : orders.filter((o) => o.status === filter);
  const count = (status) => orders.filter((o) => o.status === status).length;

  return (
    <div>
      <PageHeader title="Customer Orders" description="Accept or reject new orders. Each order can only be answered once." />

      <Tabs value={filter} onValueChange={setFilter} className="mb-5 overflow-x-auto pb-1">
        <TabsList>
          {FILTERS.map((f) => (
            <TabsTrigger key={f} value={f} className="capitalize">
              {f} {f !== "all" && <span className="ml-1 text-xs opacity-70">({count(f)})</span>}
            </TabsTrigger>
          ))}
        </TabsList>
      </Tabs>

      {visible.length === 0 ? (
        <EmptyState icon="📭" title="No orders here" description="New customer orders will show up in this list." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Item</TableHead>
                <TableHead>Customer</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Status</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {visible.map((order) => {
                const isPending = order.status === "pending";
                return (
                  <TableRow key={order._id} className="align-top">
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                          {order.item?.image && (
                            <Image src={order.item.image} alt={order.item.itemName} fill sizes="48px" className="object-cover" />
                          )}
                        </div>
                        <div>
                          <p className="font-medium">{order.item?.itemName}</p>
                          <p className="text-xs text-muted-foreground">
                            {formatPrice(order.item?.price)} · requested {format(new Date(order.createdAt), "d MMM, p")}
                          </p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell>
                      <div className="flex items-center gap-2">
                        <Avatar className="size-8">
                          <AvatarImage src={order.customer?.image || undefined} alt={order.customer?.name} />
                          <AvatarFallback className="bg-secondary text-xs">{getInitials(order.customer?.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium">{order.customer?.name || "Unknown"}</p>
                          <p className="text-xs text-muted-foreground">{order.customer?.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="max-w-64 whitespace-normal">
                      <p className="font-medium">{format(new Date(order.deliveryDate), "EEE, d MMM yyyy")}</p>
                      <p className="text-xs text-muted-foreground">{order.deliveryAddress}</p>
                      {order.message && (
                        <p className="mt-1 flex items-start gap-1 text-xs text-muted-foreground italic">
                          <MessageSquare className="mt-0.5 size-3 shrink-0" /> “{order.message}”
                        </p>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={order.status} />
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-2">
                        <Button
                          size="sm"
                          disabled={!isPending || !!working}
                          onClick={() => updateStatus(order, "accepted")}
                          className="bg-brand-basil text-white hover:bg-brand-basil/90"
                        >
                          {working === `${order._id}:accepted` ? <Loader2 className="animate-spin" /> : <Check />} Accept
                        </Button>
                        <Button
                          size="sm"
                          variant="destructive"
                          disabled={!isPending || !!working}
                          onClick={() => updateStatus(order, "rejected")}
                        >
                          {working === `${order._id}:rejected` ? <Loader2 className="animate-spin" /> : <X />} Reject
                        </Button>
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
