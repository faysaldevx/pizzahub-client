import Link from "next/link";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Payment Cancelled" };

export default function PaymentCancelPage() {
  return (
    <section className="page-container py-16">
      <div className="mx-auto max-w-lg rounded-3xl border bg-card p-8 text-center shadow-sm">
        <span className="mx-auto grid size-16 place-items-center rounded-full bg-secondary text-3xl">🍕</span>
        <h1 className="mt-5 text-3xl font-bold">Payment cancelled</h1>
        <p className="mt-2 text-muted-foreground">
          No worries — you haven’t been charged. You can upgrade to Premium whenever you’re ready.
        </p>
        <div className="mt-6 flex flex-wrap justify-center gap-3">
          <Button asChild>
            <Link href="/dashboard/vendor/subscription">
              <RotateCcw /> Try again
            </Link>
          </Button>
          <Button variant="outline" asChild>
            <Link href="/dashboard/vendor">Back to Dashboard</Link>
          </Button>
        </div>
      </div>
    </section>
  );
}
