// Root layout — wraps every route, including the ones in the (tools) group.
//
// Anything here renders once per page load and surrounds everything else: the
// <html> and <body> elements, the global stylesheet, and the navigation bar. The
// route's own content arrives as children.

import type { ReactNode } from "react";
import type { Metadata } from "next";
import "./globals.css";
import SiteNav from "../components/SiteNav";

export const metadata: Metadata = {
  title: "PC Games Catalogue",
  description: "A small catalogue of PC games from the last ten years.",
};

type RootLayoutProps = {
  children: ReactNode;
};

export default function RootLayout({ children }: RootLayoutProps) {
  return (
    <html lang="en">
      {/* Set here rather than in globals.css: every rule in that file is scoped
          under .pcg, and a rule on body would break that. */}
      <body style={{ margin: 0, background: "#0c0e13" }}>
        <div className="pcg">
          <SiteNav />
          <main className="main">
            <div className="shell">{children}</div>
          </main>
        </div>
      </body>
    </html>
  );
}
