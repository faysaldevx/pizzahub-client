import { Suspense } from "react";
import DashboardShell from "@/app/components/dashboard/DashboardShell";
import LoadingSpinner from "@/app/components/LoadingSpinner";

export const metadata = { title: "Dashboard" };

// Dashboards have their own full-width layout with a sidebar (no main navbar/footer)
export default function DashboardLayout({ children }) {
  return (
    <Suspense fallback={<LoadingSpinner fullScreen label="Loading your dashboard…" />}>
      <DashboardShell>{children}</DashboardShell>
    </Suspense>
  );
}
