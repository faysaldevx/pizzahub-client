"use client"; // Error boundaries must be Client Components

import Link from "next/link";
import { useEffect } from "react";
import { RotateCcw } from "lucide-react";
import { Button } from "@/components/ui/button";

// Catches unexpected errors in any page and offers a retry
export default function Error({ error, retry }) {
  useEffect(() => {
    console.error(error);
  }, [error]);

  return (
    <main className="flex min-h-[70vh] flex-1 items-center">
      <section className="page-container text-center">
        <span className="mx-auto grid size-20 place-items-center rounded-full bg-secondary text-4xl">🔥</span>
        <h1 className="mt-6 text-3xl font-bold">Something got burnt in the oven</h1>
        <p className="mx-auto mt-3 max-w-md text-muted-foreground">
          An unexpected error happened while loading this page. Please try again.
        </p>
        <div className="mt-8 flex flex-wrap justify-center gap-3">
          <Button size="lg" onClick={() => retry()}>
            <RotateCcw /> Try again
          </Button>
          <Button size="lg" variant="outline" asChild>
            <Link href="/">Back to Home</Link>
          </Button>
        </div>
      </section>
    </main>
  );
}
