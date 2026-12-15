# ARCHITECTURE.md

## 1. Group 10

| Name | Student number |
|---|---|
| Ackeem Thomas | 100807236 |

A group of one: I built and presented all of it.

## 2. Application

A catalogue of 300 PC games from the last ten years, for players deciding what to play next. Each game has a title, release year, genre tags, whether it supports co-op, a short description, an editor's rating out of ten and a cover image. A separate release calendar tracks what is out now and what is coming. The catalogue lives in Strapi, which I edit a few times a month. One thing on the site does not come from Strapi: how many people are playing each game right now. That changes every minute, so it comes from `playercount`, a small service of my own in a third container.

## 3. Route Map

| Route | What it shows | Strategy | Revalidate | Asks Strapi | Asks my service | Proven by |
|---|---|---|---|---|---|---|
| `/` | Hero, catalogue totals and the three nearest releases | Static | 3600 (prints as `1h`) | At build, then at most once an hour on the first visit after the window | Never | Produced-at does not move on reload; `x-nextjs-cache: HIT`, then `STALE` on the first reload after the hour |
| `/games` | All 300 games, A to Z, with covers | Static | 3600 (prints as `1h`) | At build, then at most once an hour on the first visit after the window | Never | Produced-at does not move on reload; Strapi's terminal prints nothing while reloading |
| `/search` | Filter the catalogue by title, genre or co-op | Static | 3600 (prints as `1h`) | At build, then at most once an hour on the first visit after the window | Never | Produced-at does not move; View Source contains the games; typing filters with no request |
| `/wishlist` | The games this visitor saved, with live player counts | Static | 3600 (prints as `1h`) | At build, then at most once an hour on the first visit after the window | Never on the server. The browser calls `/api/playercount` every 30 s | Produced-at does not move; View Source shows "Loading your wishlist…"; the Network tab shows the browser's own calls |
| `/new-releases` | Out now and coming up, against today's date | Server-side | – | On every request | Never | Produced-at changes on every reload; Strapi prints one `GET /api/releases` per reload |
| `/now-playing` | The 48 highest-rated games ranked by players right now | Server-side | – | On every request, for titles and covers | On every request | Produced-at changes on every reload; the counts move; the page names the `instance` that answered |
| `/api/playercount` | Route handler: the service's JSON for a list of slugs | Route handler | – | Never | On every call that misses its cache window | `curl` shows `cache-control: public, max-age=15, s-maxage=30` and an `instance` in the body |

Route table printed by `npm run build` on the tagged commit:

```
Route (app)           Revalidate  Expire
┌ ○ /                         1h      1y
├ ○ /_not-found
├ ƒ /api/playercount
├ ○ /games                    1h      1y
├ ƒ /new-releases
├ ƒ /now-playing
├ ○ /search                   1h      1y
└ ○ /wishlist                 1h      1y


○  (Static)   prerendered as static content
ƒ  (Dynamic)  server-rendered on demand
```

Navigation model: single-page application. Every link between routes uses `<Link>` from `next/link`, with no exceptions.

## 4. Changes Since Report 3

