// /games — the whole catalogue. Static, with an hourly rebuild schedule.
//
// 300 cards of prerendered HTML, so the page is as fast as a file. The cost is
// that a game published in Strapi is not visible here until the schedule runs;
// that is the deal ARCHITECTURE.md section 7 argues for.

import PageHeader from "../../components/PageHeader";
import ProducedAt from "../../components/ProducedAt";
import GameCard from "../../components/GameCard";
import { getGames } from "../../data/games";

// Static with a rebuild schedule: a game published in Strapi appears within the
// hour, with nobody running npm run build. Section 7 of ARCHITECTURE.md argues 3600.
export const revalidate = 3600;

export default async function GamesPage() {
  const games = await getGames();

  return (
    <>
      <PageHeader title="Games" intro={`All ${games.length} games in the catalogue, A to Z.`} />
      <ProducedAt strategy="static, rebuilt at most once an hour" time={new Date().toISOString()} />
      <div className="card-grid">
        {games.map((game, index) => (
          // The first cover is the largest image above the fold, so it is loaded eagerly.
          <GameCard key={game.slug} game={game} priority={index === 0} />
        ))}
      </div>
    </>
  );
}
