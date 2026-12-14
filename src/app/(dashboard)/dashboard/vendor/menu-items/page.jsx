"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import { useState } from "react";
import toast from "react-hot-toast";
import { Eye, Pencil, PlusCircle, Trash2 } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { formatPrice } from "@/app/lib/constants";
import PageHeader from "@/app/components/dashboard/PageHeader";
import MenuItemForm from "@/app/components/dashboard/MenuItemForm";
import StatusBadge from "@/app/components/StatusBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogDescription, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Switch } from "@/components/ui/switch";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function MyMenuItemsPage() {
  const { data: items, setData: setItems, loading, error, reload } = useFetch("/vendor/menu-items");
  const [editing, setEditing] = useState(null);
  const [toggling, setToggling] = useState(null);

  const toggleAvailability = async (item, isAvailable) => {
    setToggling(item._id);
    try {
      await apiRequest(`/vendor/menu-items/${item._id}`, { method: "PATCH", body: { isAvailable } });
      setItems(items.map((i) => (i._id === item._id ? { ...i, isAvailable } : i)));
      toast.success(isAvailable ? "Item is available again" : "Item marked unavailable");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setToggling(null);
    }
  };

  const handleDelete = async (item) => {
    try {
      await apiRequest(`/vendor/menu-items/${item._id}`, { method: "DELETE" });
      setItems(items.filter((i) => i._id !== item._id));
      toast.success("Item deleted");
    } catch (err) {
      toast.error(err.message);
    }
  };

  const handleEdit = async (values) => {
    try {
      const data = await apiRequest(`/vendor/menu-items/${editing._id}`, { method: "PATCH", body: values });
      toast.success(data.status === "pending" && editing.status === "rejected" ? "Updated and sent for review again" : "Item updated");
      setEditing(null);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton cards={0} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader
        title="My Menu Items"
        description="Edit your items, switch availability, or remove them."
        action={
          <Button asChild>
            <Link href="/dashboard/vendor/add-item">
              <PlusCircle /> Add Item
            </Link>
          </Button>
        }
      />

      {items.length === 0 ? (
        <EmptyState
          title="No menu items yet"
          description="Add your first pizza — it will appear on the menu after admin approval."
          action={
            <Button asChild>
              <Link href="/dashboard/vendor/add-item">Add your first item</Link>
            </Button>
          }
        />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Item</TableHead>
                <TableHead>Category</TableHead>
                <TableHead>Price</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Available</TableHead>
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
                        <p className="max-w-56 truncate font-medium">{item.itemName}</p>
                        <p className="text-xs text-muted-foreground">{item.location}</p>
                      </div>
                    </div>
                  </TableCell>
                  <TableCell className="text-muted-foreground">{item.category}</TableCell>
                  <TableCell className="font-semibold">{formatPrice(item.price)}</TableCell>
                  <TableCell>
                    <StatusBadge status={item.status} />
                  </TableCell>
                  <TableCell>
                    <Switch
                      checked={item.isAvailable}
                      disabled={toggling === item._id}
                      onCheckedChange={(value) => toggleAvailability(item, value)}
                      aria-label="Toggle availability"
                    />
                  </TableCell>
                  <TableCell className="pr-5">
                    <div className="flex justify-end gap-1">
                      <Button variant="ghost" size="icon-sm" asChild aria-label="View">
                        <Link href={`/menu/${item._id}`}>
                          <Eye />
                        </Link>
                      </Button>
                      <Button variant="ghost" size="icon-sm" onClick={() => setEditing(item)} aria-label="Edit">
                        <Pencil />
                      </Button>
                      <ConfirmDialog
                        trigger={
                          <Button variant="ghost" size="icon-sm" className="text-destructive" aria-label="Delete">
                            <Trash2 />
                          </Button>
                        }
                        title={`Delete "${item.itemName}"?`}
                        description="This permanently removes the item from your menu. Existing orders keep their details."
                        confirmText="Delete"
                        onConfirm={() => handleDelete(item)}
                      />
                    </div>
                  </TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}

      <Dialog open={!!editing} onOpenChange={(open) => !open && setEditing(null)}>
        <DialogContent className="max-h-[90vh] overflow-y-auto sm:max-w-2xl">
          <DialogHeader>
            <DialogTitle className="font-heading text-2xl">Edit menu item</DialogTitle>
            <DialogDescription>
              {editing?.status === "rejected"
                ? "This item was rejected. Saving your changes sends it back for admin review."
                : "Update the details of your item."}
            </DialogDescription>
          </DialogHeader>
          {editing && <MenuItemForm key={editing._id} initialValues={editing} onSubmit={handleEdit} submitText="Save Changes" />}
        </DialogContent>
      </Dialog>
    </div>
  );
}
