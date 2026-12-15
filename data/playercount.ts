// The only place that knows the playercount service's address and the shape of
// its answers. Pages and components never see either.
import type { PlayerCountReport } from "./types";
import { toPlayerCountReport } from "./mapping";

const configured = process.env.PLAYERCOUNT_SERVICE_URL;

if (configured === undefined || configured === "") {
  throw new Error(
    "PLAYERCOUNT_SERVICE_URL is missing. Add PLAYERCOUNT_SERVICE_URL=http://localhost:4000 to .env.local, start the service with docker compose up -d, then restart this command.",
  );
}

// Exported so the route handler reads the address the same way this file does,
// instead of reaching for process.env a second time.
export const PLAYERCOUNT_SERVICE_URL: string = configured;

// Written from the real JSON of GET /players?slugs=hades,celeste — read off an
// actual answer, not guessed. These stay in this file: the moment a page knows
// the service calls a field "peak24h", moving to a different source of counts
// becomes a change to every page instead of a change to toPlayerCount.

export type ServicePlayerRow = {
  slug: string;
  now: number | null;
  peak24h: number | null;
};

export type ServicePlayersResponse = {
  players: ServicePlayerRow[];
  instance: string;
  servedAt: string;
};

// Asks the service and hands back its answer whole.
//
// Two callers, on purpose: getPlayerCounts below (for server components) and the
// route handler (for the browser). Both go through here so the address is built
// once, the status is checked once, and neither can drift from the other. The
// route handler returns this answer untouched, which is how `instance` reaches
// the browser without anything outside data/ reading the field.
export async function fetchPlayers(slugs: string[]): Promise<ServicePlayersResponse> {
  const address = `${PLAYERCOUNT_SERVICE_URL}/players?slugs=${encodeURIComponent(slugs.join(","))}`;

  let response: Response;
  try {
    response = await fetch(address);
  } catch {
    throw new Error(
      `Could not reach the playercount service at ${address}. Is it running? Start it with: docker compose up -d`,
    );
  }

  if (!response.ok) {
    throw new Error(
      `The playercount service failed: ${address} returned ${response.status} ${response.statusText}.`,
    );
  }

  return (await response.json()) as ServicePlayersResponse;
}

// The service takes at most 50 slugs in one request.
export const MAX_SLUGS = 50;

// What pages and components call. Returns the application's own types.
export async function getPlayerCounts(slugs: string[]): Promise<PlayerCountReport> {
  const body = await fetchPlayers(slugs.slice(0, MAX_SLUGS));
  return toPlayerCountReport(body);
}