| What Report 3 said | What I built | Why it changed |
|---|---|---|
| The setting is `PLAYERS_URL`. | `PLAYERCOUNT_SERVICE_URL`. | Assignment 3 requires the form `<NAME>_SERVICE_URL`, and the name should be the service's. |
| The route handler lives at `/api/players`. | `/api/playercount`, in `app/api/playercount/route.ts`. | Assignment 3 requires `app/api/<name>/route.ts`, and the service is called `playercount`. |
| `data/players.ts` holds the page-facing function. | `data/playercount.ts` holds the address, the response types and `getPlayerCounts()`. | Assignment 3 asks for the function to live in a file named after the service. One file, not two. |
| A new `components/PlayerCount.tsx` renders one count. | The count renders inside `GameCard`, and a new `components/PlayerBoard.tsx` renders the `/now-playing` leaderboard. | A component that renders one number earned nothing on its own. The board, which Report 3 did not foresee, is what `/now-playing` actually needed. |
| Nothing about the look of the site. | The whole interface was redesigned: a dark theme, a card grid with cover art, a leaderboard, rating chips and genre pills. `app/globals.css`, `app/layout.tsx`, `SiteNav`, `ReleaseList` and `SearchPanel` all changed for that reason alone. | The catalogue had to look like something a player would use. Every rule is still scoped under `.pcg`, and the navigation model is unchanged. |
| Covers as they were in Assignment 2 (480 × 640). | Covers regenerated as original 600 × 900 artwork. | The flat placeholders undercut the redesign. They are generated art, not any real game's cover. It moves the image measurement in Section 10, so both the before and after figures were taken against this same artwork. |
| The transferred cover would fall about a quarter, from 8.3 KB to 6.0 KB. | It fell 58%, from 27.5 KB to 11.6 KB. | The direction was right and the mechanism was exactly as predicted. The magnitude is larger because the covers are taller now, so the 640-wide file the old `sizes` forced is heavier than it was in Report 3. |
| The route table would print `3600`. | It prints `1h`. | Corrected after the Report 3 feedback. The Revalidate column converts the number to a duration, so the figure in the build output never matches the one in the source. Section 3 now records both. |
| Section 5 argued against the `100vw` branch without saying what replaces it. | Section 10 names the replacement string in full and gives the CSS box each branch describes. | Corrected after the same feedback. An argument against a value is not a plan until the new value is written down. |
| A slug the service does not know comes back as `null`. | A slug the service cannot *read* comes back as `null`. | The service holds no catalogue — it computes a count from any well-formed slug — so "does not know" could only mean a slug it cannot parse. Keeping the catalogue out of the service is what lets a fourth copy be added with no answer changing. |

## 5. Content Model and Service Contract

The Strapi content types are unchanged from Assignment 2: **Game** (`slug`, `title`, `year`, `genres`, `coop`, `rating`, `description`, `cover`) with 300 published entries, and **Release** (`code`, `title`, `date`, `note`) with 6 published entries. The Public role still has `find` and `findOne` only, for both.

**The service.** `playercount`, in `services/playercount/`, listening on port 4000 inside its container. It owns how many people are playing each game right now and that game's 24-hour peak. That does not belong in Strapi: the number changes every minute, nobody authors or reviews it, and there is nothing to draft, publish or unpublish. Publishing it through Strapi would mean 300 published updates a minute, each creating a revision, and a static page would still show whatever value existed when it was built.

| Address | Query parameters | Example answer | Status codes |
|---|---|---|---|
| `GET /health` | None | `{"status":"ok","service":"playercount","instance":"7b3f0c1a4e55","uptimeSeconds":812}` | 200 |
| `GET /players` | `slugs` — required, slugs separated by commas, at most 50 | `{"players":[{"slug":"hades","now":877,"peak24h":1786}],"instance":"7b3f0c1a4e55","servedAt":"2026-12-06T06:31:35.717Z"}` | **200** with the list. **400** when `slugs` is missing or empty, or holds more than 50, with a body naming the parameter and giving an example. A slug the service cannot read comes back inside a 200 with `"now": null`, so one bad slug does not cost the other 49. |

Every successful answer carries `instance`, set from `os.hostname()`. Inside a container that is the container's id, so each of the three copies reports a different value.

## 6. Integration

| `data/` function | Signature | Mapping function | Routes that call it |
|---|---|---|---|
| `getGames` | `(): Promise<Game[]>` | `toGame` | `/`, `/games`, `/search`, `/wishlist`, `/now-playing` |
| `getGenres` | `(games: Game[]): string[]` | — | `/`, `/search` |
| `getReleases` | `(): Promise<Release[]>` | `toRelease` | `/`, `/new-releases` |
| `getPlayerCounts` | `(slugs: string[]): Promise<PlayerCountReport>` | `toPlayerCount`, `toPlayerCountReport` | `/now-playing` |
| `fetchPlayers` | `(slugs: string[]): Promise<ServicePlayersResponse>` | — (the handler passes the answer through whole) | `app/api/playercount/route.ts` |

`data/playercount.ts` is the only file that knows the service's address. It reads `PLAYERCOUNT_SERVICE_URL` from `.env.local`, throws a named error when it is missing — no fallback address — and exports the value so the route handler reads it the same way instead of reaching for `process.env` a second time. Every `fetch` is called with the address only, checks `response.ok`, and throws naming the address and the status. `toPlayerCount` renames the service's `now` and `peak24h` to `playersNow` and `peakToday`, which is what keeps the service's field names out of every page and component.

