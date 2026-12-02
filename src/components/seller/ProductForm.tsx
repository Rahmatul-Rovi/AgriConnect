"use client";

import { useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { toast } from "sonner";
import Input from "@/components/ui/Input";
import Select from "@/components/ui/Select";
import Textarea from "@/components/ui/Textarea";
import Button from "@/components/ui/Button";
import ImageUpload from "./ImageUpload";

export interface ProductFormValues {
  id: number;
  name: string;
  category_id: number | null;
  description: string | null;
  price: string | number;
  unit: string;
  stock: number;
  image_url: string | null;
  is_active: boolean;
}

const UNITS = ["kg", "gram", "litre", "dozen", "piece", "pack", "bag", "ton"];

export default function ProductForm({
  categories,
  product,
}: {
  categories: { id: number; name: string }[];
  product?: ProductFormValues;
}) {
  const router = useRouter();
  const [imageUrl, setImageUrl] = useState<string | null>(product?.image_url ?? null);
  const [isActive, setIsActive] = useState(product?.is_active ?? true);
  const [loading, setLoading] = useState(false);

  const units = product && !UNITS.includes(product.unit) ? [product.unit, ...UNITS] : UNITS;

  async function onSubmit(e: React.FormEvent<HTMLFormElement>) {
    e.preventDefault();
    const f = new FormData(e.currentTarget);
    setLoading(true);

    const payload = {
      name: String(f.get("name") ?? ""),
      categoryId: Number(f.get("categoryId")),
      description: String(f.get("description") ?? "") || null,
      price: Number(f.get("price")),
      unit: String(f.get("unit") ?? ""),
      stock: Number(f.get("stock")),
      imageUrl,
      isActive,
    };

    const res = await fetch(product ? `/api/seller/products/${product.id}` : "/api/seller/products", {
      method: product ? "PATCH" : "POST",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(payload),
    });
    const data = await res.json().catch(() => ({}));
    setLoading(false);

    if (!res.ok) return toast.error(data.error ?? "Could not save product");

    toast.success(product ? "Product updated" : "Product added");
    router.push("/seller/products");
    router.refresh();
  }

  return (
    <form onSubmit={onSubmit} className="grid gap-6 lg:grid-cols-[1fr_340px]">
      <div className="space-y-5 rounded-2xl border border-line bg-white p-6">
        <Input label="Product name" name="name" defaultValue={product?.name} placeholder="e.g. Miniket Rice" required />

        <Select label="Category" name="categoryId" defaultValue={product?.category_id ?? ""} required>
          <option value="" disabled>
            Select a category
          </option>
          {categories.map((c) => (
            <option key={c.id} value={c.id}>
              {c.name}
            </option>
          ))}
        </Select>

        <div className="grid gap-5 sm:grid-cols-3">
          <Input
            label="Price (৳)"
            name="price"
            type="number"
            step="0.01"
            min="0.01"
            defaultValue={product?.price}
            placeholder="0.00"
            required
          />
          <Select label="Unit" name="unit" defaultValue={product?.unit ?? "kg"}>
            {units.map((u) => (
              <option key={u} value={u}>
                per {u}
              </option>
            ))}
          </Select>
          <Input
            label="Stock"
            name="stock"
            type="number"
            step="1"
            min="0"
            defaultValue={product?.stock}
            placeholder="0"
            required
          />
        </div>

        <Textarea
          label="Description"
          name="description"
          rows={5}
          defaultValue={product?.description ?? ""}
          placeholder="Quality, origin, harvest date, packaging..."
        />
      </div>

      <div className="space-y-5">
        <div className="rounded-2xl border border-line bg-white p-6">
          <ImageUpload label="Product image" value={imageUrl} onChange={setImageUrl} />
        </div>

        <div className="space-y-4 rounded-2xl border border-line bg-white p-6">
          <label className="flex cursor-pointer items-start gap-3">
            <input
              type="checkbox"
              checked={isActive}
              onChange={(e) => setIsActive(e.target.checked)}
              className="mt-1 h-4 w-4 accent-primary-600"
            />
            <span>
              <span className="block text-sm font-medium text-ink">Visible in marketplace</span>
              <span className="text-xs text-ink-muted">Uncheck to hide this product from customers.</span>
            </span>
          </label>

          <div className="flex gap-3">
            <Button type="submit" loading={loading} className="flex-1">
              {product ? "Save changes" : "Add product"}
            </Button>
            <Link
              href="/seller/products"
              className="inline-flex items-center justify-center rounded-xl border border-line bg-white px-5 py-2.5 text-sm font-semibold text-ink hover:bg-surface-muted"
            >
              Cancel
            </Link>
          </div>
        </div>
      </div>
    </form>
  );
}