"use client";

import { useEffect, useRef, useState } from "react";
import Link from "next/link";
import { useRouter } from "next/navigation";
import { ChevronDown, LayoutDashboard, Store, ShoppingBag, UserRound, LogOut, ShieldCheck } from "lucide-react";
import Avatar from "@/components/shared/Avatar";

interface Props {
  name: string;
  email: string;
  avatarUrl: string | null;
  role: "admin" | "seller" | "customer";
}

export default function UserMenu({ name, email, avatarUrl, role }: Props) {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    function onKey(e: KeyboardEvent) {
      if (e.key === "Escape") setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    document.addEventListener("keydown", onKey);
    return () => {
      document.removeEventListener("mousedown", onClick);
      document.removeEventListener("keydown", onKey);
    };
  }, []);

  const items =
    role === "admin"
      ? [{ href: "/admin", label: "Admin Panel", icon: ShieldCheck }]
      : role === "seller"
      ? [
          { href: "/seller", label: "My Store", icon: Store },
          { href: "/dashboard/orders", label: "My Orders", icon: ShoppingBag },
          { href: "/dashboard/profile", label: "Profile", icon: UserRound },
        ]
      : [
          { href: "/dashboard", label: "Dashboard", icon: LayoutDashboard },
          { href: "/dashboard/orders", label: "My Orders", icon: ShoppingBag },
          { href: "/dashboard/profile", label: "Profile", icon: UserRound },
        ];

  async function logout() {
    await fetch("/api/auth/logout", { method: "POST" });
    setOpen(false);
    router.push("/login");
    router.refresh();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="flex items-center gap-1.5 rounded-full border border-line bg-white p-0.5 pr-2 transition-colors hover:border-primary-300 hover:bg-primary-50"
        aria-label="Account menu"
        aria-expanded={open}
      >
        <Avatar name={name} src={avatarUrl} size="sm" />
        <ChevronDown className={`h-4 w-4 text-ink-muted transition-transform ${open ? "rotate-180" : ""}`} />
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-64 overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-primary-950/10">
          <div className="flex items-center gap-3 border-b border-line bg-primary-50/50 p-4">
            <Avatar name={name} src={avatarUrl} size="md" />
            <div className="min-w-0">
              <p className="truncate font-semibold text-ink">{name}</p>
              <p className="truncate text-xs text-ink-muted">{email}</p>
              <span className="mt-1 inline-block rounded-full bg-primary-100 px-2 py-0.5 text-[11px] font-semibold capitalize text-primary-800">
                {role}
              </span>
            </div>
          </div>

          <div className="p-2">
            {items.map(({ href, label, icon: Icon }) => (
              <Link
                key={href}
                href={href}
                onClick={() => setOpen(false)}
                className="flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-ink transition-colors hover:bg-primary-50 hover:text-primary-800"
              >
                <Icon className="h-4 w-4 text-ink-muted" /> {label}
              </Link>
            ))}
          </div>

          <div className="border-t border-line p-2">
            <button
              onClick={logout}
              className="flex w-full items-center gap-3 rounded-xl px-3 py-2.5 text-sm font-medium text-red-600 transition-colors hover:bg-red-50"
            >
              <LogOut className="h-4 w-4" /> Logout
            </button>
          </div>
        </div>
      )}
    </div>
  );
}