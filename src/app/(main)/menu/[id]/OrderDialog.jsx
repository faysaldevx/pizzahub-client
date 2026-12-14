"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format, startOfToday } from "date-fns";
import { CalendarIcon, Loader2 } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import { formatPrice } from "@/app/lib/constants";
import { Button } from "@/components/ui/button";
import { Calendar } from "@/components/ui/calendar";
import {
  Dialog,
  DialogContent,
  DialogDescription,
  DialogFooter,
  DialogHeader,
  DialogTitle,
} from "@/components/ui/dialog";
import { Label } from "@/components/ui/label";
import { Popover, PopoverContent, PopoverTrigger } from "@/components/ui/popover";
import { Textarea } from "@/components/ui/textarea";

// Order form. No payment here — food orders are paid on delivery.
export default function OrderDialog({ open, onOpenChange, item }) {
  const [date, setDate] = useState(null);
  const [address, setAddress] = useState("");
  const [message, setMessage] = useState("");
  const [loading, setLoading] = useState(false);
  const [calendarOpen, setCalendarOpen] = useState(false);

  // Pre-fill the address saved in the profile
  useEffect(() => {
    if (!open) return;
    apiRequest("/me")
      .then((me) => setAddress((current) => current || me.address || ""))
      .catch(() => {});
  }, [open]);

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!date) return toast.error("Please choose a delivery date");
    if (address.trim().length < 5) return toast.error("Please enter your full delivery address");

    setLoading(true);
    try {
      await apiRequest("/orders", {
        method: "POST",
        body: {
          itemId: item._id,
          deliveryDate: format(date, "yyyy-MM-dd"),
          deliveryAddress: address.trim(),
          message: message.trim(),
        },
      });
      toast.success(
        (t) => (
          <span>
            Order placed! 🎉{" "}
            <Link href="/dashboard/customer/orders" className="font-semibold underline" onClick={() => toast.dismiss(t.id)}>
              View my orders
            </Link>
          </span>
        ),
        { duration: 5000 }
      );
      setDate(null);
      setMessage("");
      onOpenChange(false);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setLoading(false);
    }
  };

  return (
    <Dialog open={open} onOpenChange={onOpenChange}>
      <DialogContent className="sm:max-w-lg">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">Order {item.itemName}</DialogTitle>
          <DialogDescription>
            {formatPrice(item.price)} · Pay on delivery. The vendor will accept or reject your request.
          </DialogDescription>
        </DialogHeader>

        <form onSubmit={handleSubmit} className="space-y-4">
          <div className="space-y-2">
            <Label>Delivery Date</Label>
            <Popover open={calendarOpen} onOpenChange={setCalendarOpen}>
              <PopoverTrigger asChild>
                <Button type="button" variant="outline" className="w-full justify-start rounded-xl font-normal">
                  <CalendarIcon className="text-muted-foreground" />
                  {date ? format(date, "EEEE, d MMMM yyyy") : <span className="text-muted-foreground">Pick a date</span>}
                </Button>
              </PopoverTrigger>
              <PopoverContent className="w-auto p-0" align="start">
                <Calendar
                  mode="single"
                  selected={date}
                  onSelect={(value) => {
                    setDate(value);
                    setCalendarOpen(false);
                  }}
                  disabled={{ before: startOfToday() }}
                />
              </PopoverContent>
            </Popover>
          </div>

          <div className="space-y-2">
            <Label htmlFor="address">Delivery Address</Label>
            <Textarea
              id="address"
              rows={3}
              value={address}
              onChange={(e) => setAddress(e.target.value)}
              placeholder="House, road, area, city"
            />
          </div>

          <div className="space-y-2">
            <Label htmlFor="message">
              Message <span className="font-normal text-muted-foreground">(optional)</span>
            </Label>
            <Textarea
              id="message"
              rows={2}
              maxLength={500}
              value={message}
              onChange={(e) => setMessage(e.target.value)}
              placeholder="Extra cheese, ring the bell twice…"
            />
          </div>

          <DialogFooter>
            <Button type="button" variant="outline" onClick={() => onOpenChange(false)} disabled={loading}>
              Cancel
            </Button>
            <Button type="submit" disabled={loading}>
              {loading && <Loader2 className="animate-spin" />}
              {loading ? "Placing order…" : "Place Order"}
            </Button>
          </DialogFooter>
        </form>
      </DialogContent>
    </Dialog>
  );
}
