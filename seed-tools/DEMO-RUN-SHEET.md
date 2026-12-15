# Demo run-sheet — the 16 checklist rows, in order

15 minutes maximum. A group of one, so say your name at the start and write **Ackeem Thomas** in the Presenter column of every row.

Row 8 is the only one that needs planning: it makes you wait out an hour. Read it before you start recording and decide where your cut goes.

## Before you press record

```powershell
docker compose up -d --build
docker compose logs -f strapi      # wait for "Strapi started successfully", then Ctrl+C
Remove-Item -Recurse -Force .next
npm run build
npm start
```

**Close any other `npm start` first.** If one is still running, the new one silently fails to take port 3000 and you will be filming the previous build.

Tabs to have open: the site, http://localhost:1337/admin signed in, http://localhost:4000/health, and VS Code with `ARCHITECTURE.md`.

---

### 1 — Type check and linter (30s)

```powershell
npx tsc --noEmit
npm run lint
```

Both finish with nothing listed. Say so out loud: no errors, no warnings.

### 2 — The containers (45s)

```powershell
docker compose ps
```

Three containers: `strapi`, `strapiDB` and `playercount`. Point at the PORTS column for `playercount` and read the published port aloud — `4000->4000/tcp`.

### 3 — The production build (1m 15s)

```powershell
Remove-Item -Recurse -Force .next
npm run build
```

Show the delete command running, then the full route table. Read every symbol against section 3 of `ARCHITECTURE.md`:

- `○` on `/`, `/games`, `/search`, `/wishlist` — static, and each shows **1h** in the Revalidate column, which is `revalidate = 3600` printed as a duration
- `ƒ` on `/new-releases` and `/now-playing` — server-rendered on demand
- `ƒ` on `/api/playercount` — the route handler

### 4 — The server and the navigation model (1m 15s)

```powershell
npm start
```

Point at the terminal: it says `next start`, not `next dev`. Then F12 → Network → tick **Preserve log** → click the **Doc** filter. Hard reload the home page: one row, type `document`. Now click every link in the nav — Games, Now playing, New releases, Search, Wishlist, Home. **No new rows appear.** Say: single-page application; in an MPA every one of those clicks would add a document request. Press F5 once to show what a real document request looks like.

### 5 — The service on its own (1m)

Three addresses, in this order:

1. http://localhost:4000/health — JSON with `instance`
2. http://localhost:4000/players?slugs=hades,celeste — the counts, with `instance` and `servedAt`
3. http://localhost:4000/players — **400**, and read the body: it names `slugs` and gives an example

### 6 — A server-side route showing the service (1m)

Go to `/now-playing`. **Ctrl+U** for View Source and Ctrl+F for a player count — it is in the delivered HTML. Back on the page, reload three times: the **Produced at** line changes every single time.

### 7 — The route handler (1m 15s)

Open `/api/playercount?slugs=hades,celeste`. With the Network tab open, select the request and show **Response Headers**:

- `cache-control: public, max-age=15, s-maxage=30` — the value in section 8 of `ARCHITECTURE.md`
- the body is the service's JSON, `instance` included

Then open `/api/playercount` with no parameter: **400**, answered without troubling the service.

### 8 — The rebuild schedule (2m 30s on camera; the hour costs you almost nothing)

**The hour starts when `npm run build` finishes, not when you edit Strapi and not when
you first open the page.** Tested: a page built with a 60-second schedule, left alone
with no request at all, answered `STALE` on the very first request 78 seconds later.
So the hour runs while you film everything else, and you spend almost none of it waiting.

Note the clock time when `npm run build` finishes. That plus one hour is your mark.

**Straight after the build, while the clock runs (film this now):**

1. Open `/` with F12 → Network. Select the document request: `x-nextjs-cache: HIT`.
2. In the Strapi admin: Content Manager → Release → **Planet Zoo 2** → change the note
   → **Save** → **Publish**. A release is the entry to pick: the home page shows the
   three nearest ones at the top, so the change is impossible to miss on camera. A game
   would mean hunting one card out of 300.
3. Reload `/` once: **old note, still `HIT`**. Say it out loud — the window has not
   expired, so Next.js is still serving the copy it made at build time.

**Now film rows 1 to 7 and 9 to 16.** That is about twelve minutes of video, and the
hour passes underneath it.

**After your mark (film this):**

4. Reload `/`: **old note, old Produced at line, `x-nextjs-cache: STALE`**. That request
   just started the rebuild behind you.
5. Count to five, then reload again: **new note, new Produced at line, `HIT`**. In the
   test the regenerated page was ready 8 seconds later; yours re-fetches 300 games from
   Strapi, so give it a few seconds. Reloading instantly can catch it mid-rebuild.

