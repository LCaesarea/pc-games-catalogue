// PlayerBoard — the /now-playing leaderboard.
//
// It takes two things that arrive separately: the games (from Strapi) and the
// counts (from the playercount service), and joins them on the slug. Neither
// system knows about the other — the service holds no catalogue and Strapi holds
// no counts — so this component is where the two meet.
//
// report.servedBy is printed on the page on purpose: it is the service copy that
// answered, and it is how the video shows three copies running and only one of
// them being used.

import Image from "next/image";
import type { Game, PlayerCountReport } from "../data/types";

type PlayerBoardProps = {
  games: Game[];
  report: PlayerCountReport;
};

// A fixed 56px box, so the browser can be told exactly that.
const THUMB_SIZES = "56px";

export default function PlayerBoard({ games, report }: PlayerBoardProps) {
  const bySlug = new Map(report.counts.map((count) => [count.slug, count]));

  const rows = games
    .map((game) => ({ game, playersNow: bySlug.get(game.slug)?.playersNow ?? null }))
    .sort((a, b) => (b.playersNow ?? -1) - (a.playersNow ?? -1));

  const busiest = rows[0]?.playersNow ?? 1;

  return (
    <>
      <p className="served-by">
        <span className="live-dot" aria-hidden="true" />
        Counted at {report.takenAt} by <code>{report.servedBy}</code>
      </p>
      <div className="board">
        {rows.map((row, index) => (
          <div className="board-row" key={row.game.slug}>
            <span className="board-rank">{index + 1}</span>
            <span className="board-thumb">
              {row.game.cover && (
                <Image
                  src={row.game.cover.src}
                  width={row.game.cover.width}
                  height={row.game.cover.height}
                  alt={row.game.cover.alt}
                  sizes={THUMB_SIZES}
                  style={{ width: "56px", height: "auto" }}
                  priority={index === 0}
                />
              )}
            </span>
            <span className="board-title">
              <strong>{row.game.title}</strong>
              <span className="board-bar">
                <i style={{ width: `${Math.max(2, ((row.playersNow ?? 0) / busiest) * 100)}%` }} />
              </span>
            </span>
            <span className="board-count">
              <strong>{row.playersNow === null ? "—" : row.playersNow.toLocaleString("en-CA")}</strong>
              <span>playing</span>
            </span>
          </div>
        ))}
      </div>
    </>
  );
}
