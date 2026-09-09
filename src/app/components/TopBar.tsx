/**
 * Top bar — shell row 1. Never scrolls, so Notion sync state stays visible
 * from every section rather than disappearing up the page.
 */

import type { ReactNode } from "react";

interface Props {
  eyebrow: string;
  title: string;
  subtitle?: string;
  children?: ReactNode;
}

export function TopBar({ eyebrow, title, subtitle, children }: Props) {
  return (
    <header className="topbar">
      <div className="topbarTitle">
        <span className="eyebrow">{eyebrow}</span>
        <h1 dir="auto">{title}</h1>
        {subtitle ? <p>{subtitle}</p> : null}
      </div>
      {children}
    </header>
  );
}
