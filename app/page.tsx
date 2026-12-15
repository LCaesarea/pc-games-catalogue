// / — the home page. Static, with an hourly rebuild schedule.
//
// It reads both collections in one Promise.all so the two requests overlap
// rather than queue. The release list here is the same data /new-releases shows
// server-side, which is what makes the pair the clearest demonstration of the
// two strategies: publish an edit in Strapi and /new-releases has it on the next
// reload, while this page keeps the old copy until the hour is up.

import Link from "next/link";
import ProducedAt from "../components/ProducedAt";
import ReleaseList from "../components/ReleaseList";
import { getGames, getGenres } from "../data/games";
import { getReleases } from "../data/releases";

// Static with a rebuild schedule. 3600 seconds is how out of date this page is
// allowed to be; ARCHITECTURE.md section 7 argues the number.
export const revalidate = 3600;

export default async function HomePage() {
  const [games, releases] = await Promise.all([getGames(), getReleases()]);
  const genres = getGenres(games);

  return (
    <>
      <section className="hero">
        <h1>Every PC game worth your weekend</h1>
        <p>
          An editor-curated catalogue of {games.length} games from the last ten years, with release
          dates, co-op support and how many people are in them right now.
        </p>
        <div className="hero-actions">
          <Link href="/games" className="button button-primary">
            Browse the catalogue
          </Link>
          <Link href="/now-playing" className="button button-ghost">
            See what is busy
          </Link>
        </div>
        <div className="stat-row">
          <div className="stat">
            <strong>{games.length}</strong>
            <span>Games</span>
          </div>
          <div className="stat">
            <strong>{genres.length}</strong>
            <span>Genres</span>
          </div>
          <div className="stat">
            <strong>{games.filter((game) => game.coop).length}</strong>
            <span>With co-op</span>
          </div>
          <div className="stat">
            <strong>{releases.length}</strong>
            <span>Tracked releases</span>
          </div>
        </div>
      </section>

      <ProducedAt strategy="static, rebuilt at most once an hour" time={new Date().toISOString()} />

      {/* The same releases appear on /new-releases, which is server-side. Editing
          one in Strapi changes that page on the next reload and this one only
          after the hour is up and somebody visits. */}
      <ReleaseList
        heading="On the release calendar"
        releases={releases.slice(0, 3)}
        emptyMessage="No releases tracked."
      />

      <p className="section">
        <Link href="/new-releases">See everything out now and coming up</Link>.
      </p>
    </>
  );
}
