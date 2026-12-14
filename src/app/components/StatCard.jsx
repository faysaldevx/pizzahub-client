import { cn } from "@/lib/utils";

const TONES = {
  red: "from-brand-red/15 to-brand-red/5 text-brand-red",
  orange: "from-brand-orange/20 to-brand-orange/5 text-brand-orange",
  cheese: "from-brand-cheese/30 to-brand-cheese/5 text-amber-600 dark:text-amber-300",
  basil: "from-brand-basil/20 to-brand-basil/5 text-brand-basil",
};

// Small number card used on every dashboard overview
export default function StatCard({ title, value, icon: Icon, hint, tone = "red" }) {
  return (
    <div className="rounded-2xl border bg-card p-5 shadow-sm transition hover:shadow-md">
      <div className="flex items-start justify-between gap-3">
        <div className="min-w-0">
          <p className="text-sm font-medium text-muted-foreground">{title}</p>
          <p className="mt-2 font-heading text-3xl font-bold capitalize">{value}</p>
        </div>
        {Icon && (
          <span className={cn("grid size-11 shrink-0 place-items-center rounded-xl bg-gradient-to-br", TONES[tone])}>
            <Icon className="size-5" />
          </span>
        )}
      </div>
      {hint && <p className="mt-3 text-xs text-muted-foreground">{hint}</p>}
    </div>
  );
}
