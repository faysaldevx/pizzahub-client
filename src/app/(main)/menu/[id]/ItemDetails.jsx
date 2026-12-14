"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import { useParams } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { ArrowLeft, Heart, Info, MapPin, ShoppingBag, Tag } from "lucide-react";
import { useSession } from "@/app/lib/auth-client";
import { apiRequest } from "@/app/lib/server";
import { formatPrice } from "@/app/lib/constants";
import PremiumBadge from "@/app/components/PremiumBadge";
import EmptyState from "@/app/components/EmptyState";
import StatusBadge from "@/app/components/StatusBadge";
import OrderDialog from "./OrderDialog";
import Loading from "./loading";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

export default function ItemDetails() {
  const { id } = useParams();
  const { data: session } = useSession();
  const user = session?.user;

  const [item, setItem] = useState(null);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState(null);
  const [activeImage, setActiveImage] = useState(0);
  const [orderOpen, setOrderOpen] = useState(false);
  const [isFavorite, setIsFavorite] = useState(false);
  const [favLoading, setFavLoading] = useState(false);

  useEffect(() => {
    apiRequest(`/menu-items/${id}`)
      .then(setItem)
      .catch((err) => setError(err))
      .finally(() => setLoading(false));
  }, [id]);

  // Customers: is this item already a favorite?
  useEffect(() => {
    if (user?.role !== "customer") return;
    apiRequest("/customer/favorites")
      .then((data) => setIsFavorite(data.ids.includes(id)))
      .catch(() => {});
  }, [user?.role, id]);

  const toggleFavorite = async () => {
    setFavLoading(true);
    try {
      const data = await apiRequest(`/customer/favorites/${id}`, { method: isFavorite ? "DELETE" : "POST" });
      setIsFavorite(!isFavorite);
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    } finally {
      setFavLoading(false);
    }
  };

  if (loading) return <Loading />;

  if (error || !item) {
    const notFound = !error || error.status === 404 || error.status === 400;
    return (
      <div className="page-container py-16">
        <EmptyState
          icon={notFound ? "🍽️" : "😕"}
          title={notFound ? "Item not found" : "Something went wrong"}
          description={
            notFound
              ? "This menu item doesn’t exist or is no longer available."
              : error.message
          }
          action={
            <Button asChild>
              <Link href="/menu">Back to menu</Link>
            </Button>
          }
        />
      </div>
    );
  }

  const vendorName = item.vendor?.businessName || item.vendor?.name || "PizzaHub Vendor";
  const isOwner = user && item.vendorId === user.id;
  const canOrder = user?.role === "customer" && item.status === "approved" && item.isAvailable;

  // Explain why ordering is not possible
  let orderNote = "";
  if (isOwner) orderNote = "This is your own menu item — vendors can’t order their own items.";
  else if (user?.role === "vendor") orderNote = "Vendor accounts can’t place orders. Sign up as a customer to order.";
  else if (user?.role === "admin") orderNote = "Admin accounts can’t place orders.";
  else if (!item.isAvailable || item.status !== "approved") orderNote = "This item is not available for ordering right now.";

  const images = item.images?.length ? item.images : [];

  return (
    <section className="page-container py-8 md:py-12">
      <Button variant="ghost" size="sm" asChild className="mb-6">
        <Link href="/menu">
          <ArrowLeft /> Back to menu
        </Link>
      </Button>

      <div className="grid gap-10 lg:grid-cols-2">
        {/* Gallery */}
        <div>
          <div className="relative aspect-[4/3] overflow-hidden rounded-3xl border bg-muted shadow-sm">
            {images[activeImage] && (
              <Image
                src={images[activeImage]}
                alt={item.itemName}
                fill
                priority
                sizes="(min-width: 1024px) 50vw, 100vw"
                className="object-cover"
              />
            )}
            {item.vendor?.isPremium && <PremiumBadge className="absolute top-4 left-4" label="Featured vendor" />}
          </div>
          {images.length > 1 && (
            <div className="mt-4 flex gap-3 overflow-x-auto pb-1">
              {images.map((src, index) => (
                <button
                  key={src}
                  onClick={() => setActiveImage(index)}
                  className={cn(
                    "relative size-20 shrink-0 overflow-hidden rounded-xl border-2 transition",
                    index === activeImage ? "border-primary" : "border-transparent opacity-70 hover:opacity-100"
                  )}
                  aria-label={`Show image ${index + 1}`}
                >
                  <Image src={src} alt="" fill sizes="80px" className="object-cover" />
                </button>
              ))}
            </div>
          )}
        </div>

        {/* Info */}
        <div className="flex flex-col">
          <div className="flex flex-wrap items-center gap-2">
            <span className="inline-flex items-center gap-1.5 rounded-full bg-secondary px-3 py-1 text-sm font-medium text-secondary-foreground">
              <Tag className="size-3.5" /> {item.category}
            </span>
            {(isOwner || user?.role === "admin") && <StatusBadge status={item.status} />}
            {!item.isAvailable && <StatusBadge status="unavailable" />}
          </div>

          <h1 className="mt-4 text-3xl font-bold sm:text-4xl">{item.itemName}</h1>
          <p className="mt-3 font-heading text-3xl font-bold text-primary">{formatPrice(item.price)}</p>

          <p className="mt-5 leading-relaxed text-muted-foreground">{item.description}</p>

          <p className="mt-5 flex items-center gap-2 text-sm">
            <MapPin className="size-4 text-brand-orange" />
            Available in <span className="font-semibold">{item.location}</span>
          </p>

          {/* Vendor */}
          <div className="mt-6 flex items-center gap-3 rounded-2xl border bg-card p-4">
            <Avatar className="size-12">
              <AvatarImage src={item.vendor?.image || undefined} alt={vendorName} />
              <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
                {vendorName[0]}
              </AvatarFallback>
            </Avatar>
            <div className="min-w-0">
              <p className="text-xs text-muted-foreground">Sold by</p>
              <p className="flex flex-wrap items-center gap-2 font-semibold">
                {vendorName} {item.vendor?.isPremium && <PremiumBadge />}
              </p>
              {item.vendor?.businessName && item.vendor?.name && (
                <p className="text-sm text-muted-foreground">{item.vendor.name}</p>
              )}
            </div>
          </div>

          {/* Actions */}
          <div className="mt-8 flex flex-wrap items-center gap-3">
            <Button size="lg" disabled={!canOrder} onClick={() => setOrderOpen(true)}>
              <ShoppingBag /> Order Now
            </Button>
            {user?.role === "customer" && (
              <Button size="lg" variant="outline" onClick={toggleFavorite} disabled={favLoading}>
                <Heart className={cn(isFavorite && "fill-primary text-primary")} />
                {isFavorite ? "Saved" : "Save"}
              </Button>
            )}
          </div>
          {orderNote && (
            <p className="mt-4 flex items-start gap-2 rounded-2xl bg-muted px-4 py-3 text-sm text-muted-foreground">
              <Info className="mt-0.5 size-4 shrink-0" /> {orderNote}
            </p>
          )}
        </div>
      </div>

      {canOrder && <OrderDialog open={orderOpen} onOpenChange={setOrderOpen} item={item} />}
    </section>
  );
}
