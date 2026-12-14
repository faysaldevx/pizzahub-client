"use client";

import Link from "next/link";
import { usePathname, useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import {
  ClipboardList,
  CreditCard,
  Crown,
  Heart,
  Home,
  LayoutDashboard,
  ListChecks,
  LogOut,
  Menu,
  PlusCircle,
  Receipt,
  UserRound,
  Users,
  UtensilsCrossed,
} from "lucide-react";
import { authClient, useSession } from "@/app/lib/auth-client";
import { clearTokenCache } from "@/app/lib/getTokenFromClient";
import Logo from "../Logo";
import ThemeToggle from "../ThemeToggle";
import LoadingSpinner from "../LoadingSpinner";
import { getInitials } from "../Navbar";
import { Avatar, AvatarFallback, AvatarImage } from "@/components/ui/avatar";
import { Button } from "@/components/ui/button";
import { Skeleton } from "@/components/ui/skeleton";
import { Sheet, SheetContent, SheetTitle, SheetTrigger } from "@/components/ui/sheet";
import { cn } from "@/lib/utils";

// Sidebar links for each role
const LINKS = {
  vendor: [
    { href: "/dashboard/vendor", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/vendor/menu-items", label: "My Menu Items", icon: UtensilsCrossed },
    { href: "/dashboard/vendor/add-item", label: "Add Menu Item", icon: PlusCircle },
    { href: "/dashboard/vendor/orders", label: "Customer Orders", icon: ClipboardList },
    { href: "/dashboard/vendor/subscription", label: "Subscription", icon: Crown },
    { href: "/dashboard/vendor/profile", label: "Profile Settings", icon: UserRound },
  ],
  customer: [
    { href: "/dashboard/customer", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/customer/orders", label: "My Orders", icon: ClipboardList },
    { href: "/dashboard/customer/favorites", label: "Favorites", icon: Heart },
    { href: "/dashboard/customer/profile", label: "Profile Settings", icon: UserRound },
  ],
  admin: [
    { href: "/dashboard/admin", label: "Overview", icon: LayoutDashboard },
    { href: "/dashboard/admin/users", label: "Manage Users", icon: Users },
    { href: "/dashboard/admin/menu-items", label: "Manage Menu Items", icon: ListChecks },
    { href: "/dashboard/admin/transactions", label: "Transactions", icon: Receipt },
    { href: "/dashboard/admin/profile", label: "Profile Settings", icon: UserRound },
  ],
};

function SidebarContent({ user, role, pathname, onNavigate, onLogout }) {
  const links = LINKS[role] || LINKS.customer;
  // The overview link is only active on its exact path; others also match sub-pages
  const isActive = (href) =>
    href.split("/").length === 3 ? pathname === href : pathname === href || pathname.startsWith(href + "/");

  return (
    <div className="flex h-full flex-col">
      <div className="flex h-16 items-center justify-between border-b px-5">
        <Logo />
        <ThemeToggle />
      </div>

      {user ? (
      <div className="flex items-center gap-3 border-b p-5">
        <Avatar className="size-11">
          <AvatarImage src={user.image || undefined} alt={user.name} />
          <AvatarFallback className="bg-secondary font-semibold text-secondary-foreground">
            {getInitials(user.name)}
          </AvatarFallback>
        </Avatar>
        <div className="min-w-0">
          <p className="truncate font-semibold">{user.name}</p>
          <p className="truncate text-xs text-muted-foreground">{user.email}</p>
          <span className="mt-1 inline-block rounded-full bg-secondary px-2 py-0.5 text-[11px] font-semibold capitalize text-secondary-foreground">
            {user.role}
          </span>
        </div>
      </div>
      ) : (
        <div className="flex items-center gap-3 border-b p-5">
          <Skeleton className="size-11 rounded-full" />
          <div className="flex-1 space-y-2">
            <Skeleton className="h-4 w-3/4" />
            <Skeleton className="h-3 w-1/2" />
          </div>
        </div>
      )}

      <nav className="flex-1 space-y-1 overflow-y-auto p-3">
        {links.map(({ href, label, icon: Icon }) => (
          <Link
            key={href}
            href={href}
            onClick={onNavigate}
            className={cn(
              "flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium transition-colors",
              isActive(href)
                ? "bg-primary text-primary-foreground shadow-sm shadow-primary/20"
                : "text-muted-foreground hover:bg-secondary hover:text-secondary-foreground"
            )}
          >
            <Icon className="size-4" /> {label}
          </Link>
        ))}
      </nav>

      <div className="space-y-1 border-t p-3">
        <Link
          href="/"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
        >
          <Home className="size-4" /> Back to Home
        </Link>
        <Link
          href="/menu"
          onClick={onNavigate}
          className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-muted-foreground transition-colors hover:bg-secondary"
        >
          <CreditCard className="size-4" /> Browse Menu
        </Link>
        <button
          onClick={onLogout}
          className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-destructive transition-colors hover:bg-destructive/10"
        >
          <LogOut className="size-4" /> Logout
        </button>
      </div>
    </div>
  );
}

export default function DashboardShell({ children }) {
  const pathname = usePathname();
  const router = useRouter();
  const { data: session, isPending } = useSession();
  const [mobileOpen, setMobileOpen] = useState(false);

  // Only redirect when we KNOW there is no session (proxy.js already protects this on the server)
  useEffect(() => {
    if (!isPending && !session) {
      router.replace(`/signin?callbackUrl=${encodeURIComponent(pathname)}`);
    }
  }, [isPending, session, pathname, router]);

  const handleLogout = async () => {
    await authClient.signOut();
    clearTokenCache();
    toast.success("Logged out successfully");
    router.push("/");
    router.refresh();
  };

  // Session is definitely missing -> we are redirecting to Sign In
  if (!isPending && !session) {
    return <LoadingSpinner fullScreen label="Redirecting to sign in…" />;
  }

  // While the session loads we still render the page (proxy.js already checked the session
  // on the server, so a reload never flashes the Sign In page). The role comes from the URL.
  const user = session?.user;
  const role = user?.role || pathname.split("/")[2];

  return (
    <div className="flex min-h-screen w-full bg-muted/40">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-72 shrink-0 border-r bg-sidebar lg:block">
        <SidebarContent user={user} role={role} pathname={pathname} onLogout={handleLogout} />
      </aside>

      <div className="flex min-w-0 flex-1 flex-col">
        {/* Mobile top bar */}
        <header className="sticky top-0 z-30 flex h-16 items-center justify-between border-b bg-background/90 px-4 backdrop-blur lg:hidden">
          <Logo />
          <div className="flex items-center gap-1">
          <ThemeToggle />
          <Sheet open={mobileOpen} onOpenChange={setMobileOpen}>
            <SheetTrigger asChild>
              <Button variant="outline" size="icon" aria-label="Open dashboard menu">
                <Menu />
              </Button>
            </SheetTrigger>
            <SheetContent side="left" className="w-72 p-0" showCloseButton={false}>
              <SheetTitle className="sr-only">Dashboard navigation</SheetTitle>
              <SidebarContent
                user={user}
                role={role}
                pathname={pathname}
                onNavigate={() => setMobileOpen(false)}
                onLogout={handleLogout}
              />
            </SheetContent>
          </Sheet>
          </div>
        </header>

        <main className="w-full flex-1 p-4 sm:p-6 lg:p-8">{children}</main>
      </div>
    </div>
  );
}
