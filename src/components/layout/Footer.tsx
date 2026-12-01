import Link from "next/link";
import { Sprout } from "lucide-react";

export default function Footer() {
  return (
    <footer className="mt-20 bg-primary-950 text-primary-100">
      <div className="mx-auto grid max-w-7xl gap-10 px-4 py-14 sm:px-6 md:grid-cols-4">
        <div className="md:col-span-2">
          <p className="flex items-center gap-2 text-lg font-bold text-white">
            <span className="flex h-9 w-9 items-center justify-center rounded-xl bg-accent-400 text-primary-950">
              <Sprout className="h-5 w-5" />
            </span>
            AgriConnect
          </p>
          <p className="mt-4 max-w-sm text-sm leading-relaxed text-primary-300">
            A multi-vendor agricultural marketplace connecting farmers, suppliers and buyers, with built-in
            business tools for every seller.
          </p>
        </div>

        <div>
          <p className="font-semibold text-white">Marketplace</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-300">
            <li><Link href="/products" className="hover:text-white">All products</Link></li>
            <li><Link href="/cart" className="hover:text-white">Cart</Link></li>
            <li><Link href="/orders" className="hover:text-white">My orders</Link></li>
          </ul>
        </div>

        <div>
          <p className="font-semibold text-white">Sell with us</p>
          <ul className="mt-4 space-y-2.5 text-sm text-primary-300">
            <li><Link href="/register" className="hover:text-white">Become a seller</Link></li>
            <li><Link href="/login" className="hover:text-white">Seller login</Link></li>
          </ul>
        </div>
      </div>
      <div className="border-t border-white/10 py-5 text-center text-xs text-primary-400">
        © {new Date().getFullYear()} AgriConnect · Theme 03: Power Everyday Business
      </div>
    </footer>
  );
}