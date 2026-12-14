"use client";

import { useRouter } from "next/navigation";
import { useEffect, useState } from "react";
import toast from "react-hot-toast";
import { format } from "date-fns";
import { Loader2 } from "lucide-react";
import { apiRequest } from "@/app/lib/server";
import { useSession } from "@/app/lib/auth-client";
import useFetch from "@/app/lib/useFetch";
import ImageUploader from "./ImageUploader";
import PremiumBadge from "./PremiumBadge";
import LoadingSpinner from "./LoadingSpinner";
import ErrorNotice from "./ErrorNotice";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Textarea } from "@/components/ui/textarea";

// Shared by /profile and every dashboard "Profile Settings" page
export default function ProfileSettings() {
  const router = useRouter();
  const { refetch } = useSession();
  const { data: me, loading, error, reload } = useFetch("/me");
  const [form, setForm] = useState(null);
  const [images, setImages] = useState([]);
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  // Fill the form once the profile is loaded
  useEffect(() => {
    if (!me) return;
    setForm({ name: me.name || "", businessName: me.businessName || "", phone: me.phone || "", address: me.address || "" });
    setImages(me.image ? [me.image] : []);
  }, [me]);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();
    if (form.name.trim().length < 2) return toast.error("Name must be at least 2 characters");

    setSaving(true);
    try {
      // Only editable fields are sent — role, plan and block status can't be changed here
      const body = { name: form.name.trim(), image: images[0] || "", phone: form.phone.trim(), address: form.address.trim() };
      if (me.role === "vendor") body.businessName = form.businessName.trim();

      await apiRequest("/me", { method: "PATCH", body });
      // Refresh the Better Auth session so the navbar/sidebar show the new name and photo right away
      await refetch({ query: { disableCookieCache: true } });
      router.refresh();
      toast.success("Profile updated");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setSaving(false);
    }
  };

  if (loading || (!form && !error)) return <LoadingSpinner label="Loading your profile…" />;
  if (error) return <ErrorNotice error={error} onRetry={reload} />;

  return (
    <div className="grid gap-6 lg:grid-cols-[1fr_320px]">
      <form onSubmit={handleSubmit} className="space-y-5 rounded-2xl border bg-card p-5 shadow-sm sm:p-8" noValidate>
        <div className="space-y-2">
          <Label>Profile Image</Label>
          <ImageUploader value={images} onChange={setImages} onUploadingChange={setUploading} />
        </div>

        <div className="grid gap-5 sm:grid-cols-2">
          <div className="space-y-2">
            <Label htmlFor="name">Full Name</Label>
            <Input id="name" value={form.name} onChange={update("name")} />
          </div>
          <div className="space-y-2">
            <Label htmlFor="email">Email</Label>
            <Input id="email" value={me.email} disabled />
          </div>

          {me.role === "vendor" && (
            <div className="space-y-2 sm:col-span-2">
              <Label htmlFor="businessName">Business Name</Label>
              <Input id="businessName" value={form.businessName} onChange={update("businessName")} />
            </div>
          )}

          <div className="space-y-2">
            <Label htmlFor="phone">Phone</Label>
            <Input id="phone" value={form.phone} onChange={update("phone")} placeholder="+880 1700-000000" />
          </div>
          <div className="space-y-2 sm:col-span-2">
            <Label htmlFor="address">Address</Label>
            <Textarea
              id="address"
              rows={3}
              value={form.address}
              onChange={update("address")}
              placeholder="Used to pre-fill your delivery address"
            />
          </div>
        </div>

        <Button type="submit" disabled={saving || uploading}>
          {saving && <Loader2 className="animate-spin" />}
          {saving ? "Saving…" : "Save Changes"}
        </Button>
      </form>

      {/* Read-only account info */}
      <aside className="h-fit space-y-4 rounded-2xl border bg-card p-5 shadow-sm">
        <h2 className="text-lg font-semibold">Account</h2>
        <dl className="space-y-3 text-sm">
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Role</dt>
            <dd className="font-medium capitalize">{me.role}</dd>
          </div>
          {me.role === "vendor" && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Plan</dt>
              <dd className="font-medium capitalize">
                {me.effectivePlan === "premium" ? <PremiumBadge /> : "Free"}
              </dd>
            </div>
          )}
          {me.role === "vendor" && me.effectivePlan === "premium" && me.subscriptionExpiresAt && (
            <div className="flex justify-between gap-3">
              <dt className="text-muted-foreground">Premium until</dt>
              <dd className="font-medium">{format(new Date(me.subscriptionExpiresAt), "d MMM yyyy")}</dd>
            </div>
          )}
          <div className="flex justify-between gap-3">
            <dt className="text-muted-foreground">Member since</dt>
            <dd className="font-medium">{me.createdAt ? format(new Date(me.createdAt), "d MMM yyyy") : "—"}</dd>
          </div>
        </dl>
        <p className="text-xs text-muted-foreground">Your role and plan are managed by PizzaHub and can’t be changed here.</p>
      </aside>
    </div>
  );
}
