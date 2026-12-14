import Link from "next/link";
import { cn } from "@/lib/utils";

// The PizzaHub logo: a pizza-slice badge + wordmark
export default function Logo({ className, light = false }) {
  return (
    <Link href="/" className={cn("group inline-flex items-center gap-2", className)} aria-label="PizzaHub home">
      <span className="grid size-9 place-items-center rounded-xl bg-gradient-to-br from-brand-red to-brand-orange text-white shadow-md shadow-brand-red/30 transition-transform group-hover:-rotate-12">
        <svg viewBox="0 0 24 24" className="size-5" fill="currentColor" aria-hidden="true">
          <path d="M12 2C7.1 2 3.1 4.1 2 5.3L12 22 22 5.3C20.9 4.1 16.9 2 12 2Zm-2.5 6.2a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6Zm5 2.6a1.3 1.3 0 1 1 0 2.6 1.3 1.3 0 0 1 0-2.6ZM12 15a1.2 1.2 0 1 1 0 2.4 1.2 1.2 0 0 1 0-2.4Z" />
        </svg>
      </span>
      <span className={cn("font-heading text-2xl font-bold tracking-tight", light ? "text-white" : "text-foreground")}>
        Pizza<span className="text-brand-red">Hub</span>
      </span>
    </Link>
  );
}
