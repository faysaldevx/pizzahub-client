import { Suspense } from "react";
import PageSkeleton from "@/app/components/PageSkeleton";
import OrderDetails from "./OrderDetails";

export default function OrderDetailsPage() {
  return (
    <Suspense fallback={<PageSkeleton cards={0} />}>
      <OrderDetails />
    </Suspense>
  );
}
