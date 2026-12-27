"use client";

import { useState } from "react";
import { useRouter } from "next/navigation";
import toast from "react-hot-toast";
import { api } from "@/lib/api";
import { CATEGORIES } from "@/lib/constants";
import { Button } from "@/components/ui/button";
import { Card, CardContent } from "@/components/ui/card";
import { Input, Textarea } from "@/components/ui/input";
import { Label } from "@/components/ui/label";
import { Select } from "@/components/ui/select";

async function uploadToImgBB(file) {
  const key = process.env.NEXT_PUBLIC_IMGBB_API_KEY;
  if (!key) throw new Error("ImgBB API key is missing. Set NEXT_PUBLIC_IMGBB_API_KEY in the client environment.");
  const body = new FormData();
  body.append("image", file);
  const res = await fetch(`https://api.imgbb.com/1/upload?key=${key}`, { method: "POST", body });
  const data = await res.json().catch(() => ({}));
  const url = data?.data?.display_url || data?.data?.url;
  if (!res.ok || !url) throw new Error(data?.error?.message || "Image upload to ImgBB failed. Please try another image.");
  return url;
}

export default function AddItemPage() {
  const router = useRouter();
  const [preview, setPreview] = useState("");
  const [file, setFile] = useState(null);
  const [busy, setBusy] = useState(false);
  const [stage, setStage] = useState("");

  const onFile = (e) => {
    const f = e.target.files?.[0];
    setFile(f || null);
    setPreview(f ? URL.createObjectURL(f) : "");
  };

  const submit = async (e) => {
    e.preventDefault();
    if (!file) return toast.error("Please choose an item image file to upload (ImgBB).");
    const form = new FormData(e.currentTarget);
    setBusy(true);
    try {
      setStage("Uploading image to ImgBB…");
      const imageUrl = await uploadToImgBB(file);
      const extra = String(form.get("extraImage") || "").trim();
      setStage("Saving menu item…");
      await api.createMenuItem({
        itemName: form.get("itemName"),
        category: form.get("category"),
        description: form.get("description"),
        price: Number(form.get("price")),
        location: form.get("location"),
        images: extra ? [imageUrl, extra] : [imageUrl],
      });
      toast.success("Menu item submitted! It is Pending until an admin approves it.");
      router.push("/dashboard/vendor/my-items");
    } catch (err) {
      toast.error(err.message);
    } finally {
      setBusy(false);
      setStage("");
    }
  };

  return (
    <div className="mx-auto max-w-3xl space-y-6">
      <div>
        <h1 className="font-display text-4xl font-black">Add Menu Item</h1>
        <p className="mt-1 text-muted-foreground">
          Free plan: max 3 active items · Premium: unlimited. New items are saved as <strong>Pending</strong> for admin approval.
        </p>
      </div>
      <Card><CardContent className="pt-6">
        <form onSubmit={submit} className="space-y-4">
          <div className="space-y-1.5"><Label htmlFor="itemName">Item Name *</Label>
            <Input id="itemName" name="itemName" required placeholder="e.g. Pepperoni Blast" /></div>
          <div className="grid gap-4 sm:grid-cols-2">
            <div className="space-y-1.5"><Label htmlFor="category">Category *</Label>
              <Select id="category" name="category" required defaultValue={CATEGORIES[0]}>
                {CATEGORIES.map((c) => <option key={c} value={c}>{c}</option>)}
              </Select></div>
            <div className="space-y-1.5"><Label htmlFor="price">Price ($) *</Label>
              <Input id="price" name="price" type="number" min="0" step="0.01" required placeholder="12.99" /></div>
          </div>
          <div className="space-y-1.5"><Label htmlFor="description">Description *</Label>
            <Textarea id="description" name="description" required placeholder="Toppings, crust, size, what makes it special…" /></div>
          <div className="space-y-1.5"><Label htmlFor="location">Location (area / city) *</Label>
            <Input id="location" name="location" required placeholder="e.g. Dhaka" /></div>
          <div className="space-y-1.5">
            <Label htmlFor="image">Item Image * <span className="font-normal text-muted-foreground">(file upload via ImgBB)</span></Label>
            <Input id="image" type="file" accept="image/*" required onChange={onFile} className="h-auto py-2.5" />
            {preview && (
              // eslint-disable-next-line @next/next/no-img-element
              <img src={preview} alt="Item preview" className="mt-2 h-48 w-full rounded-2xl object-cover" />
            )}
          </div>
          <div className="space-y-1.5">
            <Label htmlFor="extraImage">Additional Image URL <span className="font-normal text-muted-foreground">(optional, for the gallery)</span></Label>
            <Input id="extraImage" name="extraImage" type="url" placeholder="https://…" />
          </div>
          <Button type="submit" size="lg" className="w-full" disabled={busy}>
            {busy ? stage || "Working…" : "Submit Menu Item 🍕"}
          </Button>
        </form>
      </CardContent></Card>
    </div>
  );
}
