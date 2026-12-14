"use client";

import Link from "next/link";
import { useEffect, useState } from "react";
import { ArrowRight } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import SectionHeading from "../SectionHeading";
import MenuItemCard, { MenuItemCardSkeleton } from "../MenuItemCard";
import EmptyState from "../EmptyState";
import FadeIn from "../FadeIn";
import { Button } from "@/components/ui/button";

export default function FeaturedItems() {
  const [items, setItems] = useState([]);
  const [loading, setLoading] = useState(true);
  const [error, setError] = useState("");

  useEffect(() => {
    apiRequest("/menu-items/featured?limit=8", { auth: false })
      .then(setItems)
      .catch((err) => setError(err.message))
      .finally(() => setLoading(false));
  }, []);

  return (
    <section className="section-spacing">
      <div className="page-container">
        <FadeIn>
          <SectionHeading
            eyebrow="Featured"
            title="Today’s Most-Loved Picks"
            description="Hand-picked favourites from our top vendors — Premium partners are featured first."
          />
        </FadeIn>

        {loading ? (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {Array.from({ length: 8 }).map((_, i) => (
              <MenuItemCardSkeleton key={i} />
            ))}
          </div>
        ) : error ? (
          <EmptyState icon="😕" title="Couldn’t load featured items" description={error} />
        ) : items.length === 0 ? (
          <EmptyState title="No pizzas yet" description="Vendors are warming up their ovens. Check back soon!" />
        ) : (
          <div className="grid gap-6 sm:grid-cols-2 lg:grid-cols-3 xl:grid-cols-4">
            {items.map((item, index) => (
              <FadeIn key={item._id} delay={(index % 4) * 0.08} className="h-full">
                <MenuItemCard item={item} />
              </FadeIn>
            ))}
          </div>
        )}

        <div className="mt-10 text-center">
          <Button variant="outline" size="lg" asChild>
            <Link href="/menu">
              See the full menu <ArrowRight />
            </Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
