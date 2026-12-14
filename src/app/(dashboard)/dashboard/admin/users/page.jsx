"use client";

import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Ban, Eye, Search, ShieldCheck } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import { useSession } from "@/app/lib/auth-client";
import useFetch from "@/app/lib/useFetch";
import PageHeader from "@/app/components/dashboard/PageHeader";
import StatusBadge from "@/app/components/StatusBadge";
import PremiumBadge from "@/app/components/PremiumBadge";
import ConfirmDialog from "@/app/components/ConfirmDialog";
import EmptyState from "@/app/components/EmptyState";
import ErrorNotice from "@/app/components/ErrorNotice";
import LoadingSpinner from "@/app/components/LoadingSpinner";
import { getInitials } from "@/app/components/Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Dialog, DialogContent, DialogHeader, DialogTitle } from "@/components/ui/dialog";
import { Input } from "@/components/ui/input";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Table, TableBody, TableCell, TableHead, TableHeader, TableRow } from "@/components/ui/table";

export default function ManageUsersPage() {
  const { data: session } = useSession();
  const [searchText, setSearchText] = useState("");
  const [search, setSearch] = useState("");
  const [role, setRole] = useState("all");
  const [detailsId, setDetailsId] = useState(null);

  // Debounce the search box
  useEffect(() => {
    const timer = setTimeout(() => setSearch(searchText.trim()), 400);
    return () => clearTimeout(timer);
  }, [searchText]);

  const params = new URLSearchParams();
  if (search) params.set("search", search);
  if (role !== "all") params.set("role", role);
  const { data: users, setData: setUsers, loading, error, reload } = useFetch(`/admin/users?${params.toString()}`);

  const toggleBlock = async (user) => {
    try {
      const data = await apiRequest(`/admin/users/${user._id}/block`, {
        method: "PATCH",
        body: { isBlocked: !user.isBlocked },
      });
      setUsers(users.map((u) => (u._id === user._id ? { ...u, isBlocked: !user.isBlocked } : u)));
      toast.success(data.message);
    } catch (err) {
      toast.error(err.message);
    }
  };

  return (
    <div>
      <PageHeader title="Manage Users" description="Search users, view their details and block or unblock accounts." />

      <div className="mb-5 grid gap-3 sm:grid-cols-[1fr_200px]">
        <div className="relative">
          <Search className="pointer-events-none absolute top-1/2 left-3.5 size-4 -translate-y-1/2 text-muted-foreground" />
          <Input value={searchText} onChange={(e) => setSearchText(e.target.value)} placeholder="Search by name or email" className="pl-10" />
        </div>
        <Select value={role} onValueChange={setRole}>
          <SelectTrigger className="w-full" aria-label="Filter by role">
            <SelectValue />
          </SelectTrigger>
          <SelectContent>
            <SelectItem value="all">All roles</SelectItem>
            <SelectItem value="customer">Customers</SelectItem>
            <SelectItem value="vendor">Vendors</SelectItem>
            <SelectItem value="admin">Admins</SelectItem>
          </SelectContent>
        </Select>
      </div>

      {loading ? (
        <LoadingSpinner label="Loading users…" />
      ) : error ? (
        <ErrorNotice error={error} onRetry={reload} />
      ) : users.length === 0 ? (
        <EmptyState icon="🔍" title="No users found" description="Try a different search or role." />
      ) : (
        <div className="overflow-hidden rounded-2xl border bg-card shadow-sm">
          <Table>
            <TableHeader>
              <TableRow>
                <TableHead className="pl-5">User</TableHead>
                <TableHead>Role</TableHead>
                <TableHead>Plan</TableHead>
                <TableHead>Status</TableHead>
                <TableHead>Joined</TableHead>
                <TableHead className="pr-5 text-right">Actions</TableHead>
              </TableRow>
            </TableHeader>
            <TableBody>
              {users.map((user) => {
                const isSelf = user._id === session?.user?.id;
                const canBlock = user.role !== "admin" && !isSelf;
                return (
                  <TableRow key={user._id}>
                    <TableCell className="pl-5">
                      <div className="flex items-center gap-3">
                        <Avatar className="size-9">
                          <AvatarImage src={user.image || undefined} alt={user.name} />
                          <AvatarFallback className="bg-secondary text-xs font-semibold">{getInitials(user.name)}</AvatarFallback>
                        </Avatar>
                        <div className="min-w-0">
                          <p className="font-medium">
                            {user.name} {isSelf && <span className="text-xs text-muted-foreground">(you)</span>}
                          </p>
                          <p className="text-xs text-muted-foreground">{user.email}</p>
                        </div>
                      </div>
                    </TableCell>
                    <TableCell className="capitalize">{user.role}</TableCell>
                    <TableCell>
                      {user.role === "vendor" ? (
                        user.effectivePlan === "premium" ? <PremiumBadge /> : <span className="text-sm text-muted-foreground">Free</span>
                      ) : (
                        <span className="text-muted-foreground">—</span>
                      )}
                    </TableCell>
                    <TableCell>
                      <StatusBadge status={user.isBlocked ? "blocked" : "active"} />
                    </TableCell>
                    <TableCell className="text-muted-foreground">
                      {user.createdAt ? format(new Date(user.createdAt), "d MMM yyyy") : "—"}
                    </TableCell>
                    <TableCell className="pr-5">
                      <div className="flex justify-end gap-2">
                        <Button variant="outline" size="sm" onClick={() => setDetailsId(user._id)}>
                          <Eye /> Details
                        </Button>
                        {canBlock && (
                          <ConfirmDialog
                            trigger={
                              <Button variant={user.isBlocked ? "secondary" : "destructive"} size="sm">
                                {user.isBlocked ? <ShieldCheck /> : <Ban />} {user.isBlocked ? "Unblock" : "Block"}
                              </Button>
                            }
                            title={user.isBlocked ? `Unblock ${user.name}?` : `Block ${user.name}?`}
                            description={
                              user.isBlocked
                                ? "They will be able to sign in and use PizzaHub again."
                                : "They will be signed out immediately and won’t be able to sign in or use any feature."
                            }
                            confirmText={user.isBlocked ? "Unblock" : "Block user"}
                            destructive={!user.isBlocked}
                            onConfirm={() => toggleBlock(user)}
                          />
                        )}
                      </div>
                    </TableCell>
                  </TableRow>
                );
              })}
            </TableBody>
          </Table>
        </div>
      )}

      <UserDetailsDialog userId={detailsId} onClose={() => setDetailsId(null)} />
    </div>
  );
}

