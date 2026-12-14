import { format } from "date-fns";
import { Ban, CheckCircle2, CircleDashed, Clock, XCircle } from "lucide-react";
import { cn } from "@/lib/utils";

const STEP_INFO = {
  pending: { label: "Order placed", text: "Waiting for the vendor to respond.", icon: Clock, color: "bg-amber-500" },
  accepted: { label: "Accepted by vendor", text: "Your pizza will be delivered on the chosen date.", icon: CheckCircle2, color: "bg-brand-basil" },
  rejected: { label: "Rejected by vendor", text: "The vendor couldn’t take this order.", icon: XCircle, color: "bg-brand-red" },
  cancelled: { label: "Cancelled by you", text: "This order was cancelled.", icon: Ban, color: "bg-zinc-500" },
};

// Vertical timeline built from order.statusHistory
export default function OrderTimeline({ history = [], status }) {
  const steps = history.length ? history : [{ status: "pending", at: null }];

  return (
    <ol className="relative space-y-6">
      {steps.map((step, index) => {
        const info = STEP_INFO[step.status] || STEP_INFO.pending;
        const Icon = info.icon;
        const isLast = index === steps.length - 1;
        return (
          <li key={`${step.status}-${index}`} className="relative flex gap-4">
            {!isLast || status === "pending" ? (
              <span className="absolute top-9 left-[17px] h-[calc(100%-12px)] w-0.5 bg-border" aria-hidden="true" />
            ) : null}
            <span className={cn("relative z-10 grid size-9 shrink-0 place-items-center rounded-full text-white", info.color)}>
              <Icon className="size-4" />
            </span>
            <div className="pt-1">
              <p className="font-semibold">{info.label}</p>
              <p className="text-sm text-muted-foreground">{info.text}</p>
              {step.at && <p className="mt-1 text-xs text-muted-foreground">{format(new Date(step.at), "d MMM yyyy, p")}</p>}
            </div>
          </li>
        );
      })}

      {/* Show the next expected step while pending */}
      {status === "pending" && (
        <li className="relative flex gap-4 opacity-60">
          <span className="grid size-9 shrink-0 place-items-center rounded-full border-2 border-dashed border-muted-foreground/40 text-muted-foreground">
            <CircleDashed className="size-4" />
          </span>
          <div className="pt-1">
            <p className="font-semibold">Vendor response</p>
            <p className="text-sm text-muted-foreground">Accepted or rejected — we’ll show it here.</p>
          </div>
        </li>
      )}
    </ol>
  );
}
