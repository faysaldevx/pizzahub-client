"use client";

import Link from "next/link";
import { useRouter } from "next/navigation";
import { useState } from "react";
import toast from "react-hot-toast";
import { Check, Eye, EyeOff, Loader2, ShoppingBag, Store } from "lucide-react";
import { signUp } from "@/app/lib/auth-client";
import { clearTokenCache } from "@/app/lib/getTokenFromClient";
import { dashboardPathFor } from "@/app/lib/constants";
import { isValidEmail, PASSWORD_RULES, validatePassword } from "@/app/lib/validators";
import ImageUploader from "@/app/components/ImageUploader";
import GoogleButton from "@/app/components/GoogleButton";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { cn } from "@/lib/utils";

const ROLE_OPTIONS = [
  { value: "customer", title: "Customer", text: "Browse and order pizza", icon: ShoppingBag },
  { value: "vendor", title: "Vendor", text: "Sell pizza on PizzaHub", icon: Store },
];

export default function SignUpForm() {
  const router = useRouter();
  const [form, setForm] = useState({ name: "", email: "", password: "", role: "customer", businessName: "" });
  const [images, setImages] = useState([]);
  const [showPassword, setShowPassword] = useState(false);
  const [uploading, setUploading] = useState(false);
  const [loading, setLoading] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Client-side checks (the server checks again)
    if (form.name.trim().length < 2) return toast.error("Please enter your full name");
    if (!isValidEmail(form.email)) return toast.error("Please enter a valid email");
    const passwordProblem = validatePassword(form.password);
    if (passwordProblem) return toast.error(passwordProblem);
    if (form.role === "vendor" && form.businessName.trim().length < 2) {
      return toast.error("Please enter your business name");
    }

    setLoading(true);
    const { data, error } = await signUp.email({
      name: form.name.trim(),
      email: form.email.trim().toLowerCase(),
      password: form.password,
      image: images[0] || undefined,
      role: form.role,
      businessName: form.role === "vendor" ? form.businessName.trim() : undefined,
    });

    if (error) {
      setLoading(false);
      return toast.error(error.message || "Sign up failed");
    }

    clearTokenCache();
    toast.success(`Welcome to PizzaHub, ${data.user.name.split(" ")[0]}! 🍕`);
    router.push(dashboardPathFor(data.user.role));
    router.refresh();
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      {/* Role picker */}
      <fieldset>
        <legend className="mb-2 text-sm font-medium">I want to join as</legend>
        <div className="grid grid-cols-2 gap-3" role="radiogroup">
          {ROLE_OPTIONS.map(({ value, title, text, icon: Icon }) => {
            const selected = form.role === value;
            return (
              <button
                type="button"
                key={value}
                role="radio"
                aria-checked={selected}
                onClick={() => setForm({ ...form, role: value })}
                className={cn(
                  "relative flex flex-col items-start gap-1 rounded-2xl border-2 p-4 text-left transition",
                  selected ? "border-primary bg-primary/5" : "border-border hover:border-brand-orange/60"
                )}
              >
                <Icon className={cn("size-5", selected ? "text-primary" : "text-muted-foreground")} />
                <span className="font-semibold">{title}</span>
                <span className="text-xs text-muted-foreground">{text}</span>
                {selected && (
                  <span className="absolute top-3 right-3 grid size-5 place-items-center rounded-full bg-primary text-primary-foreground">
                    <Check className="size-3" />
                  </span>
                )}
              </button>
            );
          })}
        </div>
      </fieldset>

      <div className="space-y-2">
        <Label htmlFor="name">Full Name</Label>
        <Input id="name" value={form.name} onChange={update("name")} placeholder="Jane Doe" autoComplete="name" />
      </div>

      {form.role === "vendor" && (
        <div className="space-y-2">
          <Label htmlFor="businessName">Business Name</Label>
          <Input
            id="businessName"
            value={form.businessName}
            onChange={update("businessName")}
            placeholder="Slice of Heaven Pizzeria"
          />
        </div>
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
            autoComplete="new-password"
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
        <ul className="flex flex-wrap gap-x-4 gap-y-1 pt-1 text-xs">
          {PASSWORD_RULES.map((rule) => {
            const ok = rule.test(form.password);
            return (
              <li key={rule.label} className={cn("flex items-center gap-1", ok ? "text-brand-basil" : "text-muted-foreground")}>
                <Check className={cn("size-3", !ok && "opacity-30")} /> {rule.label}
              </li>
            );
          })}
        </ul>
      </div>

      <div className="space-y-2">
        <Label>
          Profile Image <span className="font-normal text-muted-foreground">(optional)</span>
        </Label>
        <ImageUploader value={images} onChange={setImages} onUploadingChange={setUploading} />
      </div>

      <Button type="submit" size="lg" className="w-full" disabled={loading || uploading}>
        {loading && <Loader2 className="animate-spin" />}
        {loading ? "Creating account…" : "Create Account"}
      </Button>

      <div className="flex items-center gap-3 text-xs text-muted-foreground">
        <span className="h-px flex-1 bg-border" /> OR <span className="h-px flex-1 bg-border" />
      </div>

      <GoogleButton
        label={`Sign up with Google as ${form.role === "vendor" ? "Vendor" : "Customer"}`}
        callbackURL="/dashboard"
        additionalData={{ role: form.role, businessName: form.businessName.trim() }}
      />

      <p className="text-center text-sm text-muted-foreground">
        Already have an account?{" "}
        <Link href="/signin" className="font-semibold text-primary hover:underline">
          Sign In
        </Link>
      </p>
    </form>
  );
}
