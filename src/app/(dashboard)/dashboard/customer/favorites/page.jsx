"use client";

import Link from "next/link";
import toast from "react-hot-toast";
import { HeartOff } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import PageHeader from "@/app/components/dashboard/PageHeader";
import MenuItemCard from "@/app/components/MenuItemCard";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { Button } from "@/components/ui/button";

// Bonus feature: favorites are stored as an array of item ids on the user document
export default function FavoritesPage() {
  const { data, setData, loading, error, reload } = useFetch("/customer/favorites");

  const removeFavorite = async (itemId) => {
    try {
      await apiRequest(`/customer/favorites/${itemId}`, { method: "DELETE" });
      setData({ ids: data.ids.filter((id) => id !== itemId), items: data.items.filter((i) => i._id !== itemId) });
      toast.success("Removed from favorites");
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton cards={0} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div>
      <PageHeader title="Favorites" description="Pizzas you saved for later." />
      {data.items.length === 0 ? (
        <EmptyState
          icon="💛"
          title="No favorites yet"
          description="Tap “Save” on any item details page to keep it here."
          action={
            <Button asChild>
              <Link href="/menu">Browse Menu</Link>
            </Button>
          }
        />
      ) : (
        <div className="grid gap-6 sm:grid-cols-2 xl:grid-cols-3">
          {data.items.map((item) => (
            <div key={item._id} className="relative h-full">
              <MenuItemCard item={item} />
              <Button
                size="icon-sm"
                variant="secondary"
                className="absolute top-14 right-3 z-10"
                onClick={() => removeFavorite(item._id)}
                aria-label="Remove from favorites"
              >
                <HeartOff />
              </Button>
            </div>
          ))}
        </div>
      )}
    </div>
  );
}