**The route handler.** `app/api/playercount/route.ts`, at `/api/playercount`, taking the same `slugs` parameter and passing it to the service. It answers:

- **200** with the service's JSON, `instance` included, and `Cache-Control: public, max-age=15, s-maxage=30`.
- **400** when `slugs` is missing, answered here without troubling the service, with `Cache-Control: no-store`.
- **503** when the service cannot be reached, with a body naming the problem and `Cache-Control: no-store`, so nothing caches an outage.

The browser is what calls it: `WishlistPanel` polls it every 30 seconds for the games this visitor saved, since only the browser knows which those are. No page or server component on this site fetches this site.


| File | Changed for | What changed |
|---|---|---|
| `app/api/playercount/route.ts` | the service | New. The browser's door to `playercount`, with the chosen `Cache-Control` label and the 400 and 503 answers. |
| `app/now-playing/page.tsx` | the service | New. Server-side route; asks Strapi for the 48 highest-rated games and the service for their counts. |
| `components/PlayerBoard.tsx` | the service | New. Renders the leaderboard, the relative bars and the `instance` that answered. |
| `components/WishlistPanel.tsx` | the service | Polls `/api/playercount` through `useLiveCounts` and shows a live count on each saved game. Also restyled. |
| `app/page.tsx` | the schedule, and the redesign | Gained `export const revalidate = 3600`, and the hero and totals block. |
| `app/games/page.tsx` | the schedule | Gained `export const revalidate = 3600`; the heading now states the count. |
| `app/(tools)/search/page.tsx` | the schedule | Gained `export const revalidate = 3600` and the reworded Produced-at line. |
| `app/(tools)/wishlist/page.tsx` | the schedule | The same two changes. |
| `components/GameCard.tsx` | `sizes` and `priority`, and the redesign | `sizes` now matches the CSS box (Section 10). Gained the rating chip, genre pills, the cover frame and an optional live count. |
| `app/globals.css` | the redesign | Rewritten: dark theme, the card grid whose breakpoints `sizes` describes, the leaderboard, the toolbar, chips and pills. Still entirely scoped under `.pcg`. |
| `app/layout.tsx` | the redesign | Added the centred `.shell` wrapper, and the body background and margin as inline style, because a rule on `body` would break the `.pcg` scoping. |
| `components/SiteNav.tsx` | the redesign | A brand mark and pill links, plus the `/now-playing` link. Still `next/link` only. |
| `components/ReleaseList.tsx` | the redesign | Rows with a month-and-day badge instead of a plain list. |
| `components/SearchPanel.tsx` | the redesign | The filters became a toolbar; the result count moved out of the grid. |
| `app/(tools)/layout.tsx` | comments | Explains why the folder name is in brackets and why only these two routes get the banner. No behaviour change. |
| `app/new-releases/page.tsx` | comments | Explains why it cannot be static and why `revalidate` must never sit beside `force-dynamic`. No behaviour change. |
| `components/PageHeader.tsx` | comments | A header comment only. |
| `components/ProducedAt.tsx` | comments | Explains what the line proves on a static route versus a server-side one. No behaviour change. |
| `components/WishlistButton.tsx` | comments | Explains why it is a client component and why it starts disabled. No behaviour change. |

Nineteen files, but only eleven of them changed behaviour: five for the service and the schedule, one for `sizes`, five for the redesign. The other eight gained explanatory comments and nothing else, which is why their line counts are small.

Report 3 predicted eight of the behavioural changes. It named `components/PlayerCount.tsx`, which I did not build, and did not foresee `components/PlayerBoard.tsx` or any of the files that changed for the redesign. Section 4 records both.

## 7. Rendering Schedules

`export const revalidate = 3600` on `/`, `/games`, `/search` and `/wishlist`. The number is how out of date those pages are allowed to be. The catalogue changes a few times a month and the release calendar weekly, so most hours contain no change at all; what a reader loses from an hour-old page is a game I published in the last hour, which is nothing they act on. 60 would rebuild unchanged pages hundreds of times a day for no gain. 86400 would mean publishing on Monday morning and not seeing it until Tuesday, slower than my own editing. The route table prints `1h` for exactly those four routes.

