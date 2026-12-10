"use client";

import { useCallback, useEffect, useRef, useState } from "react";
import { useRouter } from "next/navigation";
import clsx from "clsx";
import {
  Bell, CheckCheck, Store, BadgeCheck, XCircle, ShoppingBag, PackageCheck, Truck,
  AlertTriangle, PackageX, Wallet, Ban, EyeOff, Eye, Sparkles, CircleCheck,
} from "lucide-react";

interface Item {
  id: number;
  type: string;
  title: string;
  message: string | null;
  link: string | null;
  is_read: boolean;
  created_at: string;
}

const icons: Record<string, { icon: typeof Bell; tone: string }> = {
  seller_application: { icon: Store, tone: "bg-amber-50 text-amber-600" },
  application_approved: { icon: BadgeCheck, tone: "bg-primary-50 text-primary-600" },
  application_rejected: { icon: XCircle, tone: "bg-red-50 text-red-600" },

  welcome: { icon: Sparkles, tone: "bg-accent-400/15 text-accent-600" },

  order_placed: { icon: ShoppingBag, tone: "bg-primary-50 text-primary-600" },
  new_order: { icon: ShoppingBag, tone: "bg-blue-50 text-blue-600" },
  order_confirmed: { icon: CircleCheck, tone: "bg-blue-50 text-blue-600" },
  order_shipped: { icon: Truck, tone: "bg-indigo-50 text-indigo-600" },
  order_delivered: { icon: PackageCheck, tone: "bg-primary-50 text-primary-600" },
  order_cancelled: { icon: XCircle, tone: "bg-red-50 text-red-600" },

  low_stock: { icon: AlertTriangle, tone: "bg-amber-50 text-amber-600" },
  out_of_stock: { icon: PackageX, tone: "bg-red-50 text-red-600" },

  settlement: { icon: Wallet, tone: "bg-primary-50 text-primary-600" },
  seller_suspended: { icon: Ban, tone: "bg-red-50 text-red-600" },
  seller_approved: { icon: BadgeCheck, tone: "bg-primary-50 text-primary-600" },
  product_hidden: { icon: EyeOff, tone: "bg-amber-50 text-amber-600" },
  product_shown: { icon: Eye, tone: "bg-primary-50 text-primary-600" },
};

function timeAgo(iso: string) {
  const s = Math.max(1, Math.floor((Date.now() - new Date(iso).getTime()) / 1000));
  if (s < 60) return "just now";
  const m = Math.floor(s / 60);
  if (m < 60) return `${m}m ago`;
  const h = Math.floor(m / 60);
  if (h < 24) return `${h}h ago`;
  return `${Math.floor(h / 24)}d ago`;
}

export default function NotificationBell() {
  const router = useRouter();
  const [open, setOpen] = useState(false);
  const [items, setItems] = useState<Item[]>([]);
  const [unread, setUnread] = useState(0);
  const ref = useRef<HTMLDivElement>(null);

  const load = useCallback(async () => {
    try {
      const res = await fetch("/api/notifications", { cache: "no-store" });
      if (!res.ok) return;
      const data = await res.json();
      setItems(data.items);
      setUnread(data.unread);
    } catch {}
  }, []);

  useEffect(() => {
    load();
    const t = setInterval(load, 30000);
    window.addEventListener("focus", load);
    return () => {
      clearInterval(t);
      window.removeEventListener("focus", load);
    };
  }, [load]);

  useEffect(() => {
    function onClick(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) setOpen(false);
    }
    document.addEventListener("mousedown", onClick);
    return () => document.removeEventListener("mousedown", onClick);
  }, []);

  async function markRead(id?: number) {
    await fetch("/api/notifications", {
      method: "PATCH",
      headers: { "Content-Type": "application/json" },
      body: JSON.stringify(id ? { id } : {}),
    }).catch(() => {});
  }

  async function onItem(n: Item) {
    setOpen(false);
    if (!n.is_read) {
      setItems((prev) => prev.map((i) => (i.id === n.id ? { ...i, is_read: true } : i)));
      setUnread((u) => Math.max(0, u - 1));
      markRead(n.id);
    }
    if (n.link) {
      router.push(n.link);
      router.refresh();
    }
  }

  async function onMarkAll() {
    setItems((prev) => prev.map((i) => ({ ...i, is_read: true })));
    setUnread(0);
    markRead();
  }

  return (
    <div ref={ref} className="relative">
      <button
        onClick={() => setOpen((o) => !o)}
        className="relative flex h-10 w-10 items-center justify-center rounded-xl border border-line bg-white text-ink transition-colors hover:bg-primary-50"
        aria-label="Notifications"
      >
        <Bell className="h-5 w-5" />
        {unread > 0 && (
          <span className="absolute -right-1.5 -top-1.5 flex h-5 min-w-5 items-center justify-center rounded-full bg-red-500 px-1 text-[11px] font-bold text-white">
            {unread > 9 ? "9+" : unread}
          </span>
        )}
      </button>

      {open && (
        <div className="absolute right-0 z-50 mt-2 w-[22rem] max-w-[calc(100vw-2rem)] overflow-hidden rounded-2xl border border-line bg-white shadow-2xl shadow-primary-950/10">
          <div className="flex items-center justify-between border-b border-line px-4 py-3">
            <p className="font-semibold text-ink">Notifications</p>
            {unread > 0 && (
              <button
                onClick={onMarkAll}
                className="flex items-center gap-1 text-xs font-semibold text-primary-700 hover:underline"
              >
                <CheckCheck className="h-4 w-4" /> Mark all read
              </button>
            )}
          </div>

          {items.length === 0 ? (
            <div className="p-10 text-center">
              <Bell className="mx-auto h-8 w-8 text-ink-muted/40" />
              <p className="mt-2 text-sm text-ink-muted">No notifications yet</p>
            </div>
          ) : (
            <ul className="max-h-96 divide-y divide-line overflow-y-auto">
              {items.map((n) => {
                const meta = icons[n.type] ?? { icon: Bell, tone: "bg-gray-100 text-gray-600" };
                const Icon = meta.icon;
                return (
                  <li key={n.id}>
                    <button
                      onClick={() => onItem(n)}
                      className={clsx(
                        "flex w-full items-start gap-3 px-4 py-3.5 text-left transition-colors hover:bg-surface-muted",
                        !n.is_read && "bg-primary-50/50"
                      )}
                    >
                      <span className={clsx("mt-0.5 flex h-9 w-9 shrink-0 items-center justify-center rounded-xl", meta.tone)}>
                        <Icon className="h-4.5 w-4.5" />
                      </span>
                      <span className="min-w-0 flex-1">
                        <span className="flex items-start justify-between gap-2">
                          <span className="text-sm font-semibold text-ink">{n.title}</span>
                          {!n.is_read && <span className="mt-1.5 h-2 w-2 shrink-0 rounded-full bg-primary-600" />}
                        </span>
                        {n.message && <span className="mt-0.5 block text-sm text-ink-muted">{n.message}</span>}
                        <span className="mt-1 block text-xs text-ink-muted/70">{timeAgo(n.created_at)}</span>
                      </span>
                    </button>
                  </li>
                );
              })}
            </ul>
          )}
        </div>
      )}
    </div>
  );
}