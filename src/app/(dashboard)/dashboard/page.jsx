"use client";

import { useRouter } from "next/navigation";
import { useEffect } from "react";
import { useSession } from "@/app/lib/auth-client";
import { dashboardPathFor } from "@/app/lib/constants";
import LoadingSpinner from "@/app/components/LoadingSpinner";

// proxy.js already redirects /dashboard on the server; this is just a fallback
export default function DashboardIndex() {
  const router = useRouter();
  const { data: session } = useSession();

  useEffect(() => {
    if (session?.user) router.replace(dashboardPathFor(session.user.role));
  }, [session, router]);

  return <LoadingSpinner fullScreen label="Opening your dashboard…" />;
}
