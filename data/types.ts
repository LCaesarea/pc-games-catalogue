// types.ts — the application's own vocabulary.
//
// These are deliberately not Strapi's types or the service's types. A page says
// game.rating and count.playersNow; it never sees Strapi's attribute shape or the
// service's "peak24h". The mapping functions in mapping.ts are the border between
// the two vocabularies, which means a change to either back end is a change to one
// file rather than to every page.
export type Cover = {
  src: string; // full address, e.g. http://localhost:1337/uploads/hades_ab12.jpg
  width: number; // from Strapi, so next/image can reserve the space
  height: number;
  alt: string;
};

export type Game = {
  slug: string;
  title: string;
  year: number;
  genres: string[];
  coop: boolean;
  rating: number; // editor's score out of 10
  description: string;
  cover?: Cover;
};

export type Release = {
  id: string;
  title: string;
  date: string; // ISO date, YYYY-MM-DD
  note: string;
};

// How many people are playing a game right now. Comes from the playercount
// service, not from Strapi.
export type PlayerCount = {
  slug: string;
  playersNow: number | null; // null when the service could not read the slug
  peakToday: number | null;
};

// One answer from the service: the counts, which copy answered, and when.
export type PlayerCountReport = {
  counts: PlayerCount[];
  servedBy: string; // the service's instance, so the page can show which copy replied
  takenAt: string; // ISO timestamp
};
