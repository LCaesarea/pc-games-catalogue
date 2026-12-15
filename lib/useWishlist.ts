// useWishlist — reads and writes the saved-games list in localStorage.
//
// useSyncExternalStore is used rather than useState because localStorage is
// shared state outside React: two GameCards and the WishlistPanel all read the
// same list, and a change in one has to reach the others. The custom event does
// that within the tab; the storage event covers other tabs.
//
// The important detail for the rest of the application: slugs is null on the
// server and on the very first browser render, and only becomes an array once
// localStorage has been read. Components use that null to show a loading state
// instead of briefly rendering an empty wishlist that is not empty.

import { useMemo, useSyncExternalStore } from "react";

const KEY = "pc-games-wishlist";
const EVENT = "wishlist-changed";

function subscribe(callback: () => void): () => void {
  window.addEventListener("storage", callback);
  window.addEventListener(EVENT, callback);
  return () => {
    window.removeEventListener("storage", callback);
    window.removeEventListener(EVENT, callback);
  };
}

function readRaw(): string {
  try {
    return window.localStorage.getItem(KEY) ?? "[]";
  } catch {
    return "[]";
  }
}

function readServer(): string | null {
  return null;
}

function parse(raw: string | null): string[] | null {
  if (raw === null) return null;
  try {
    const value: unknown = JSON.parse(raw);
    return Array.isArray(value)
      ? value.filter((item): item is string => typeof item === "string")
      : [];
  } catch {
    return [];
  }
}

// slugs is null on the server and during the first render in the browser.
export function useWishlist() {
  const raw = useSyncExternalStore<string | null>(subscribe, readRaw, readServer);
  const slugs = useMemo(() => parse(raw), [raw]);

  function toggle(slug: string): void {
    const current = parse(readRaw()) ?? [];
    const next = current.includes(slug)
      ? current.filter((item) => item !== slug)
      : [...current, slug];
    try {
      window.localStorage.setItem(KEY, JSON.stringify(next));
    } catch {
      // Storage is unavailable (private mode or blocked), so the save is skipped.
    }
    window.dispatchEvent(new Event(EVENT));
  }

  return { slugs, toggle };
}
