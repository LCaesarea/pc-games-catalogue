"use client";
// WishlistPanel — /wishlist.
//
// Two browser-only jobs happen here, and they are different in kind:
//
//  - which games are saved comes from localStorage (useWishlist)
//  - how many people are playing them comes from this site's own route handler
//    (useLiveCounts), re-asked every 30 seconds
//
// The second is the only place in the application where the browser fetches our
// API. Server code never does: it calls the service directly through data/. A
// page that fetched its own site during npm run build would be asking a server
// that is not running yet.
// Needs the browser twice over: localStorage holds this visitor's saved games,
// and the live counts come from this site's route handler after the page loads.
import GameCard from "./GameCard";
import type { Game } from "../data/types";
import { useWishlist } from "../lib/useWishlist";
import { useLiveCounts } from "../lib/useLiveCounts";

type WishlistPanelProps = {
  games: Game[];
};

export default function WishlistPanel({ games }: WishlistPanelProps) {
  const { slugs } = useWishlist();
  const saved = slugs === null ? [] : games.filter((game) => slugs.includes(game.slug));
  const live = useLiveCounts(saved.map((game) => game.slug));

  if (slugs === null) {
    return <p className="notice">Loading your wishlist…</p>;
  }

  if (saved.length === 0) {
    return <p className="notice">Your wishlist is empty. Save games from the Games page.</p>;
  }

  return (
    <>
      <p className="served-by">
        <span className="live-dot" aria-hidden="true" />
        {live.failed
          ? "Player counts are unavailable — the playercount service is not answering."
          : live.servedBy === null
            ? "Asking for player counts…"
            : `Player counts from ${live.servedBy}, refreshed every 30 seconds`}
      </p>
      <div className="card-grid">
        {saved.map((game, index) => (
          <GameCard
            key={game.slug}
            game={game}
            priority={index === 0}
            playersNow={live.counts[game.slug] ?? null}
          />
        ))}
      </div>
    </>
  );
}
