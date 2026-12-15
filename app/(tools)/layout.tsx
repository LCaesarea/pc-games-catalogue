// Nested layout for the (tools) route group.
//
// (tools) is in brackets, so it groups /search and /wishlist without appearing in
// either address — the routes stay /search and /wishlist, not /tools/search. The
// group exists so those two routes, and only those two, get this banner: both
// finish their work in the browser, so both are useless with JavaScript off.
//
// This layout sits inside app/layout.tsx, which still wraps every route.

import type { ReactNode } from "react";

type ToolsLayoutProps = {
  children: ReactNode;
};

export default function ToolsLayout({ children }: ToolsLayoutProps) {
  return (
    <section className="tools-layout">
      <p className="tools-banner">These tools run in your browser, so they need JavaScript.</p>
      {children}
    </section>
  );
}