A schedule is not a timer: nothing happens at 3600 seconds unless somebody arrives. The first visitor after the window is served the stale copy and starts the rebuild behind them — their response header reads `x-nextjs-cache: STALE` — and the reload after that reads `HIT` and shows the new content. The visitor who triggers the rebuild is never the one who sees it.

No route of mine asks the service during `npm run build`. Both routes that use it are `force-dynamic`, so the build never needs `playercount` running — only Strapi.

| Route | If Strapi is stopped | If my service is stopped |
|---|---|---|
| `/` | The build fails on the first static route. A site already running keeps serving the last copy it made, and the hourly rebuild quietly fails. | Nothing. |
| `/games` | The same. | Nothing. |
| `/search` | The same. | Nothing. |
| `/wishlist` | The same. | The page and the saved games still render; each live count shows a dash and the panel says the counts are unavailable. |
| `/new-releases` | The build succeeds. Every visitor gets an error page. | Nothing. |
| `/now-playing` | The build succeeds. Every visitor gets an error page. | The build succeeds. Every visitor gets an error page. |
| `/api/playercount` | Nothing. | Every caller gets a 503 with a body naming the problem. |

## 8. Cache-Control Labels

Measured from `npm start` on the tagged commit, in the DevTools Network tab under Response Headers.

| Request | Cache-Control | Notes |
|---|---|---|
| `/` | `s-maxage=3600, stale-while-revalidate=31532400` | `x-nextjs-cache: HIT` |
| `/games` | `s-maxage=3600, stale-while-revalidate=31532400` | `x-nextjs-cache: HIT` |
| `/search` | `s-maxage=3600, stale-while-revalidate=31532400` | `x-nextjs-cache: HIT` |
| `/wishlist` | `s-maxage=3600, stale-while-revalidate=31532400` | `x-nextjs-cache: HIT` |
| `/new-releases` | `private, no-cache, no-store, max-age=0, must-revalidate` | no `x-nextjs-cache` header |
| `/now-playing` | `private, no-cache, no-store, max-age=0, must-revalidate` | no `x-nextjs-cache` header |
| `/api/playercount?slugs=…` (200) | `public, max-age=15, s-maxage=30` | the value I chose |
| `/api/playercount` (400) | `no-store` | |
| `/api/playercount` (503, service stopped) | `no-store` | |
| `/_next/static/chunks/*.css` | `public, max-age=31536000, immutable` | the filename carries a content hash |

**The value I chose, and why.** `public, max-age=15, s-maxage=30`. A player count is worth having for about a minute. Fifteen seconds in the visitor's own browser costs no accuracy worth caring about and stops a wishlist left open in a tab from asking again and again. Thirty seconds in a shared cache lets one stored answer serve everybody asking about the same slug list. Both failure answers are `no-store`, because a cached 503 would keep reporting an outage after the service came back.

**What the `s` in `s-maxage` stands for.** Shared. It applies only to caches that serve many people — a CDN or a proxy — and is ignored by the browser's own private cache, which obeys `max-age`. That is why the two numbers can differ: one visitor's browser holds a copy for 15 seconds, a shared cache holds it for 30 because it is answering many people with it.

**Why the scheduled routes' `s-maxage` is 3600.** I did not choose it. Next.js sets `s-maxage` to the `revalidate` value, so a shared cache stops serving its copy at exactly the moment the page itself becomes eligible for a rebuild. `stale-while-revalidate=31532400` is the remainder of the default one-year expiry, which is the cache's permission to serve the old copy while a fresh one is fetched.

**The label did not change the route table.** I built with the three `Cache-Control` headers removed and again with them in place, and diffed the two route tables: identical, line for line.

## 9. Scaling, CDN and Serverless

```powershell
PS D:\semester 5\pc-games-catalogue-a3> docker compose up -d --scale playercount=3
[+] up 5/5
 ✔ Container pc-games-catalogue-a3-playercount-1 Running                                                                                                                                      0.0s
 ✔ Container strapi                              Running                                                                                                                                      0.0s
 ✔ Container strapiDB                            Healthy                                                                                                                                      0.2s
 ✔ Container pc-games-catalogue-a3-playercount-3 Started                                                                                                                                      0.8s
 ✔ Container pc-games-catalogue-a3-playercount-2 Started
docker compose up -d --scale playercount=1
[+] up 5/5
 ✔ Container strapi                              Running                                                                                                                                      0.0s
 ✔ Container strapiDB                            Healthy                                                                                                                                      3.5s
 ✔ Container pc-games-catalogue-a3-playercount-1 Running                                                                                                                                      0.0s
 ✔ Container pc-games-catalogue-a3-playercount-2 Removed                                                                                                                                      3.5s
 ✔ Container pc-games-catalogue-a3-playercount-3 Removed  
```

