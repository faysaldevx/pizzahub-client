"use client";

import Link from "next/link";
import { useSearchParams } from "next/navigation";
import { useEffect, useState } from "react";
import { format } from "date-fns";
import { CheckCircle2, Clock, Crown } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import EmptyState from "@/app/components/EmptyState";
import { Button } from "@/components/ui/button";

const MAX_CHECKS = 10; // ~20 seconds

// IMPORTANT: this page NEVER activates Premium. It only DISPLAYS the status.
// Premium is activated by the verified Stripe webhook on the server.
export default function PaymentSuccess() {
  const sessionId = useSearchParams().get("session_id");
  const [state, setState] = useState(sessionId ? "checking" : "missing"); // checking | activating | active | delayed | error | missing
  const [payment, setPayment] = useState(null);
  const [expiresAt, setExpiresAt] = useState(null);
  const [errorMessage, setErrorMessage] = useState("");

  useEffect(() => {
    if (!sessionId) return;
    let stopped = false;
    let timer;

    const start = async () => {
      try {
        const info = await apiRequest(`/payment/session/${encodeURIComponent(sessionId)}`);
        if (stopped) return;
        setPayment(info);
        if (info.plan === "premium") {
          setExpiresAt(info.subscriptionExpiresAt);
          return setState("active");
        }
        setState("activating");
        poll(1);
      } catch (err) {
        if (!stopped) {
          setErrorMessage(err.message);
          setState("error");
        }
      }
    };

    // Wait for the webhook: check /me every 2 seconds
    const poll = (attempt) => {
      timer = setTimeout(async () => {
        try {
          const me = await apiRequest("/me");
          if (stopped) return;
          if (me.effectivePlan === "premium") {
            setExpiresAt(me.subscriptionExpiresAt);
            return setState("active");
          }
        } catch {
          // ignore and retry
        }
        if (attempt >= MAX_CHECKS) return setState("delayed");
        poll(attempt + 1);
      }, 2000);
    };

    start();
    return () => {
      stopped = true;
      clearTimeout(timer);
    };
  }, [sessionId]);

  if (state === "missing") {
    return <EmptyState icon="🧾" title="No payment found" description="This page needs a payment session from Stripe." action={<Button asChild><Link href="/dashboard/vendor/subscription">Go to Subscription</Link></Button>} />;
  }
  if (state === "error") {
    return <EmptyState icon="😕" title="Couldn’t verify this payment" description={errorMessage} action={<Button asChild><Link href="/dashboard/vendor/subscription">Back to Subscription</Link></Button>} />;
  }
  if (state === "checking") return <LoadingSpinner label="Checking your payment…" />;

  return (
    <div className="mx-auto max-w-lg rounded-3xl border bg-card p-8 text-center shadow-xl shadow-brand-red/5">
      {state === "active" ? (
        <>
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-gradient-to-br from-amber-400 to-brand-orange text-white">
            <Crown className="size-8" />
          </span>
          <h1 className="mt-5 text-3xl font-bold">You’re Premium! 🎉</h1>
          <p className="mt-2 text-muted-foreground">
            Unlimited menu items and featured placement are now active
            {expiresAt ? ` until ${format(new Date(expiresAt), "d MMMM yyyy")}` : ""}.
          </p>
        </>
      ) : state === "activating" ? (
        <>
          <LoadingSpinner label="Activating your Premium…" className="py-4" />
          <h1 className="text-2xl font-bold">Payment received</h1>
          <p className="mt-2 text-muted-foreground">We’re waiting for Stripe to confirm your subscription. This takes a few seconds.</p>
        </>
      ) : (
        <>
          <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary text-secondary-foreground">
            <Clock className="size-8" />
          </span>
          <h1 className="mt-5 text-2xl font-bold">Almost there</h1>
          <p className="mt-2 text-muted-foreground">
            Your payment went through, but activation is taking longer than usual. Refresh your Subscription page in a minute.
          </p>
        </>
      )}

      {payment && (
        <p className="mt-6 flex items-center justify-center gap-2 rounded-2xl bg-muted px-4 py-3 text-sm">
          <CheckCircle2 className="size-4 text-brand-basil" />
          Paid {payment.amount.toFixed(2)} {String(payment.currency || "usd").toUpperCase()} · status: {payment.paymentStatus}
        </p>
      )}

      <div className="mt-6 flex flex-wrap justify-center gap-3">
        <Button asChild>
          <Link href="/dashboard/vendor">Go to Dashboard</Link>
        </Button>
        <Button variant="outline" asChild>
          <Link href="/dashboard/vendor/subscription">View Subscription</Link>
        </Button>
      </div>
    </div>
  );
}
