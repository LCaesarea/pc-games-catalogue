// /now-playing — the only route that reads both systems at once.
//
// Server-side, because the whole claim of the page is that the number is current.
// It asks Strapi for titles and covers and the playercount service for the
// counts, on every single request.
//
// This is also the route that fails when the service is stopped, by design: the
// rest of the site carries on, which is what makes the dependency visible in the
// demo rather than hidden.

import PageHeader from "../../components/PageHeader";
import ProducedAt from "../../components/ProducedAt";
import PlayerBoard from "../../components/PlayerBoard";
import { getGames } from "../../data/games";
import { getPlayerCounts } from "../../data/playercount";

// Server-side. The counts move every minute, so this page asks the service on
// every request. No revalidate line belongs here: force-dynamic discards it.
export const dynamic = "force-dynamic";

// The service answers at most 50 slugs per request, so the board covers the
// highest-rated games rather than all 300.
const BOARD_SIZE = 48;

export default async function NowPlayingPage() {
  const games = await getGames();
  const shortlist = [...games].sort((a, b) => b.rating - a.rating).slice(0, BOARD_SIZE);
  const report = await getPlayerCounts(shortlist.map((game) => game.slug));

  return (
    <>
      <PageHeader
        title="Now playing"
        intro={`The ${BOARD_SIZE} highest-rated games in the catalogue, ordered by how many people are in them right now.`}
      />
      <ProducedAt strategy="server-side, produced on every request" time={new Date().toISOString()} />
      <PlayerBoard games={shortlist} report={report} />
    </>
  );
}
