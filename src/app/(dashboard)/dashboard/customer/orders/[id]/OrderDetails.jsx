"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import { useParams } from "next/navigation";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { ArrowLeft, CalendarDays, MapPin, MessageSquare, Store, XCircle } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { formatPrice } from "@/app/lib/constants";
import StatusBadge from "@/app/components/StatusBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import EmptyState from "@/app/components/EmptyState";
import PageSkeleton from "@/app/components/PageSkeleton";
import OrderTimeline from "@/app/components/dashboard/OrderTimeline";
import { Button } from "@/components/ui/button";

export default function OrderDetails() {
  const { id } = useParams();
  const { data: order, loading, error, reload } = useFetch(`/orders/${id}`);

  const cancelOrder = async () => {
    try {
      const data = await apiRequest(`/customer/orders/${id}/cancel`, { method: "PATCH" });
      toast.success(data.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton cards={0} />;
  if (error) {
    return (
      <EmptyState
        icon="🧾"
        title={error.status === 404 || error.status === 400 ? "Order not found" : "Couldn’t load this order"}
        description={error.message}
        action={
          <Button asChild>
            <Link href="/dashboard/customer/orders">Back to My Orders</Link>
          </Button>
        }
      />
    );
  }

  return (
    <div className="max-w-5xl">
      <Button variant="ghost" size="sm" asChild className="mb-4">
        <Link href="/dashboard/customer/orders">
          <ArrowLeft /> My Orders
        </Link>
      </Button>

      <div className="mb-6 flex flex-wrap items-center justify-between gap-4">
        <div>
          <h1 className="text-2xl font-bold sm:text-3xl">Order details</h1>
          <p className="text-sm text-muted-foreground">
            Order #{order._id.slice(-6).toUpperCase()} · placed {format(new Date(order.createdAt), "d MMM yyyy, p")}
          </p>
        </div>
        <div className="flex items-center gap-3">
          <StatusBadge status={order.status} className="px-3 py-1 text-sm" />
          {order.status === "pending" && (
            <ConfirmDialog
              trigger={
                <Button variant="destructive" size="sm">
                  <XCircle /> Cancel order
                </Button>
              }
              title="Cancel this order?"
              description="The vendor will no longer see this as a pending order."
              confirmText="Cancel order"
              onConfirm={cancelOrder}
            />
          )}
        </div>
      </div>

      <div className="grid gap-6 lg:grid-cols-[1fr_360px]">
        <div className="space-y-6">
          <div className="flex gap-4 rounded-2xl border bg-card p-5 shadow-sm">
            <div className="relative size-24 shrink-0 overflow-hidden rounded-xl bg-muted">
              {order.item?.image && <Image src={order.item.image} alt={order.item.itemName} fill sizes="96px" className="object-cover" />}
            </div>
            <div className="min-w-0">
              <p className="text-lg font-semibold">{order.item?.itemName}</p>
              <p className="font-heading text-xl font-bold text-primary">{formatPrice(order.item?.price)}</p>
              <Link href={`/menu/${order.itemId}`} className="text-sm text-primary hover:underline">
                View item
              </Link>
            </div>
          </div>

          <div className="grid gap-4 rounded-2xl border bg-card p-5 shadow-sm sm:grid-cols-2">
            <Info icon={CalendarDays} label="Delivery date" value={format(new Date(order.deliveryDate), "EEEE, d MMMM yyyy")} />
            <Info icon={Store} label="Vendor" value={order.vendor?.businessName || order.vendor?.name || "—"} />
            <Info icon={MapPin} label="Delivery address" value={order.deliveryAddress} className="sm:col-span-2" />
            {order.message && <Info icon={MessageSquare} label="Your message" value={order.message} className="sm:col-span-2" />}
          </div>
        </div>

        <div className="rounded-2xl border bg-card p-5 shadow-sm">
          <h2 className="mb-5 text-lg font-semibold">Status timeline</h2>
          <OrderTimeline history={order.statusHistory} status={order.status} />
        </div>
      </div>
    </div>
  );
}

function Info({ icon: Icon, label, value, className }) {
  return (
    <div className={className}>
      <p className="flex items-center gap-1.5 text-xs font-medium tracking-wide text-muted-foreground uppercase">
        <Icon className="size-3.5" /> {label}
      </p>
      <p className="mt-1 font-medium break-words">{value}</p>
    </div>
  );
}
