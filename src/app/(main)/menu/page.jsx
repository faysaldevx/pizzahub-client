import { Suspense } from "react";
import SectionHeading from "@/app/components/SectionHeading";
import { MenuGridSkeleton } from "./MenuBrowser";
import MenuBrowser from "./MenuBrowser";

export const metadata = { title: "Browse Menu" };

export default function MenuPage() {
  return (
    <section className="page-container py-10 md:py-14">
      <SectionHeading
        align="left"
        eyebrow="Our menu"
        title="Browse the Pizza Menu"
        description="Search by name, filter by category or location and sort by price to find exactly what you’re craving."
        className="mb-8"
      />
      {/* MenuBrowser reads the URL query string, so it needs a Suspense boundary */}
      <Suspense fallback={<MenuGridSkeleton />}>
        <MenuBrowser />
      </Suspense>
    </section>
  );
}
