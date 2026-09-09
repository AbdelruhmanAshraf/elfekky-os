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
