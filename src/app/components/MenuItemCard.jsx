"use client";

import Image from "@/app/components/SafeImage";
import Link from "next/link";
import { motion } from "motion/react";
import { ArrowRight, MapPin } from "lucide-react";
import { formatPrice } from "@/app/lib/constants";
import PremiumBadge from "./PremiumBadge";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";

// Every menu card on the site uses this component, so all cards look and size the same
export default function MenuItemCard({ item }) {
  const vendorName = item.vendor?.businessName || item.vendor?.name || "PizzaHub Vendor";

  return (
    <motion.article
      whileHover={{ y: -6 }}
      transition={{ type: "spring", stiffness: 300, damping: 22 }}
      className="group flex h-full flex-col overflow-hidden rounded-3xl border bg-card shadow-sm transition-shadow hover:shadow-xl hover:shadow-brand-red/10"
    >
      <div className="relative aspect-[4/3] overflow-hidden bg-muted">
        <Image
          src={item.images?.[0]}
          alt={item.itemName}
          fill
          sizes="(min-width: 1280px) 25vw, (min-width: 768px) 33vw, 100vw"
          className="object-cover transition-transform duration-500 group-hover:scale-105"
        />
        <span className="absolute top-3 left-3 rounded-full bg-card/90 px-3 py-1 text-xs font-medium backdrop-blur">
          {item.category}
        </span>
        {item.vendor?.isPremium && <PremiumBadge className="absolute top-3 right-3" label="Featured" />}
      </div>

      <div className="flex flex-1 flex-col p-5">
        <h3 className="line-clamp-1 text-lg font-semibold" title={item.itemName}>
          {item.itemName}
        </h3>

        <p className="mt-1.5 line-clamp-2 min-h-10 text-sm text-muted-foreground">{item.description}</p>

        <p className="mt-3 flex items-center gap-1.5 text-sm text-muted-foreground">
          <MapPin className="size-4 text-brand-orange" /> {item.location}
        </p>

        <div className="mt-3 flex min-w-0 items-center gap-2">
            <Avatar className="size-8">
              <AvatarImage src={item.vendor?.image || undefined} alt={vendorName} />
              <AvatarFallback className="bg-secondary text-xs font-semibold text-secondary-foreground">
                {vendorName[0]}
              </AvatarFallback>
            </Avatar>
          <p className="min-w-0 truncate text-sm font-medium">{vendorName}</p>
          {item.vendor?.isPremium && <PremiumBadge className="shrink-0" />}
        </div>

        <div className="mt-auto flex items-center justify-between gap-3 border-t pt-4">
          <span className="font-heading text-xl font-bold text-primary">{formatPrice(item.price)}</span>
          <Button size="sm" variant="secondary" asChild>
            <Link href={`/menu/${item._id}`}>
              View Details <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </motion.article>
  );
}

// Same shape as the card, used while items are loading
export function MenuItemCardSkeleton() {
  return (
    <div className="flex h-full flex-col overflow-hidden rounded-3xl border bg-card">
      <Skeleton className="aspect-[4/3] rounded-none" />
      <div className="flex flex-1 flex-col gap-3 p-5">
        <div className="flex justify-between gap-3">
          <Skeleton className="h-6 w-2/3" />
          <Skeleton className="h-6 w-14" />
        </div>
        <Skeleton className="h-4 w-full" />
        <Skeleton className="h-4 w-4/5" />
        <Skeleton className="h-4 w-1/3" />
        <div className="mt-auto flex items-center justify-between border-t pt-4">
          <Skeleton className="h-8 w-28 rounded-full" />
          <Skeleton className="h-8 w-28 rounded-full" />
        </div>
      </div>
    </div>
  );
}
