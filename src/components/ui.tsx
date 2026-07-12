"use client";

import {
  useEffect,
  useState,
  type ButtonHTMLAttributes,
  type CSSProperties,
  type ReactNode,
} from "react";
import { PLATFORM_META } from "@/lib/demo";
import type { Platform } from "@/lib/types";

// ---------- Button ----------
type Variant = "primary" | "secondary" | "ghost" | "danger";
const VARIANTS: Record<Variant, string> = {
  primary:
    "bg-accent text-[#06070a] font-semibold shadow-[0_0_28px_-10px_rgba(45,226,230,0.9)] hover:brightness-110",
  secondary:
    "border border-border bg-surface text-fg hover:border-accent/60",
  ghost: "text-muted hover:text-fg hover:bg-surface-2",
  danger: "border border-red-500/40 bg-red-500/10 text-red-300 hover:bg-red-500/20",
};

export function Button({
  variant = "primary",
  className = "",
  children,
  ...props
}: ButtonHTMLAttributes<HTMLButtonElement> & { variant?: Variant }) {
  return (
    <button
      className={`inline-flex items-center justify-center gap-2 rounded-xl px-4 py-2.5 text-sm transition disabled:cursor-not-allowed disabled:opacity-40 disabled:shadow-none ${VARIANTS[variant]} ${className}`}
      {...props}
    >
      {children}
    </button>
  );
}

// ---------- Card ----------
export function Card({
  className = "",
  children,
}: {
  className?: string;
  children: ReactNode;
}) {
  return (
    <div
      className={`rounded-2xl border border-border-soft bg-surface/50 ${className}`}
    >
      {children}
    </div>
  );
}

export function SectionEyebrow({ children }: { children: ReactNode }) {
  return (
    <span className="text-xs font-semibold uppercase tracking-[0.18em] text-accent">
      {children}
    </span>
  );
}

// ---------- Badge / ComplianceBadge ----------
type Tone = "accent" | "violet" | "positive" | "warn" | "danger" | "neutral" | "demo";
const TONES: Record<Tone, string> = {
  accent: "border-accent/40 bg-accent/10 text-accent",
  violet: "border-accent-2/40 bg-accent-2/10 text-[#b3a7ff]",
  positive: "border-emerald-500/40 bg-emerald-500/10 text-emerald-300",
  warn: "border-amber-500/40 bg-amber-500/10 text-amber-300",
  danger: "border-red-500/40 bg-red-500/10 text-red-300",
  neutral: "border-border bg-surface-2 text-muted",
  demo: "border-dashed border-border bg-transparent text-faint",
};

export function Badge({
  tone = "neutral",
  children,
  className = "",
}: {
  tone?: Tone;
  children: ReactNode;
  className?: string;
}) {
  return (
    <span
      className={`inline-flex items-center gap-1 rounded-full border px-2 py-0.5 text-[11px] font-medium leading-none ${TONES[tone]} ${className}`}
    >
      {children}
    </span>
  );
}

const BADGE_MAP: Record<string, Tone> = {
  Connected: "accent",
  Generated: "positive",
  "Commercial Use Approved": "positive",
  "Consent Verified": "positive",
  "Disclosure Ready": "accent",
  Processing: "warn",
  "Human Review Required": "warn",
  "Generation Failed": "danger",
  "Demo Persona": "demo",
  "Demo Preview": "demo",
};

export function ComplianceBadge({ label }: { label: string }) {
  return <Badge tone={BADGE_MAP[label] ?? "neutral"}>{label}</Badge>;
}

// ---------- Platform chip ----------
export function PlatformChip({
  platform,
  size = "sm",
}: {
  platform: Platform;
  size?: "sm" | "xs";
}) {
  const meta = PLATFORM_META[platform];
  const dim = size === "xs" ? "h-4 w-4 text-[9px]" : "h-5 w-5 text-[10px]";
  return (
    <span className="inline-flex items-center gap-1.5">
      <span
        className={`grid ${dim} place-items-center rounded-md font-bold text-[#06070a]`}
        style={{ background: meta.color }}
        aria-hidden
      >
        {meta.short}
      </span>
      {size === "sm" && (
        <span className="text-xs text-muted">{meta.label}</span>
      )}
    </span>
  );
}

// ---------- Avatar (gradient fallback) ----------
export function PersonaAvatar({
  avatarId,
  hue,
  name,
  className = "",
  rounded = "rounded-xl",
}: {
  avatarId: string;
  hue: number;
  name: string;
  className?: string;
  rounded?: string;
}) {
  const [failed, setFailed] = useState(false);
  if (failed) {
    const style: CSSProperties = {
      background: `linear-gradient(150deg, hsl(${hue} 68% 26%), hsl(${hue} 72% 13%))`,
    };
    return (
      <div
        style={style}
        className={`grid place-items-center ${rounded} ${className}`}
        aria-label={name}
      >
        <span
          className="font-display text-lg font-bold"
          style={{ color: `hsl(${hue} 90% 80%)` }}
        >
          {name.charAt(0)}
        </span>
      </div>
    );
  }
  return (
    // eslint-disable-next-line @next/next/no-img-element
    <img
      src={`/personas/${avatarId}.jpg`}
      alt={name}
      className={`object-cover ${rounded} ${className}`}
      onError={() => setFailed(true)}
    />
  );
}

