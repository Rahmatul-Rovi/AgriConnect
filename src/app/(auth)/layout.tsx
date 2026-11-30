import Link from "next/link";
import { Sprout, ShieldCheck, TrendingUp, Store } from "lucide-react";

const points = [
  { icon: Store, text: "Run your own store inside one marketplace" },
  { icon: TrendingUp, text: "Track sales, expenses and profit in real time" },
  { icon: ShieldCheck, text: "Transparent commission, no hidden cuts" },
];

export default function AuthLayout({ children }: { children: React.ReactNode }) {
  return (
    <div className="grid min-h-screen lg:grid-cols-2">
      {/* Left brand panel */}
      <aside className="relative hidden overflow-hidden bg-primary-900 p-12 text-white lg:flex lg:flex-col lg:justify-between">
        <div className="pointer-events-none absolute -right-24 -top-24 h-96 w-96 rounded-full bg-primary-700/40 blur-3xl" />
        <div className="pointer-events-none absolute -bottom-32 -left-20 h-96 w-96 rounded-full bg-accent-500/20 blur-3xl" />

        <Link href="/" className="relative flex items-center gap-2.5 text-xl font-bold">
          <span className="flex h-10 w-10 items-center justify-center rounded-xl bg-accent-400 text-primary-950">
            <Sprout className="h-6 w-6" />
          </span>
          AgriConnect
        </Link>

        <div className="relative space-y-8">
          <h2 className="text-4xl font-bold leading-tight">
            Connecting producers,
            <br />
            <span className="text-accent-400">empowering businesses.</span>
          </h2>
          <ul className="space-y-4">
            {points.map(({ icon: Icon, text }) => (
              <li key={text} className="flex items-center gap-3 text-primary-100">
                <span className="flex h-9 w-9 items-center justify-center rounded-lg bg-white/10">
                  <Icon className="h-4.5 w-4.5" />
                </span>
                {text}
              </li>
            ))}
          </ul>
        </div>

        <p className="relative text-sm text-primary-300">© AgriConnect · Power Everyday Business</p>
      </aside>

      {/* Right form panel */}
      <main className="flex items-center justify-center bg-surface px-6 py-12">
        <div className="w-full max-w-md">{children}</div>
      </main>
    </div>
  );
}