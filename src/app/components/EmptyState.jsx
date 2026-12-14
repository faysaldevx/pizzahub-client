import { cn } from "@/lib/utils";

// Friendly "nothing here" block
export default function EmptyState({ icon = "🍕", title, description, action, className }) {
  return (
    <div className={cn("flex flex-col items-center rounded-3xl border border-dashed bg-card/60 px-6 py-14 text-center", className)}>
      <span className="mb-4 grid size-16 place-items-center rounded-full bg-secondary text-3xl">{icon}</span>
      <h3 className="text-xl font-semibold">{title}</h3>
      {description && <p className="mt-2 max-w-md text-sm text-muted-foreground">{description}</p>}
      {action && <div className="mt-6">{action}</div>}
    </div>
  );
}
