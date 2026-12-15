// The game functions the pages call. Nothing here knows Strapi's address or its
// field names: fetchAllPages handles the first, toGame the second.

import type { Game } from "./types";
import { fetchAllPages } from "./strapi";
import type { StrapiGame } from "./strapi";
import { toGame } from "./mapping";

// populate=cover is required: Strapi leaves media fields out of a response unless
// asked for them, so without it every game would arrive with no image.
//
// sort[0]=slug is not about the order on screen — it is about paging. 300 games
// arrive in three requests of 100, and without a sort Strapi gives no guarantee
// that page 2 continues where page 1 stopped, so an entry could be missed or
// repeated. The A to Z order readers see is applied below, after all three pages
// are in hand.
export async function getGames(): Promise<Game[]> {
  const entries = await fetchAllPages<StrapiGame>("/api/games?populate=cover&sort[0]=slug");
  return entries.map(toGame).sort((a, b) => a.title.localeCompare(b.title));
}

// The genre list for the search filter. Derived from games already fetched rather
// than asked of Strapi separately, so /search still makes one trip.
export function getGenres(games: Game[]): string[] {
  return [...new Set(games.flatMap((game) => game.genres))].sort((a, b) => a.localeCompare(b));
}
