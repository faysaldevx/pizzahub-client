import Link from "next/link";
import { Suspense } from "react";
import { Home, Search } from "lucide-react";
import Navbar, { NavbarFallback } from "./components/Navbar";
import Footer from "./components/Footer";
import { Button } from "@/components/ui/button";

export const metadata = { title: "Page Not Found" };

// Pizza-themed 404 page
export default function NotFound() {
  return (
    <>
      <Suspense fallback={<NavbarFallback />}>
        <Navbar />
      </Suspense>
      <main className="flex flex-1 items-center">
        <section className="page-container py-20 text-center">
          <div className="relative mx-auto mb-8 grid size-48 place-items-center">
            <div className="absolute inset-0 animate-[spin_18s_linear_infinite] rounded-full border-[14px] border-dashed border-brand-orange/40" />
            <span className="text-8xl" role="img" aria-label="Pizza">
              🍕
            </span>
          </div>
          <p className="font-heading text-7xl font-bold text-brand-red">404</p>
          <h1 className="mt-2 text-3xl font-bold sm:text-4xl">Oops! This slice is missing</h1>
          <p className="mx-auto mt-3 max-w-md text-muted-foreground">
            Looks like someone ate this page. The link may be broken, or the page may have moved out of the oven.
          </p>
          <div className="mt-8 flex flex-wrap justify-center gap-3">
            <Button size="lg" asChild>
              <Link href="/">
                <Home /> Back to Home
              </Link>
            </Button>
            <Button size="lg" variant="outline" asChild>
              <Link href="/menu">
                <Search /> Browse Menu
              </Link>
            </Button>
          </div>
        </section>
      </main>
      <Footer />
    </>
  );
}
