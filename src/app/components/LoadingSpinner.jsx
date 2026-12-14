import { cn } from "@/lib/utils";

// A spinning pizza loader
export default function LoadingSpinner({ label = "Loading…", className, fullScreen = false }) {
  return (
    <div
      role="status"
      className={cn(
        "flex flex-col items-center justify-center gap-3 py-12 text-muted-foreground",
        fullScreen && "min-h-[60vh]",
        className
      )}
    >
      <span className="relative block size-12">
        <span className="absolute inset-0 rounded-full border-4 border-brand-orange/20" />
        <span className="absolute inset-0 animate-spin rounded-full border-4 border-transparent border-t-brand-red border-r-brand-orange" />
        <span className="absolute inset-0 grid place-items-center text-lg">🍕</span>
      </span>
      <span className="text-sm">{label}</span>
    </div>
  );
}
