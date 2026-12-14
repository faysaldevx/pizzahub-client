"use client";

import { format } from "date-fns";
import { Lock } from "lucide-react";
import useFetch from "@/app/lib/useFetch";
import PageHeader from "@/app/components/dashboard/PageHeader";
import StatusBadge from "@/app/components/StatusBadge";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import PageSkeleton from "@/app/components/PageSkeleton";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

// READ-ONLY: transactions come from verified Stripe webhooks and can never be edited or deleted
export default function TransactionsPage() {
  const { data: transactions, loading, error, reload } = useFetch("/admin/transactions");

  if (loading) return <PageSkeleton cards={0} />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  const money = (amount, currency) =>
    new Intl.NumberFormat("en-US", { style: "currency", currency: (currency || "usd").toUpperCase() }).format(amount || 0);

  return (
    <div>
      <PageHeader
        title="Transactions"
        description="All vendor subscription payments recorded from Stripe."
        action={
          <span className="inline-flex items-center gap-2 rounded-full bg-muted px-3 py-1.5 text-xs font-medium text-muted-foreground">
            <Lock className="size-3.5" /> Read-only
          </span>
        }
      />

      {transactions.length === 0 ? (
        <EmptyState icon="🧾" title="No transactions yet" description="Payments appear here after vendors upgrade to Premium." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">Vendor</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Amount</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Stripe reference</TableHead>
                <TableHead className="pr-5">Date</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {transactions.map((t) => (
                <TableRow key={t._id}>
                  <TableCell className="pl-5">
                    <p className="font-medium">{t.vendor?.businessName || t.vendor?.name || "Deleted vendor"}</p>
                    <p className="text-xs text-muted-foreground">{t.vendor?.email}</p>
                  </TableCell>
                  <TableCell className="capitalize">{t.plan}</TableCell>
                  <TableCell className="font-semibold">{money(t.amount, t.currency)}</TableCell>
                  <TableCell>
                    <StatusBadge status={t.status} />
                  </TableCell>
                  <TableCell className="max-w-48 truncate font-mono text-xs text-muted-foreground" title={t.stripeSessionId || t.stripeInvoiceId}>
                    {t.stripeSessionId || t.stripeInvoiceId}
                  </TableCell>
                  <TableCell className="pr-5 text-muted-foreground">{format(new Date(t.createdAt), "d MMM yyyy, p")}</TableCell>
                </TableRow>
              ))}
            </TableBody>
          </Table>
        </div>
      )}
    </div>
  );
}
