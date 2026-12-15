// SiteNav — the one navigation bar, rendered by the root layout on every route.
//
// Every link is next/link, which is what makes this a single-page application:
// clicking one fetches just the next screen's data and swaps it in, with no new
// HTML document request. The Network tab filtered to Doc proves it — one entry
// on first load, none after.
//
// It is a server component on purpose. Marking the current link would need
// usePathname, which would push the whole bar into the browser bundle for a
// cosmetic gain.

import Link from "next/link";

export default function SiteNav() {
  return (
    <nav className="site-nav">
      <div className="shell">
        <Link href="/" className="brand">
          <span className="brand-mark" aria-hidden="true">
            PCG
          </span>
          <span className="brand-name">
            Catalogue
            <span>PC Games</span>
          </span>
        </Link>
        <div className="nav-links">
          <Link href="/games">Games</Link>
          <Link href="/now-playing">Now playing</Link>
          <Link href="/new-releases">New releases</Link>
          <Link href="/search">Search</Link>
          <Link href="/wishlist">Wishlist</Link>
        </div>
      </div>
    </nav>
  );
}
