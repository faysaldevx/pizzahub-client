"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { Crown, Info } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import MenuItemForm from "@/app/components/dashboard/MenuItemForm";
import PageHeader from "@/app/components/dashboard/PageHeader";
import { Button } from "@/components/ui/button";

export default function AddMenuItemPage() {
  const router = useRouter();
  // Next.js keeps this page's state when you navigate away and come back,
  // so a new key after each successful submit gives an empty form next time.
  const [formKey, setFormKey] = useState(0);
  const { data: stats } = useFetch("/vendor/stats");
  const limitReached = stats && stats.plan !== "premium" && stats.activeItems >= stats.itemLimit;

  const handleCreate = async (values) => {
    try {
      const data = await apiRequest("/vendor/menu-items", { method: "POST", body: values });
      toast.success(data.message);
      setFormKey((key) => key + 1);
      router.push("/dashboard/vendor/menu-items");
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div className="max-w-3xl">
      <PageHeader title="Add Menu Item" description="New items are reviewed by an admin before they appear on the menu." />

      {limitReached && (
        <div className="mb-6 flex flex-wrap items-center justify-between gap-4 rounded-2xl border border-amber-300 bg-amber-50 p-4 text-amber-900 dark:border-amber-500/30 dark:bg-amber-500/10 dark:text-amber-200">
          <p className="flex items-center gap-2 text-sm">
            <Info className="size-4 shrink-0" />
            You&apos;ve used all {stats.itemLimit} active items on the Free plan. Upgrade, or mark an item unavailable.
          </p>
          <Button size="sm" asChild>
            <Link href="/dashboard/vendor/subscription">
              <Crown /> Upgrade
            </Link>
          </Button>
        </div>
      )}

      <div className="rounded-2xl border bg-card p-5 shadow-sm sm:p-8">
        <MenuItemForm key={formKey} onSubmit={handleCreate} submitText="Submit for Approval" />
      </div>
    </div>
  );
}
