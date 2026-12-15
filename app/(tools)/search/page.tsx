// /search — static page, client-side filtering.
//
// The split matters. The catalogue is the same for every visitor, so the server
// fetches it once (at build, then at most hourly) and sends it down as props. Only
// the filtering is per visitor, and that happens in the browser inside SearchPanel.
//
// SearchPanel cannot fetch the catalogue itself: STRAPI_URL has no NEXT_PUBLIC_
// prefix, so it does not exist in browser code. That constraint is what decides
// the shape of this page — server component fetches, client component receives.

import PageHeader from "../../../components/PageHeader";
import ProducedAt from "../../../components/ProducedAt";
import SearchPanel from "../../../components/SearchPanel";
import { getGames, getGenres } from "../../../data/games";

// How out of date this page may be, in seconds. See ARCHITECTURE.md section 7.
export const revalidate = 3600;

export default async function SearchPage() {
  const games = await getGames();
  const genres = getGenres(games); // derived from the games, so no second request

  return (
    <>
      <PageHeader title="Search" intro="Filter the catalogue by title, genre or co-op support." />
      <ProducedAt strategy="static, rebuilt at most once an hour" time={new Date().toISOString()} />
      <SearchPanel games={games} genres={genres} />
    </>
  );
}
