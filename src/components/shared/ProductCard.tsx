import Link from "next/link";
import { Store } from "lucide-react";
import { taka, categoryEmoji } from "../../lib/format";
import AddToCartButton from "./AddToCartButton";
import CategoryIcon from "./CategoryIcon";

export interface ProductRow {
  id: number;
  name: string;
  price: string | number;
  unit: string;
  stock: number;
  image_url: string | null;
  store_name: string;
  category_slug: string | null;
}

export default function ProductCard({ p }: { p: ProductRow }) {
  return (
    <div className="group flex flex-col overflow-hidden rounded-2xl border border-line bg-white transition-all hover:-translate-y-0.5 hover:shadow-lg hover:shadow-primary-900/5">
      <Link href={`/products/${p.id}`} className="relative block aspect-[4/3] overflow-hidden bg-primary-50">
        {p.image_url ? (
          // eslint-disable-next-line @next/next/no-img-element
          <img src={p.image_url} alt={p.name} className="h-full w-full object-cover transition-transform duration-300 group-hover:scale-105" />
        ) : (
          <div className="flex h-full items-center justify-center">
  <CategoryIcon slug={p.category_slug} size="lg" />
</div>
        )}
        {p.stock > 0 && p.stock <= 10 && (
          <span className="absolute left-3 top-3 rounded-full bg-accent-400 px-2.5 py-1 text-xs font-semibold text-primary-950">
            Only {p.stock} left
          </span>
        )}
      </Link>

      <div className="flex flex-1 flex-col p-4">
        <p className="flex items-center gap-1 text-xs text-ink-muted">
          <Store className="h-3.5 w-3.5" /> {p.store_name}
        </p>
        <Link href={`/products/${p.id}`} className="mt-1 line-clamp-1 font-semibold text-ink hover:text-primary-700">
          {p.name}
        </Link>

        <div className="mt-auto flex items-end justify-between pt-4">
          <p>
            <span className="text-lg font-bold text-primary-700">{taka(p.price)}</span>
            <span className="text-xs text-ink-muted"> / {p.unit}</span>
          </p>
          <AddToCartButton
            product={{
              productId: p.id,
              name: p.name,
              price: Number(p.price),
              unit: p.unit,
              imageUrl: p.image_url,
              storeName: p.store_name,
              stock: p.stock,
            }}
          />
        </div>
      </div>
    </div>
  );
}