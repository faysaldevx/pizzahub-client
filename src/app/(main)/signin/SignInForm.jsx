"use client";

import Link from "next/link";
import { useRouter, useSearchParams } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Ban, Eye, EyeOff, Loader2 } from "lucide-react";
import { signIn } from "@/app/lib/auth-client";
import { clearTokenCache } from "@/app/lib/getTokenFromClient";
import { dashboardPathFor } from "@/app/lib/constants";
import { isValidEmail, safeCallbackUrl } from "@/app/lib/validators";
import GoogleButton from "@/app/components/GoogleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";

export default function SignInForm() {
  const router = useRouter();
  const searchParams = useSearchParams();
  const callbackUrl = safeCallbackUrl(searchParams.get("callbackUrl"));

  // ?blocked=1 is set when the API tells us the account is blocked
  const [blocked, setBlocked] = useState(searchParams.get("blocked") === "1");
  const [form, setForm] = useState({ email: "", password: "" });
  const [showPassword, setShowPassword] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (!isValidEmail(form.email)) return toast.error("Please enter a valid email");
    if (!form.password) return toast.error("Please enter your password");

    setLoading(true);
    const { data, error } = await signIn.email({
      email: form.email.trim().toLowerCase(),
      password: form.password,
    });

    if (error) {
      setLoading(false);
      if (error.status === 403 || /blocked/i.test(error.message || "")) {
        setBlocked(true);
        return toast.error("Your account has been blocked");
      }
      return toast.error(error.message || "Invalid email or password");
    }

    clearTokenCache();
    setBlocked(false);
    toast.success(`Welcome back, ${data.user.name.split(" ")[0]}!`);
    // Go back to the page the user wanted (e.g. an item details page), otherwise to their dashboard
    router.push(callbackUrl || dashboardPathFor(data.user.role));
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {blocked && (
        <div className="flex items-start gap-3 rounded-2xl border border-destructive/30 bg-destructive/10 p-4 text-sm text-destructive">
          <Ban className="mt-0.5 size-5 shrink-0" />
          <div>
            <p className="font-semibold">Your account has been blocked</p>
            <p className="opacity-90">Please contact support at hello@pizzahub.com if you think this is a mistake.</p>
          </div>
        </div>
      )}

      {callbackUrl && !blocked && (
        <p className="rounded-2xl bg-secondary px-4 py-3 text-sm text-secondary-foreground">
          Please sign in to continue. We&apos;ll take you right back.
        </p>
      )}

      <div className="space-y-2">
        <Label htmlFor="email">Email</Label>
        <Input
          id="email"
          type="email"
          value={form.email}
          onChange={update("email")}
          placeholder="you@example.com"
          autoComplete="email"
        />
      </div>

      <div className="space-y-2">
        <Label htmlFor="password">Password</Label>
        <div className="relative">
          <Input
            id="password"
            type={showPassword ? "text" : "password"}
            value={form.password}
            onChange={update("password")}
            placeholder="••••••••"
            autoComplete="current-password"
            className="pr-11"
          />
          <button
            type="button"
            onClick={() => setShowPassword(!showPassword)}
            className="absolute inset-y-0 right-0 grid w-11 place-items-center text-muted-foreground hover:text-foreground"
            aria-label={showPassword ? "Hide password" : "Show password"}
          >
            {showPassword ? <EyeOff className="size-4" /> : <Eye className="size-4" />}
          </button>
        </div>
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading}>
        {loading && <Loader2 className="animate-spin" />}
        {loading ? "Signing in…" : "Sign In"}
      </Button>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton callbackURL={callbackUrl || "/dashboard"} />

      <p className="text-center text-sm text-muted-foreground">
        New to PizzaHub?{" "}
        <Link href="/signup" className="font-semibold text-primary hover:underline">
          Create an account
        </Link>
      </p>
    </form>
  );
}
