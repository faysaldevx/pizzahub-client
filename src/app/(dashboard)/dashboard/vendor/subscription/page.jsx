"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Check, Crown, Loader2, RefreshCw, X } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import useFetch from "@/app/lib/useFetch";
import { FREE_ITEM_LIMIT, PREMIUM_PRICE_LABEL } from "@/app/lib/constants";
import PageHeader from "@/app/components/dashboard/PageHeader";
import PremiumBadge from "@/app/components/PremiumBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { Button } from "@/components/ui/button";
import { cn } from "@/lib/utils";

const PLANS = [
  {
    id: "free",
    name: "Free",
    price: "$0",
    tagline: "Perfect for getting started",
    features: [
      { text: `Up to ${FREE_ITEM_LIMIT} active menu items`, ok: true },
      { text: "Receive and manage customer orders", ok: true },
      { text: "Vendor dashboard & statistics", ok: true },
      { text: "Featured placement on the menu", ok: false },
      { text: "Premium badge on your items", ok: false },
    ],
  },
  {
    id: "premium",
    name: "Premium",
    price: PREMIUM_PRICE_LABEL,
    tagline: "For growing pizzerias",
    features: [
      { text: "Unlimited active menu items", ok: true },
      { text: "Receive and manage customer orders", ok: true },
      { text: "Vendor dashboard & statistics", ok: true },
      { text: "Featured placement on the menu", ok: true },
      { text: "Premium badge on your items", ok: true },
    ],
  },
];

export default function SubscriptionPage() {
  const { data: me, loading, error, reload } = useFetch("/me");
  const [redirecting, setRedirecting] = useState(false);
  const [checking, setChecking] = useState(false);

  const handleUpgrade = async () => {
    setRedirecting(true);
    try {
      const { url } = await apiRequest("/vendor/subscription/checkout", { method: "POST" });
      toast.loading("Redirecting to secure Stripe checkout…");
      window.location.href = url;
    } catch (err) {
      toast.error(err.message);
      setRedirecting(false);
    }
  };

  // Paid but still Free? Ask the server to confirm the payment with Stripe.
  const handleCheckPayment = async () => {
    setChecking(true);
    try {
      const data = await apiRequest("/vendor/subscription/sync", { method: "POST" });
      data.plan === "premium" ? toast.success(data.message) : toast(data.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    } finally {
      setChecking(false);
    }
  };

  const handleCancel = async () => {
    try {
      const data = await apiRequest("/vendor/subscription/cancel", { method: "POST" });
      toast.success(data.message);
      reload();
    } catch (err) {
      toast.error(err.message);
    }
  };

  if (loading) return <PageSkeleton cards={2} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const currentPlan = me.effectivePlan;
  const isPremium = currentPlan === "premium";

  return (
    <div className="max-w-5xl">
      <PageHeader title="Subscription" description="Choose the plan that fits your pizza business." />

      {/* Current plan summary */}
      <div className="mb-8 flex flex-wrap items-center justify-between gap-4 rounded-2xl border bg-card p-5 shadow-sm">
        <div>
          <p className="text-sm text-muted-foreground">Current plan</p>
          <p className="mt-1 flex items-center gap-2 font-heading text-2xl font-bold capitalize">
            {currentPlan} {isPremium && <PremiumBadge />}
          </p>
          {isPremium && me.subscriptionExpiresAt && (
            <p className="mt-1 text-sm text-muted-foreground">
              {me.subscriptionCancelAtPeriodEnd ? "Ends on " : "Renews on "}
              <span className="font-medium text-foreground">{format(new Date(me.subscriptionExpiresAt), "d MMMM yyyy")}</span>
            </p>
          )}
        </div>
        {isPremium && !me.subscriptionCancelAtPeriodEnd && (
          <ConfirmDialog
            trigger={<Button variant="outline">Cancel subscription</Button>}
            title="Cancel Premium?"
            description="You keep Premium until the end of the current billing period. After that your plan returns to Free."
            confirmText="Yes, cancel"
            onConfirm={handleCancel}
          />
        )}
        {isPremium && me.subscriptionCancelAtPeriodEnd && (
          <p className="rounded-full bg-muted px-4 py-2 text-sm text-muted-foreground">Cancellation scheduled</p>
        )}
      </div>

      <div className="grid gap-6 md:grid-cols-2">
        {PLANS.map((plan) => {
          const active = plan.id === currentPlan;
          const premium = plan.id === "premium";
          return (
            <div
              key={plan.id}
              className={cn(
                "relative flex flex-col rounded-3xl border bg-card p-7 shadow-sm",
                premium && "border-2 border-primary shadow-xl shadow-brand-red/10"
              )}
            >
              {premium && (
                <span className="absolute -top-3 left-7 rounded-full bg-primary px-3 py-1 text-xs font-semibold text-primary-foreground">
                  Most popular
                </span>
              )}
              <div className="flex items-center gap-2">
                {premium && <Crown className="size-5 text-brand-orange" />}
                <h2 className="text-2xl font-bold">{plan.name}</h2>
              </div>
              <p className="text-sm text-muted-foreground">{plan.tagline}</p>
              <p className="mt-5">
                <span className="font-heading text-4xl font-bold">{plan.price}</span>
                <span className="text-muted-foreground"> / month</span>
              </p>

              <ul className="mt-6 flex-1 space-y-3">
                {plan.features.map((f) => (
                  <li key={f.text} className={cn("flex items-center gap-3 text-sm", !f.ok && "text-muted-foreground line-through")}>
                    <span
                      className={cn(
                        "grid size-5 shrink-0 place-items-center rounded-full",
                        f.ok ? "bg-brand-basil/15 text-brand-basil" : "bg-muted text-muted-foreground"
                      )}
                    >
                      {f.ok ? <Check className="size-3" /> : <X className="size-3" />}
                    </span>
                    {f.text}
                  </li>
                ))}
              </ul>

              <div className="mt-7">
                {active ? (
                  <Button variant="outline" className="w-full" disabled>
                    Current plan
                  </Button>
                ) : premium ? (
                  <Button className="w-full" size="lg" onClick={handleUpgrade} disabled={redirecting}>
                    {redirecting ? <Loader2 className="animate-spin" /> : <Crown />}
                    {redirecting ? "Redirecting to Stripe…" : "Upgrade to Premium"}
                  </Button>
                ) : (
                  <p className="text-center text-sm text-muted-foreground">You return to Free if Premium ends.</p>
                )}
              </div>
            </div>
          );
        })}
      </div>

      {!isPremium && (
        <div className="mt-6 flex flex-wrap items-center justify-center gap-3 text-sm text-muted-foreground">
          <span>Already paid but still on Free?</span>
          <Button variant="outline" size="sm" onClick={handleCheckPayment} disabled={checking}>
            {checking ? <Loader2 className="animate-spin" /> : <RefreshCw />}
            {checking ? "Checking with Stripe…" : "Check payment"}
          </Button>
        </div>
      )}

      <p className="mt-6 text-center text-xs text-muted-foreground">
        Payments are processed securely by Stripe. Your plan is activated automatically once Stripe confirms the payment.
      </p>
    </div>
  );
}