The three `instance` values I saw: `[ Container pc-games-catalogue-a3-playercount-1]`, `[Container pc-games-catalogue-a3-playercount-2]`, `[pc-games-catalogue-a3-playercount-3]`. 

**Which copy the site uses, and the line that decides.** `PLAYERCOUNT_SERVICE_URL=http://localhost:4000` in `.env.local`. It names one address, so every request from the site goes to whichever copy Docker gave port 4000. The other two sit idle, reachable only if I open 4001 or 4002 myself.

**Is the service stateless?** Yes, deliberately. A count is derived from the slug and the current minute through a seeded function, so every copy computes the same number for the same minute without sharing any storage, and the service keeps no catalogue of its own. A fourth copy could be added and no answer would change. The obvious alternative — holding a counter in memory and nudging it per request — would have made the three copies drift apart within minutes, so a visitor pressing refresh would watch the number jump as their requests landed on different copies.

**The missing piece.** Nothing spreads requests across the three copies. That would be a load balancer in front of them — nginx, Traefik, or Compose's own round-robin DNS by service name. It would cost a fourth container to configure, run and health-check, and it becomes the single thing whose failure takes all three copies out at once.

**Could a CDN sit in front of the service?** For the handful of games everyone looks at, yes: the answer changes once a minute, so a 30-second shared copy is right most of the time it is served. For one visitor's five saved games the cache key is close to unique, the hit rate collapses, and the CDN adds a hop while caching almost nothing. Worth it for popular lists, not in general.

**Should it be serverless instead of a container that runs all the time?** Better: cost. The service does nothing between requests, so it would cost nothing while idle, and a launch-day spike would scale out without me sizing anything in advance. Worse: latency. A cold start of a second or so would land on a request whose entire purpose is to look live, and at low traffic a 30-second poll makes those cold starts frequent rather than rare.

## 10. Images and Perceived Performance

| Image | `sizes` | The CSS box it matches |
|---|---|---|
| Cover in `GameCard` (`/games`, `/search`, `/wishlist`) | `(max-width: 559px) 92vw, (max-width: 859px) 46vw, (max-width: 1159px) 31vw, 271px` | `.card-grid` is one column below 560 px, two to 860 px, three to 1160 px, then four inside the 1200 px `.shell`. At the widest, the content is 1152 px, three 20 px gaps leave 273 px a column, and the card's 1 px border leaves a **271 px** box. |
| Thumbnail in `PlayerBoard` (`/now-playing`) | `56px` | `.board-row` gives the thumbnail a fixed 56 px column, and the image is drawn at `width: 56px`. |

`priority`: the first cover on `/games`, the first result on `/search`, the first saved game on `/wishlist`, and the first thumbnail on `/now-playing` — the largest image on each of those routes. `/` and `/new-releases` show no images from Strapi, so neither has one.

**Before and after.** Both measured from `npm start` after deleting `.next`, in the Network tab filtered to Img, on `/games` at a 1280 px viewport. Both runs used the same Strapi content, so the only difference is the code.

| | `assignment2` tag | final commit |
|---|---|---|
| `as="image"` in View Page Source | 1 | 1 |
| Widths offered in the preload `imagesrcset` | 640w and up | 256w and up |
| Transferred size of that image | 27,536 bytes (640 w, WebP) | **11,580 bytes** (384 w, WebP) |

The saving is 58%. The cause is the `sizes` value, not the artwork: Assignment 2's string began `(max-width: 600px) 100vw`, and because its smallest viewport percentage was 100, Next.js built the candidate list from device widths only, so the narrowest file on offer was 640 px wide — for a box 271 px wide. The string that replaces it is `(max-width: 559px) 92vw, (max-width: 859px) 46vw, (max-width: 1159px) 31vw, 271px`. Its smallest viewport percentage is 31, not 100, which lowers that floor and puts 256 and 384 px candidates on the list. The browser now takes the 384.

