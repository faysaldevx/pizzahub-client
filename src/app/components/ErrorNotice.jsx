import { Button } from "@/components/ui/button";
import EmptyState from "./EmptyState";

// Used when a dashboard request fails
export default function ErrorNotice({ error, onRetry }) {
  return (
    <EmptyState
      icon="😕"
      title="Something went wrong"
      description={error?.message || "Please try again."}
      action={onRetry && <Button onClick={onRetry}>Try again</Button>}
    />
  );
}