// ---------- Spinner ----------
export function Spinner({ large }: { large?: boolean }) {
  return (
    <span
      className={`${large ? "h-6 w-6" : "h-4 w-4"} animate-spin-slow rounded-full border-2 border-fg/25 border-t-accent`}
      aria-hidden
    />
  );
}

// ---------- Sparkle ----------
export function Sparkle({ size = 16 }: { size?: number }) {
  return (
    <svg width={size} height={size} viewBox="0 0 24 24" fill="currentColor" aria-hidden>
      <path d="M12 2l1.9 5.8a5 5 0 003.3 3.3L23 12l-5.8 1.9a5 5 0 00-3.3 3.3L12 23l-1.9-5.8a5 5 0 00-3.3-3.3L1 12l5.8-1.9a5 5 0 003.3-3.3L12 2z" />
    </svg>
  );
}

// ---------- Modal ----------
export function Modal({
  open,
  onClose,
  title,
  children,
  footer,
  wide,
}: {
  open: boolean;
  onClose: () => void;
  title: ReactNode;
  children: ReactNode;
  footer?: ReactNode;
  wide?: boolean;
}) {
  useEffect(() => {
    if (!open) return;
    const onKey = (e: KeyboardEvent) => e.key === "Escape" && onClose();
    document.addEventListener("keydown", onKey);
    const prev = document.body.style.overflow;
    document.body.style.overflow = "hidden";
    return () => {
      document.removeEventListener("keydown", onKey);
      document.body.style.overflow = prev;
    };
  }, [open, onClose]);

  if (!open) return null;
  return (
    <div
      className="fixed inset-0 z-50 flex items-end justify-center bg-black/60 p-0 backdrop-blur-sm sm:items-center sm:p-6"
      onClick={onClose}
      role="presentation"
    >
      <div
        role="dialog"
        aria-modal="true"
        aria-label={typeof title === "string" ? title : "Dialog"}
        onClick={(e) => e.stopPropagation()}
        className={`flex max-h-[92vh] w-full flex-col overflow-hidden rounded-t-2xl border border-border bg-surface shadow-2xl sm:rounded-2xl ${wide ? "sm:max-w-3xl" : "sm:max-w-lg"}`}
      >
        <div className="flex items-center justify-between border-b border-border-soft px-5 py-4">
          <h3 className="font-display text-lg font-semibold">{title}</h3>
          <button
            onClick={onClose}
            aria-label="Close"
            className="grid h-8 w-8 place-items-center rounded-lg text-muted transition hover:bg-surface-2 hover:text-fg"
          >
            ✕
          </button>
        </div>
        <div className="min-h-0 flex-1 overflow-y-auto px-5 py-5">{children}</div>
        {footer && (
          <div className="flex flex-wrap justify-end gap-3 border-t border-border-soft px-5 py-4">
            {footer}
          </div>
        )}
      </div>
    </div>
  );
}

// ---------- Demo notice / empty / error ----------
export function DemoModeNotice({
  children,
  className = "",
}: {
  children?: ReactNode;
  className?: string;
}) {
  return (
    <div
      className={`flex items-start gap-3 rounded-xl border border-dashed border-accent-2/40 bg-accent-2/5 px-4 py-3 text-sm ${className}`}
    >
      <span className="mt-0.5 grid h-5 w-5 shrink-0 place-items-center rounded-full bg-accent-2/20 text-[11px] font-bold text-[#b3a7ff]">
        i
      </span>
      <p className="text-muted">
        {children ?? (
          <>
            <span className="font-semibold text-[#b3a7ff]">Demo Mode.</span> Some
            features are shown as a product preview and are simulated.
          </>
        )}
      </p>
    </div>
  );
}

export function EmptyState({
  icon,
  title,
  description,
  action,
}: {
  icon?: ReactNode;
  title: string;
  description: string;
  action?: ReactNode;
}) {
  return (
    <div className="flex flex-col items-center justify-center rounded-2xl border border-dashed border-border px-6 py-16 text-center">
      {icon && (
        <div className="mb-4 grid h-14 w-14 place-items-center rounded-2xl bg-accent/10 text-accent">
          {icon}
        </div>
      )}
      <h3 className="font-display text-lg font-semibold">{title}</h3>
      <p className="mt-2 max-w-sm text-sm text-muted">{description}</p>
      {action && <div className="mt-5">{action}</div>}
    </div>
  );
}

export function ErrorState({
  title = "Something went wrong",
  message,
  onRetry,
}: {
  title?: string;
  message: string;
  onRetry?: () => void;
}) {
  return (
    <div className="rounded-2xl border border-red-500/40 bg-red-500/10 px-5 py-4">
      <div className="flex items-center gap-2 text-sm font-semibold text-red-300">
        <span aria-hidden>⚠</span> {title}
      </div>
      <p className="mt-1 text-sm text-red-200/80">{message}</p>
      {onRetry && (
        <button
          onClick={onRetry}
          className="mt-3 text-sm font-medium text-red-200 underline underline-offset-4"
        >
          Try again
        </button>
      )}
    </div>
  );
}