## 11. Components and Layouts

```
app/layout.tsx                        root layout: SiteNav + <main class="shell">
├── app/page.tsx                      /
├── app/games/page.tsx                /games
├── app/new-releases/page.tsx         /new-releases
├── app/now-playing/page.tsx          /now-playing
└── app/(tools)/layout.tsx            nested layout: the browser-tools banner
    ├── app/(tools)/search/page.tsx   /search
    └── app/(tools)/wishlist/page.tsx /wishlist

app/api/playercount/route.ts          route handler, wrapped by no layout
```

| Component | Used by |
|---|---|
| `SiteNav` | the root layout, so every route |
| `PageHeader` | `/games`, `/new-releases`, `/now-playing`, `/search`, `/wishlist` |
| `ProducedAt` | every route except the handler |
| `GameCard` | `/games`, `/search`, `/wishlist` |
| `ReleaseList` | `/`, `/new-releases` |
| `PlayerBoard` | `/now-playing` |
| `SearchPanel` | `/search` |
| `WishlistPanel` | `/wishlist` |
| `WishlistButton` | inside every `GameCard` |

`'use client'` files:

| File | What it needs the browser for |
|---|---|
| `components/WishlistButton.tsx` | `localStorage` holds the saved list, and the button has a click handler. |
| `components/SearchPanel.tsx` | `useState` for the filters and change handlers. The games arrive as props. |
| `components/WishlistPanel.tsx` | `localStorage` decides which of the passed-in games to show, and it polls `/api/playercount` for their counts. |

Helper hooks in `lib/`, imported only by those client files: `useWishlist` (reads and writes `localStorage` through `useSyncExternalStore`) and `useLiveCounts` (calls the route handler and re-asks every 30 seconds). Stylesheet: `app/globals.css`, with every rule scoped under `.pcg`.

## 12. Trade-offs

**Player counts as a field in Strapi, rather than a service (rejected — where the data lives).** The alternative was a `playersNow` number on the Game type, updated by a script writing to the content API every minute. It would have given me one data source, no third container, no new setting, and counts on `/games` with no extra request. I rejected it on all three grounds. Scalability: 300 published updates a minute turns an editing system into a write-heavy API, each one creating a revision Strapi keeps for ever. Performance: `/games` is static with an hour's schedule, so the number on screen would routinely be an hour old while claiming to be live. Maintainability: nothing in the admin would tell an editor which fields are safe to touch. I would reverse this if the counts were daily rather than per minute — a daily figure really is content, and Strapi would be its right home.

**A scheduled `/now-playing` instead of a server-side one (rejected — when a route asks).** The alternative was `export const revalidate = 60` on `/now-playing`. It would have given me a page a CDN could serve, no fetch on the path of every request, and the service shielded from traffic spikes. I rejected it because a 60-second schedule refreshes only when a visitor arrives after the window, so on a quiet site the number could be hours old with nothing on the page admitting it, and a page headed "Now playing" showing last night's figures is worse than no page at all. It would also have made `npm run build` depend on the service as well as Strapi, so a stopped service would break the build rather than one route. I would reverse it if the page drew enough traffic that the window always expired under load, which would make the stale hour a ceiling rather than the typical case.

**The browser calling the service directly instead of through my route handler (rejected — maintainability).** The alternative was letting `WishlistPanel` fetch `http://localhost:4000/players` itself and dropping `app/api/playercount/route.ts`: one less file and one less hop. I rejected it because the address would have to become `NEXT_PUBLIC_PLAYERCOUNT_SERVICE_URL` and the service would have to be reachable from the public internet with CORS configured, which turns an internal container into a public API I did not design; and the `Cache-Control` label would become the service's to set rather than mine, losing me the one control over how hard visitors hit it. I would reverse this only if the service were meant to be a public API in its own right.

## 13. How to Run

Docker Desktop and Node.js 22 or newer. If another project's Strapi is up, run `docker compose down` there first — never `-v`, which deletes the database volume.

```powershell
npm ci
docker compose up -d --build
docker compose exec strapi strapi import --file seed/a2-content.tar.gz --force
docker compose restart strapi
npm run build
npm start
```

The site is on http://localhost:3000, Strapi's admin on http://localhost:1337/admin (the first visit asks you to create an account), and the service answers on http://localhost:4000/health.
