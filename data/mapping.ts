// mapping.ts — the border between what the back ends return and what the
// application uses.
//
// This is the only file in the project allowed to read a field of a Strapi or
// playercount response. Everything else works with the types in types.ts. If
// Strapi renames a field tomorrow, this is the file that changes.
import type { Game, PlayerCount, PlayerCountReport, Release } from "./types";
import { STRAPI_URL } from "./strapi";
import type { StrapiGame, StrapiRelease } from "./strapi";
import type { ServicePlayerRow, ServicePlayersResponse } from "./playercount";

export function toGame(entry: StrapiGame): Game {
  const game: Game = {
    slug: entry.slug,
    title: entry.title,
    year: entry.year,
    // Strapi stores the genres as one comma-separated text field.
    genres: entry.genres
      .split(",")
      .map((genre) => genre.trim())
      .filter((genre) => genre !== ""),
    coop: entry.coop,
    // Number() guards against a database that hands decimals back as strings.
    rating: Number(entry.rating),
    description: entry.description,
  };

  if (entry.cover !== null) {
    game.cover = {
      src: `${STRAPI_URL}${entry.cover.url}`,
      width: entry.cover.width,
      height: entry.cover.height,
      alt: entry.cover.alternativeText ?? `Cover art for ${entry.title}`,
    };
  }

  return game;
}

export function toRelease(entry: StrapiRelease): Release {
  return {
    id: entry.code, // Strapi reserves "id" for its own number, so the field is called "code" there
    title: entry.title,
    date: entry.date,
    note: entry.note,
  };
}

export function toPlayerCount(row: ServicePlayerRow): PlayerCount {
  return {
    slug: row.slug,
    // The service calls these "now" and "peak24h"; the application calls them
    // playersNow and peakToday. Renaming here is what keeps the service's field
    // names out of every page and component.
    playersNow: row.now,
    peakToday: row.peak24h,
  };
}

export function toPlayerCountReport(body: ServicePlayersResponse): PlayerCountReport {
  return {
    counts: body.players.map(toPlayerCount),
    servedBy: body.instance,
    takenAt: body.servedAt,
  };
}