Say the sentence while step 4 is on screen: nothing runs on a timer, the stored page is
only checked when a request arrives, and the visitor who triggers the rebuild is not the
one who sees the result.

**The one trap.** Once the hour is up, the *first* visit to `/` consumes the STALE —
whoever makes it. If you are still filming other rows past your mark, do not click Home,
because row 4 walks the navigation and that counts. Either finish the other rows inside
the hour, or stay off `/` until the camera is rolling for step 4.

### 9 — A stopped service (1m 15s)

```powershell
docker compose stop playercount
```

- `/now-playing` — an error page
- `/api/playercount?slugs=hades` — **503**, with JSON naming the problem
- `/games` — still served, completely unaffected

Show the table in section 7 of `ARCHITECTURE.md` and match all three. Then:

```powershell
docker compose start playercount
```

### 10 — Cache-Control labels (1m 15s)

Put section 8 of `ARCHITECTURE.md` on screen, then read the live `Cache-Control` in the Network tab for each address in the table:

| Address | Expect |
|---|---|
| `/`, `/games`, `/search`, `/wishlist` | `s-maxage=3600, stale-while-revalidate=31532400` |
| `/new-releases`, `/now-playing` | `private, no-cache, no-store, max-age=0, must-revalidate` |
| `/api/playercount` (200) | `public, max-age=15, s-maxage=30` |
| `/api/playercount` (400 and 503) | `no-store` |
| a file under `/_next/static/` | `public, max-age=31536000, immutable` |

### 11 — Three copies (1m)

```powershell
docker compose up -d --scale playercount=3
docker compose ps
```

Three `playercount` containers. Open http://localhost:4000/health, http://localhost:4001/health and http://localhost:4002/health — **three different `instance` values**. Read them out; they are the container ids.

### 12 — Which copy the site uses (1m 15s)

With all three still running, open `/api/playercount?slugs=hades` five times and read `instance` each time: **the same value every time**.

Use **Ctrl+F5** or tick *Disable cache* in the Network tab for those five. The handler's own `max-age=15` means an ordinary reload inside 15 seconds may be served from the browser's cache rather than reaching the server at all — true, but it proves nothing about which copy answered.

Then open `.env.local` and point at the line: `PLAYERCOUNT_SERVICE_URL=http://localhost:4000`. One address, so every request goes to whichever copy holds port 4000, and the other two sit idle. Match it to section 9 of `ARCHITECTURE.md`, then:

```powershell
docker compose up -d --scale playercount=1
```

### 13 — Images (1m 15s)

On `/games`: **Ctrl+U**, then Ctrl+F for `as="image"` — **1 occurrence**, the preload for the one cover marked `priority`.

Then reload with the Network tab filtered to **Img** and select the first cover: **11,580 bytes** (about 11.6 KB), matching the "after" row in section 10 of `ARCHITECTURE.md`. Read the `sizes` value out of `components/GameCard.tsx` and match its last branch — `271px` — to the CSS box: the `.shell` is 1200 px wide with 1.5 rem padding, four columns with 20 px gaps leave 273 px a column, and the card's 1 px border leaves 271 px.

### 14 — The difference between tags (1m 15s)

```powershell
git diff --stat assignment2 assignment3 -- app components
```

Nineteen files. Walk the table in section 6 of `ARCHITECTURE.md`, which groups them: five changed for the service and the schedule, one for `sizes`, five for the redesign, and eight only gained comments. Then match them against the Report 3 prediction — it got eight right, named one file I did not build, and missed the redesign entirely.

### 15 — Changes since Report 3 (1m)

Section 4 of `ARCHITECTURE.md` on screen. The clearest one to explain: Report 3 called the setting `PLAYERS_URL` and the handler `/api/players`, and both were renamed to `PLAYERCOUNT_SERVICE_URL` and `/api/playercount` because Assignment 3 requires the form `<NAME>_SERVICE_URL` and `app/api/<name>/route.ts`.

If you would rather show acting on feedback: the same table records the two corrections from the Report 3 feedback — the route table prints `1h` rather than `3600`, and section 10 now names the `sizes` string that replaces the `100vw` branch.

### 16 — One trade-off (1m)

Section 12 of `ARCHITECTURE.md`. The strongest is the first: player counts as a field in Strapi, updated by a script every minute. Rejected on all three grounds — 300 published updates a minute, a number that would still be an hour old on a scheduled page, and an admin where nothing tells an editor which fields are safe. Reverse it if the counts became daily, because a daily figure really is content.
