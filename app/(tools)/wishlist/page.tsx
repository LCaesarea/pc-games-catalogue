// /wishlist — static page, browser-side selection.
//
// Same shape as /search: the server fetches all 300 games and passes them down,
// because the catalogue is identical for everyone. Which of them this visitor
// saved is known only to their browser, so WishlistPanel picks from the list
// using localStorage after the page loads.
//
// That is why View Source on this route shows "Loading your wishlist…" and not
// the saved games: the server genuinely does not know what to put there.

import PageHeader from "../../../components/PageHeader";
import ProducedAt from "../../../components/ProducedAt";
import WishlistPanel from "../../../components/WishlistPanel";
import { getGames } from "../../../data/games";

// How out of date this page may be, in seconds. See ARCHITECTURE.md section 7.
export const revalidate = 3600;

export default async function WishlistPage() {
  const games = await getGames();

  return (
    <>
      <PageHeader title="Wishlist" intro="Games you saved in this browser." />
      <ProducedAt strategy="static, rebuilt at most once an hour" time={new Date().toISOString()} />
      <WishlistPanel games={games} />
    </>
  );
}