function UserDetailsDialog({ userId, onClose }) {
  const { data: user, loading, error } = useFetch(userId ? `/admin/users/${userId}` : null);

  return (
    <Dialog open={!!userId} onOpenChange={(open) => !open && onClose()}>
      <DialogContent className="sm:max-w-md">
        <DialogHeader>
          <DialogTitle className="font-heading text-2xl">User details</DialogTitle>
        </DialogHeader>
        {loading || !user ? (
          error ? <p className="text-sm text-destructive">{error.message}</p> : <LoadingSpinner />
        ) : (
          <div className="space-y-4">
            <div className="flex items-center gap-3">
              <Avatar className="size-14">
                <AvatarImage src={user.image || undefined} alt={user.name} />
                <AvatarFallback className="bg-secondary font-semibold">{getInitials(user.name)}</AvatarFallback>
              </Avatar>
              <div>
                <p className="text-lg font-semibold">{user.name}</p>
                <p className="text-sm text-muted-foreground">{user.email}</p>
              </div>
            </div>
            <dl className="grid grid-cols-2 gap-3 rounded-2xl bg-muted p-4 text-sm">
              <Row label="Role" value={<span className="capitalize">{user.role}</span>} />
              <Row label="Status" value={<StatusBadge status={user.isBlocked ? "blocked" : "active"} />} />
              {user.role === "vendor" && <Row label="Business" value={user.businessName || "—"} />}
              {user.role === "vendor" && <Row label="Plan" value={<span className="capitalize">{user.effectivePlan}</span>} />}
              {user.role === "vendor" && user.subscriptionExpiresAt && (
                <Row label="Premium until" value={format(new Date(user.subscriptionExpiresAt), "d MMM yyyy")} />
              )}
              <Row label="Phone" value={user.phone || "—"} />
              <Row label="Address" value={user.address || "—"} />
              <Row label="Joined" value={user.createdAt ? format(new Date(user.createdAt), "d MMM yyyy") : "—"} />
              {user.role === "vendor" && <Row label="Menu items" value={user.stats.menuItemCount} />}
              {user.role === "vendor" && <Row label="Orders received" value={user.stats.vendorOrderCount} />}
              {user.role === "customer" && <Row label="Orders placed" value={user.stats.customerOrderCount} />}
            </dl>
          </div>
        )}
      </DialogContent>
    </Dialog>
  );
}

function Row({ label, value }) {
  return (
    <div>
      <dt className="text-xs text-muted-foreground">{label}</dt>
      <dd className="mt-0.5 font-medium break-words">{value}</dd>
    </div>
  );
}
