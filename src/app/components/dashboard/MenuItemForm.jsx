"use client";

import { useState } from "react";
import toast from "react-hot-toast";
import { Loader2 } from "lucide-react";
import { CATEGORY_NAMES } from "@/app/lib/constants";
import ImageUploader from "../ImageUploader";
import { Button } from "@/components/ui/button";
import { Input } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select, SelectContent, SelectItem, SelectTrigger, SelectValue } from "@/components/ui/select";
import { Textarea } from "@/components/ui/textarea";

const EMPTY = { itemName: "", category: "", description: "", price: "", location: "", images: [] };

// Used by "Add Menu Item" and by the edit dialog in "My Menu Items"
export default function MenuItemForm({ initialValues, onSubmit, submitText = "Save" }) {
  const [form, setForm] = useState({ ...EMPTY, ...initialValues });
  const [uploading, setUploading] = useState(false);
  const [saving, setSaving] = useState(false);

  const update = (field) => (event) => setForm({ ...form, [field]: event.target.value });

  const handleSubmit = async (event) => {
    event.preventDefault();

    // Same rules as the server
    if (form.itemName.trim().length < 2) return toast.error("Item name must be at least 2 characters");
    if (!form.category) return toast.error("Please choose a category");
    if (form.description.trim().length < 10) return toast.error("Description must be at least 10 characters");
    if (!(Number(form.price) > 0)) return toast.error("Price must be greater than 0");
    if (form.location.trim().length < 2) return toast.error("Please enter a location");
    if (form.images.length < 1) return toast.error("Please upload at least one image");

    setSaving(true);
    try {
      await onSubmit({
        itemName: form.itemName.trim(),
        category: form.category,
        description: form.description.trim(),
        price: Number(form.price),
        location: form.location.trim(),
        images: form.images,
      });
    } finally {
      setSaving(false);
    }
  };

  return (
    <form onSubmit={handleSubmit} className="space-y-5" noValidate>
      <div className="grid gap-5 sm:grid-cols-2">
        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="itemName">Item Name</Label>
          <Input id="itemName" value={form.itemName} onChange={update("itemName")} placeholder="Margherita Napoletana" />
        </div>

        <div className="space-y-2">
          <Label>Category</Label>
          <Select value={form.category} onValueChange={(value) => setForm({ ...form, category: value })}>
            <SelectTrigger className="w-full" aria-label="Category">
              <SelectValue placeholder="Choose a category" />
            </SelectTrigger>
            <SelectContent>
              {CATEGORY_NAMES.map((name) => (
                <SelectItem key={name} value={name}>
                  {name}
                </SelectItem>
              ))}
            </SelectContent>
          </Select>
        </div>

        <div className="space-y-2">
          <Label htmlFor="price">Price (USD)</Label>
          <Input id="price" type="number" min="0.01" step="0.01" value={form.price} onChange={update("price")} placeholder="12.99" />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="location">Location</Label>
          <Input id="location" value={form.location} onChange={update("location")} placeholder="Dhanmondi" />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label htmlFor="description">Description</Label>
          <Textarea
            id="description"
            rows={4}
            value={form.description}
            onChange={update("description")}
            placeholder="Tell customers what makes this item delicious…"
          />
        </div>

        <div className="space-y-2 sm:col-span-2">
          <Label>Images (at least one, up to 5)</Label>
          <ImageUploader
            multiple
            max={5}
            value={form.images}
            onChange={(images) => setForm({ ...form, images })}
            onUploadingChange={setUploading}
          />
        </div>
      </div>

      <Button type="submit" size="lg" disabled={saving || uploading} className="w-full sm:w-auto">
        {saving && <Loader2 className="animate-spin" />}
        {saving ? "Saving…" : submitText}
      </Button>
    </form>
  );
}
