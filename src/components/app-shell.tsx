"use client";

import Link from "next/link";
import { usePathname } from "next/navigation";
import { useState, type ReactNode } from "react";
import { Button } from "./ui";

const NAV: { label: string; href: string; icon: keyof typeof ICONS }[] = [
  { label: "Dashboard", href: "/", icon: "grid" },
  { label: "Create", href: "/create", icon: "plus" },
  { label: "Creator Network", href: "/creator-network", icon: "users" },
  { label: "Generated Videos", href: "/generated", icon: "play" },
  { label: "Campaigns", href: "/campaigns", icon: "layers" },
  { label: "Distribution", href: "/distribution", icon: "send" },
  { label: "Analytics", href: "/analytics", icon: "chart" },
  { label: "Settings", href: "/settings", icon: "cog" },
];

export function AppShell({ children }: { children: ReactNode }) {
  const [drawer, setDrawer] = useState(false);
  return (
    <div className="flex min-h-screen">
      {/* Desktop sidebar */}
      <aside className="sticky top-0 hidden h-screen w-60 shrink-0 flex-col border-r border-border-soft bg-surface/40 lg:flex">
        <SidebarContent />
      </aside>

      {/* Mobile drawer */}
      {drawer && (
        <div
          className="fixed inset-0 z-50 bg-black/60 backdrop-blur-sm lg:hidden"
          onClick={() => setDrawer(false)}
          role="presentation"
        >
          <aside
            className="h-full w-64 border-r border-border bg-surface"
            onClick={(e) => e.stopPropagation()}
          >
            <SidebarContent onNavigate={() => setDrawer(false)} />
          </aside>
        </div>
      )}

      <div className="flex min-w-0 flex-1 flex-col">
        <DashboardHeader onMenu={() => setDrawer(true)} />
        <main className="flex-1">{children}</main>
      </div>
    </div>
  );
}

function SidebarContent({ onNavigate }: { onNavigate?: () => void }) {
  const pathname = usePathname();
  return (
    <>
      <div className="flex items-center gap-2 px-5 py-4">
        <span
          aria-hidden
          className="grid h-8 w-8 place-items-center rounded-lg bg-gradient-to-br from-accent to-accent-2 text-sm font-bold text-[#06070a]"
        >
          U
        </span>
        <div className="leading-tight">
          <div className="font-display text-base font-semibold tracking-tight">
            UGScale
          </div>
          <div className="text-[11px] text-faint">Creator Network OS</div>
        </div>
      </div>

      <nav className="flex-1 space-y-1 px-3 py-2">
        {NAV.map((item) => {
          const active =
            item.href === "/"
              ? pathname === "/"
              : pathname.startsWith(item.href);
          return (
            <Link
              key={item.href}
              href={item.href}
              onClick={onNavigate}
              aria-current={active ? "page" : undefined}
              className={`flex items-center gap-3 rounded-xl px-3 py-2.5 text-sm transition ${
                active
                  ? "bg-accent/10 font-medium text-accent"
                  : "text-muted hover:bg-surface-2 hover:text-fg"
              }`}
            >
              <span className="shrink-0">{ICONS[item.icon]}</span>
              {item.label}
            </Link>
          );
        })}
      </nav>

      <div className="border-t border-border-soft p-3">
        <div className="rounded-xl border border-accent-2/30 bg-accent-2/5 p-3">
          <div className="text-xs font-semibold text-[#b3a7ff]">
            UGScale Pro
          </div>
          <p className="mt-1 text-[11px] leading-snug text-muted">
            Unlock unlimited personas, accounts, and platforms.
          </p>
          <Link href="/settings">
            <Button variant="primary" className="mt-2.5 w-full !py-2 text-xs">
              Upgrade
            </Button>
          </Link>
        </div>
      </div>
    </>
  );
}

function DashboardHeader({ onMenu }: { onMenu: () => void }) {
  return (
    <header className="sticky top-0 z-30 flex items-center justify-between gap-3 border-b border-border-soft bg-bg/70 px-4 py-3 backdrop-blur-xl sm:px-6">
      <div className="flex items-center gap-3">
        <button
          onClick={onMenu}
          aria-label="Open navigation"
          className="grid h-9 w-9 place-items-center rounded-lg border border-border text-muted lg:hidden"
        >
          ☰
        </button>
        <div className="hidden items-center gap-2 rounded-full border border-border bg-surface/60 px-3 py-1.5 sm:flex">
          <span className="h-2 w-2 rounded-full bg-emerald-400" aria-hidden />
          <span className="text-xs text-muted">
            Workspace ·{" "}
            <span className="font-medium text-fg">Founder Studio</span>
          </span>
        </div>
      </div>

      <div className="flex items-center gap-2">
        <button
          aria-label="Notifications"
          className="relative grid h-9 w-9 place-items-center rounded-lg border border-border text-muted transition hover:text-fg"
        >
          {ICONS.bell}
          <span className="absolute right-1.5 top-1.5 h-2 w-2 rounded-full bg-accent" />
        </button>
        <Link href="/settings" aria-label="Profile">
          <span className="grid h-9 w-9 place-items-center rounded-full bg-gradient-to-br from-accent to-accent-2 text-sm font-bold text-[#06070a]">
            S
          </span>
        </Link>
        <Link href="/settings" className="hidden sm:block">
          <Button variant="secondary" className="!py-2 text-xs">
            Upgrade
          </Button>
        </Link>
      </div>
    </header>
  );
}

// Minimal stroke icon set.
const ICONS = {
  grid: <Svg><rect x="3" y="3" width="7" height="7" rx="1.5" /><rect x="14" y="3" width="7" height="7" rx="1.5" /><rect x="3" y="14" width="7" height="7" rx="1.5" /><rect x="14" y="14" width="7" height="7" rx="1.5" /></Svg>,
  plus: <Svg><path d="M12 5v14M5 12h14" /></Svg>,
  users: <Svg><circle cx="9" cy="8" r="3.2" /><path d="M3.5 20a5.5 5.5 0 0111 0" /><path d="M16 5.5a3.2 3.2 0 010 6M17.5 20a5.5 5.5 0 00-3-4.9" /></Svg>,
  play: <Svg><rect x="3" y="4" width="18" height="16" rx="2.5" /><path d="M10 9l5 3-5 3z" fill="currentColor" /></Svg>,
  layers: <Svg><path d="M12 3l9 5-9 5-9-5 9-5z" /><path d="M3 13l9 5 9-5" /></Svg>,
  send: <Svg><path d="M21 3L10 14M21 3l-7 18-4-7-7-4 18-7z" /></Svg>,
  chart: <Svg><path d="M4 20V4M4 20h16M8 20v-6M12 20V9M16 20v-9" /></Svg>,
  cog: <Svg><circle cx="12" cy="12" r="3.2" /><path d="M12 2v3M12 19v3M2 12h3M19 12h3M5 5l2 2M17 17l2 2M19 5l-2 2M7 17l-2 2" /></Svg>,
  bell: <Svg><path d="M6 9a6 6 0 0112 0c0 5 2 6 2 6H4s2-1 2-6" /><path d="M10.5 20a2 2 0 003 0" /></Svg>,
};

function Svg({ children }: { children: ReactNode }) {
  return (
    <svg
      width="18"
      height="18"
      viewBox="0 0 24 24"
      fill="none"
      stroke="currentColor"
      strokeWidth="1.7"
      strokeLinecap="round"
      strokeLinejoin="round"
      aria-hidden
    >
      {children}
    </svg>
  );
}
