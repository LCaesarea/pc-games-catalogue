// The release-calendar function. Used by / (static) and /new-releases (server-side);
// the difference between those two routes is when they call this, not what it returns.

import type { Release } from "./types";
import { fetchAllPages } from "./strapi";
import type { StrapiRelease } from "./strapi";
import { toRelease } from "./mapping";

// Sorted by date in Strapi so the calendar arrives in order and neither caller has
// to sort it again. Only 6 entries today, but fetchAllPages means it keeps working
// if the calendar ever grows past one page of 100.
export async function getReleases(): Promise<Release[]> {
  const entries = await fetchAllPages<StrapiRelease>("/api/releases?sort[0]=date");
  return entries.map(toRelease);
}
