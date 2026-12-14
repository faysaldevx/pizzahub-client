import { Crown } from "lucide-react";
import { cn } from "@/lib/utils";

// Shown next to vendors with an active Premium plan
export default function PremiumBadge({ className, label = "Premium" }) {
  return (
    <span
      className={cn(
        "inline-flex items-center gap-1 rounded-full bg-gradient-to-r from-amber-400 to-brand-orange px-2 py-0.5 text-[11px] font-semibold text-white shadow-sm",
        className
      )}
    >
      <Crown className="size-3" /> {label}
    </span>
  );
}
