"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Check, Eye, PauseCircle, Search, Trash2, X } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { CATEGORY_NAMES, formatPrice } from "@/app/lib/constants";
import PageHeader from "@/app/components/dashboard/PageHeader";
import StatusBadge from "@/app/components/StatusBadge";
import PremiumBadge from "@/app/components/PremiumBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

const STATUSES = ["pending", "approved", "rejected", "inactive"];

export default function ManageMenuItemsPage() {
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [status, setStatus] = useState("all");
  const [category, setCategory] = useState("all");
  const [working, setWorking] = useState(null);

  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (status !== "all") params.set("status", status);
  if (category !== "all") params.set("category", category);
  const { data: items, setData: setItems, loading, error, reload } = useFetch(`/admin/menu-items?${params.toString()}`);

  const setItemStatus = async (item, newStatus) => {
    setWorking(item._id);
    try {
      const data = await apiRequest(`/admin/menu-items/${item._id}/status`, { method: "PATCH", body: { status: newStatus } });
      setItems(items.map((i) => (i._id === item._id ? { ...i, status: newStatus } : i)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setWorking(null);
    }
  };

  const deleteItem = async (item) => {
    try {
      await apiRequest(`/admin/menu-items/${item._id}`, { method: "DELETE" });
      setItems(items.filter((i) => i._id !== item._id));
      toast.success("Item deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Menu Items" description="Approve new items, reject or deactivate items, and remove anything inappropriate." />

      <div className="mb-5 grid gap-3 md:grid-cols-[1fr_180px_240px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by item name" className="pl-10" />
        </div>
        <Select value={status} onValueChange={setStatus}>
          <SelectTrigger className="w-full" aria-label="Filter by status">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All statuses</SelectItem>
            {STATUSES.map((s) => (
              <SelectItem key={s} value={s} className="capitalize">
                {s}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
        <Select value={category} onValueChange={setCategory}>
          <SelectTrigger className="w-full" aria-label="Filter by category">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All categories</SelectItem>
            {CATEGORY_NAMES.map((name) => (
              <SelectItem key={name} value={name}>
                {name}
              </SelectItem>
            ))}
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading menu items…" />
      ) : error ? (
        <ErrorNotice error={error} onRetry={reload} />
      ) : items.length === 0 ? (
        <EmptyState icon="🔍" title="No menu items found" description="Try changing the filters." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Item</TableHead>
                <TableHead>Vendor</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Added</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {items.map((item) => (
                <TableRow key={item._id}>
                  <TableCell className="pl-5">
                    <div className="flex items-center gap-3">
                      <div className="relative size-12 shrink-0 overflow-hidden rounded-xl bg-muted">
                        <Image src={item.images[0]} alt={item.itemName} fill sizes="48px" className="object-cover" />
                      </div>
                      <div className="min-w-0">
                        <p className="max-w-52 truncate font-medium">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">
                          {item.category} · {item.location}
                        </p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell>
                    <p className="font-medium">{item.vendor?.businessName || item.vendor?.name}</p>
                    {item.vendor?.isPremium && <PremiumBadge className="mt-1" />}
                  </TableCell>
                  <TableCell className="font-semibold">{formatPrice(item.price)}</TableCell>
                  <TableCell>
                    <div className="flex flex-col items-start gap-1">
                      <StatusBadge status={item.status} />
                      {!item.isAvailable && <StatusBadge status="unavailable" />}
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{format(new Date(item.createdAt), "d MMM yyyy")}</TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" asChild aria-label="View item">
                        <Link href={`/menu/${item._id}`}>
                          <Eye />
                        </Link>
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-brand-basil"
                        disabled={item.status === "approved" || working === item._id}
                        onClick={() => setItemStatus(item, "approved")}
                        aria-label="Approve"
                        title="Approve"
                      >
                        <Check />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        className="text-destructive"
                        disabled={item.status === "rejected" || working === item._id}
                        onClick={() => setItemStatus(item, "rejected")}
                        aria-label="Reject"
                        title="Reject"
                      >
                        <X />
                      </Button>
                      <Button
                        variant="ghost"
                        size="icon-sm"
                        disabled={item.status === "inactive" || working === item._id}
                        onClick={() => setItemStatus(item, "inactive")}
                        aria-label="Mark inactive"
                        title="Mark inactive"
                      >
                        <PauseCircle />
                      </Button>
                      <ConfirmDialog
                        trigger={
                          <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label="Delete" title="Delete">
                            <Trash2 />
                          </Button>
                        }
                        title={`Delete "${item.itemName}"?`}
                        description="This permanently removes the item for everyone."
                        confirmText="Delete"
                        onConfirm={() => deleteItem(item)}
                      />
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
