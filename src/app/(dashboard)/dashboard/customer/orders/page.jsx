"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Eye, XCircle } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { formatPrice } from "@/app/lib/constants";
import PageHeader from "@/app/components/dashboard/PageHeader";
import StatusBadge from "@/app/components/StatusBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { Button } from "@/components/ui/button";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function MyOrdersPage() {
  const { data: orders, setData: setOrders, loading, error, reload } = useFetch("/customer/orders");

  const cancelOrder = async (order) => {
    try {
      const data = await apiRequest(`/customer/orders/${order._id}/cancel`, { method: "PATCH" });
      setOrders(orders.map((o) => (o._id === order._id ? { ...o, status: "cancelled" } : o)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
      reload();
    }
  };

  if (loading) return <PageSkeleton cards={0} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader title="My Orders" description="Track your orders. You can cancel an order while it is still pending." />

      {orders.length === 0 ? (
        <EmptyState
          title="No orders yet"
          description="Find something tasty on the menu and place your first order."
          action={
            <Button asChild>
              <Link href="/menu">Browse Menu</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Item</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Delivery</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Requested</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {orders.map((order) => (
                <TableRow key={order._id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                        {order.item?.image && (
                          <Image src={order.item.image} alt={order.item.itemName} fill sizes="48px" className="object-cover" />
                        )}
                      </div>
                      <div>
                        <p className="font-medium">{order.item?.itemName}</p>
                        <p className="text-xs text-muted-foreground">{formatPrice(order.item?.price)}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>{order.vendor?.businessName || order.vendor?.name || "—"}</TableCell>
                  <TableCell className="max-w-56 whitespace-normal">
                    <p className="font-medium">{format(new Date(order.deliveryDate), "d MMM yyyy")}</p>
                    <p className="line-clamp-1 text-xs text-muted-foreground">{order.deliveryAddress}</p>
                  </TableCell>
                  <TableCell>
                    <StatusBadge status={order.status} />
                  </TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(order.createdAt), "d MMM yyyy")}</TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-2">
                      <Button variant="outline" size="sm" asChild>
                        <Link href={`/dashboard/customer/orders/${order._id}`}>
                          <Eye /> Details
                        </Link>
                      </Button>
                      {order.status === "pending" && (
                        <ConfirmDialog
                          trigger={
                            <Button variant="destructive" size="sm">
                              <XCircle /> Cancel
                            </Button>
                          }
                          title="Cancel this order?"
                          description={`Your order for ${order.item?.itemName} will be cancelled. This can’t be undone.`}
                          confirmText="Cancel order"
                          onConfirm={() => cancelOrder(order)}
                        />
                      )}
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
