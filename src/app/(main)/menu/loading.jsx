import { MenuGridSkeleton } from "./MenuBrowser";
import { Skeleton } from "@/components/ui/skeleton";

export default function Loading() {
  return (
    <section className="page-container py-10 md:py-14">
      <Skeleton className="mb-3 h-6 w-28 rounded-full" />
      <Skeleton className="mb-3 h-10 w-80 max-w-full" />
      <Skeleton className="mb-8 h-5 w-full max-w-xl" />
      <Skeleton className="mb-8 h-20 w-full rounded-3xl" />
      <MenuGridSkeleton />
    </section>
  );
}
