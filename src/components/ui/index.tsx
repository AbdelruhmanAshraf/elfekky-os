/**
 * Shared UI primitives.
 *
 * Deliberately small and presentational: they encode the design system from
 * `docs/UI_UX_DIRECTION.md` so features do not re-invent spacing, badge colour
 * or ARIA wiring. No data access, no Notion knowledge.
 */

import type { ReactNode } from "react";

/* ── Auto-direction text ──────────────────────────────────────────────
   Notion strings mix Arabic and English. `dir="auto"` lets each string
   resolve its own base direction from its first strong character, so an
   Arabic-first title keeps its trailing Latin punctuation in place. */

interface AutoTextProps {
  children: ReactNode;
  className?: string;
  as?: "span" | "div" | "strong" | "p";
}

export function AutoText({ children, className, as = "span" }: AutoTextProps) {
  const Tag = as;
  return (
    <Tag dir="auto" className={className ? `auto ${className}` : "auto"}>
      {children}
    </Tag>
  );
}

/* ── Badge ─────────────────────────────────────────────────────────────
   Colour is never the only signal: every badge carries text. */

export type BadgeTone = "neutral" | "accent" | "warn" | "danger" | "quiet";

interface BadgeProps {
  children: ReactNode;
  tone?: BadgeTone;
  upper?: boolean;
  title?: string;
}

export function Badge({ children, tone = "neutral", upper = false, title }: BadgeProps) {
  const tones: Record<BadgeTone, string> = {
    neutral: "",
    accent: " accent",
    warn: " warn",
    danger: " danger",
    quiet: " quiet",
  };
  return (
    <span className={`badge${tones[tone]}${upper ? " upper" : ""}`} title={title}>
      {children}
    </span>
  );
}

/* ── Progress bar ──────────────────────────────────────────────────────
   Fill is a CSS custom property consumed by `transform: scaleX()`, so the
   animation is composited rather than triggering layout each frame. */

interface ProgressProps {
  /** 0–100. */
  percent: number;
  label: string;
  thin?: boolean;
  neutral?: boolean;
}

export function Progress({ percent, label, thin = false, neutral = false }: ProgressProps) {
  const clamped = Math.min(100, Math.max(0, percent));
  /* A hair of fill so a real-but-tiny value is still visible. */
  const scale = clamped === 0 ? 0 : Math.max(clamped / 100, 0.006);

  return (
    <div
      className={`track${thin ? " thin" : ""}${neutral ? " neutral" : ""}`}
      role="progressbar"
      aria-valuenow={Math.round(clamped)}
      aria-valuemin={0}
      aria-valuemax={100}
      aria-label={label}
    >
      <i style={{ "--p": scale } as React.CSSProperties} />
    </div>
  );
}

/* ── Empty state ───────────────────────────────────────────────────────
   Always names the exact Notion property to change, so the state is
   actionable rather than decorative. */

interface EmptyProps {
  title: string;
  children: ReactNode;
}

export function Empty({ title, children }: EmptyProps) {
  return (
    <div className="empty">
      <strong>{title}</strong>
      <p>{children}</p>
    </div>
  );
}

/* ── Notice: fatal error vs non-fatal warning ─────────────────────────── */

interface NoticeProps {
  tone: "error" | "warn";
  title?: string;
  children: ReactNode;
  onRetry?: () => void;
  retryLabel?: string;
}

export function Notice({ tone, title, children, onRetry, retryLabel = "Try again" }: NoticeProps) {
  return (
    <div className={`notice ${tone}`} role={tone === "error" ? "alert" : "status"}>
      {title ? <strong>{title}</strong> : null}
      <p>{children}</p>
      {onRetry ? (
        <button type="button" onClick={onRetry}>
          {retryLabel}
        </button>
      ) : null}
    </div>
  );
}

/* ── Skeleton ──────────────────────────────────────────────────────────
   Geometry matches the real component so nothing shifts on load. */

export function Skeleton({ variant = "text" }: { variant?: "text" | "title" | "box" }) {
  const cls = variant === "box" ? "skBox" : variant === "title" ? "skTitle" : "skText";
  return <span className={`sk ${cls}`} aria-hidden="true" />;
}
