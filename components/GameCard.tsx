// GameCard — one game, used by /games, /search and /wishlist.
//
// The two things worth reading here:
//
//  1. COVER_SIZES. The browser picks which copy of an image to download before
//     any CSS has been applied, so it has to be told how wide the box will be.
//     Get this wrong and it downloads a far larger file than the box needs. The
//     value mirrors the breakpoints in globals.css exactly; change one and the
//     other has to change with it. ARCHITECTURE.md section 10 has the numbers.
//
//  2. width and height come from Strapi, not from guesses. Next.js uses them to
//     reserve the right space before the image arrives, so the page does not
//     jump as covers load.

import Image from "next/image";
import type { Game } from "../data/types";
import WishlistButton from "./WishlistButton";

type GameCardProps = {
  game: Game;
  priority?: boolean;
  // Supplied only on the wishlist, where the browser has asked the route handler.
  playersNow?: number | null;
};

// Matches .card-grid in globals.css: one column below 560px, two to 860px,
// three to 1160px, then four inside the 1200px shell, where a column is 273px
// and the card's 1px border leaves a 271px box.
export const COVER_SIZES = "(max-width: 559px) 92vw, (max-width: 859px) 46vw, (max-width: 1159px) 31vw, 271px";

function scoreClass(rating: number): string {
  if (rating >= 9) return "score-great";
  if (rating >= 8) return "score-good";
  if (rating >= 7) return "score-ok";
  return "score-mixed";
}

export default function GameCard({ game, priority = false, playersNow = null }: GameCardProps) {
  return (
    <article className="game-card">
      <div className="cover">
        {game.cover ? (
          <Image
            src={game.cover.src}
            width={game.cover.width}
            height={game.cover.height}
            alt={game.cover.alt}
            sizes={COVER_SIZES}
            style={{ width: "100%", height: "auto" }}
            priority={priority}
          />
        ) : (
          <div className="cover-empty">No cover</div>
        )}
        <span className={`score ${scoreClass(game.rating)}`}>{game.rating.toFixed(1)}</span>
      </div>
      <div className="card-body">
        <h3>{game.title}</h3>
        <p className="card-meta">
          <span>{game.year}</span>
          <span className="dot">{game.genres[0]}</span>
        </p>
        <div className="pills">
          {game.genres.slice(1).map((genre) => (
            <span key={genre} className="pill">
              {genre}
            </span>
          ))}
          {game.coop && <span className="pill pill-coop">Co-op</span>}
        </div>
        <p>{game.description}</p>
        {playersNow !== null && (
          <p className="card-meta">
            <span className="live-dot" aria-hidden="true" />
            <span>{playersNow.toLocaleString("en-CA")} playing now</span>
          </p>
        )}
        <WishlistButton slug={game.slug} />
      </div>
    </article>
  );
}
