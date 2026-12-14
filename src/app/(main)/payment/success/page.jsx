import { Suspense } from "react";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import PaymentSuccess from "./PaymentSuccess";

export const metadata = { title: "Payment Successful" };

export default function PaymentSuccessPage() {
  return (
    <section className="page-container py-16">
      <Suspense fallback={<LoadingSpinner label="Checking your payment…" />}>
        <PaymentSuccess />
      </Suspense>
    </section>
  );
}
