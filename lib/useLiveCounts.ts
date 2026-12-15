// useLiveCounts — keeps player counts fresh while the page is open.
//
// Calls /api/playercount, our own route handler, never the service directly: the
// service's address has no NEXT_PUBLIC_ prefix, so browser code cannot read it,
// and keeping the service unreachable from the public internet is the point.
//
// Failures are deliberately quiet. If the service is down the hook reports
// failed: true and the page shows a dash beside each game, rather than the whole
// wishlist breaking over a number.

import { useEffect, useState } from "react";

// Asks this site's own route handler for player counts and keeps asking while
// the page is open. The browser does this, not the server: the setting that
// holds the service's address is not a NEXT_PUBLIC_ one, so client code cannot
// read it, and a server component fetching this site would fail the build.
const POLL_MS = 30000;

export type LiveCounts = {
  counts: Record<string, number | null>;
  servedBy: string | null;
  failed: boolean;
};

type Answer = {
  players?: { slug: string; now: number | null }[];
  instance?: string;
};

export function useLiveCounts(slugs: string[]): LiveCounts {
  const key = slugs.join(",");
  const [state, setState] = useState<LiveCounts>({ counts: {}, servedBy: null, failed: false });

  useEffect(() => {
    // Nothing saved yet, so there is nothing to ask about. Whatever is in state
    // belongs to slugs that are no longer on screen, so it is never rendered.
    if (key === "") return;

    let active = true;

    async function ask(): Promise<void> {
      try {
        const response = await fetch(`/api/playercount?slugs=${encodeURIComponent(key)}`);
        if (!response.ok) throw new Error(String(response.status));
        const body = (await response.json()) as Answer;
        if (!active) return;
        const counts: Record<string, number | null> = {};
        for (const row of body.players ?? []) counts[row.slug] = row.now;
        setState({ counts, servedBy: body.instance ?? null, failed: false });
      } catch {
        if (active) setState((previous) => ({ ...previous, failed: true }));
      }
    }

    void ask();
    const timer = window.setInterval(() => void ask(), POLL_MS);
    return () => {
      active = false;
      window.clearInterval(timer);
    };
  }, [key]);

  return state;
}
