import { Suspense } from "react";
import ItemDetails from "./ItemDetails";
import Loading from "./loading";

export const metadata = { title: "Item Details" };

export default function ItemDetailsPage() {
  return (
    <Suspense fallback={<Loading />}>
      <ItemDetails />
    </Suspense>
  );
}
