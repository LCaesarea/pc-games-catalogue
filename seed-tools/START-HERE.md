# START HERE — Assignment 3

Everything is in this folder: the Next.js app, the Strapi CMS (`cms/`), the new `playercount` service (`services/playercount/`), the Docker setup and the content export.

## 0. Do these two first

1. `ARCHITECTURE.md` section 1 needs **your student number**. Assignment 3 asks for every member's name and student number, and Report 2's feedback already flagged that section once.
2. `ARCHITECTURE.md` section 9 has three blanks for the `instance` values of your three service copies. Section 4 below tells you how to get them.

## 1. What is new since Assignment 2

- **`services/playercount/`** — an Express 5 service in its own container. It owns how many people are playing each game right now, which changes every minute and does not belong in Strapi.
- **`/now-playing`** — a server-side route that ranks the 48 highest-rated games by players right now.
- **`app/api/playercount/route.ts`** — a route handler the *browser* calls. The wishlist polls it every 30 seconds.
- **`export const revalidate = 3600`** on `/`, `/games`, `/search` and `/wishlist`, so a Strapi edit appears within the hour with nobody running `npm run build`.
- **A corrected `sizes`** on every cover, which cut the transferred image from 27.5 KB to 11.6 KB.
- **A redesigned interface** and new original cover artwork.

## 2. Run it with Docker — this is what the marker runs

Docker Desktop must be running. If another project's Strapi is up, `docker compose down` there first. Never `-v`: it deletes the database.

```powershell
npm ci
docker compose up -d --build
```

The first build pulls three images and installs both Node projects, so give it several minutes. `docker compose logs -f strapi` shows when Strapi prints `Strapi started successfully` (Ctrl+C stops watching, not the container).

```powershell
docker compose exec strapi strapi import --file seed/a2-content.tar.gz --force
docker compose restart strapi
npm run build
npm start
```

- Site: http://localhost:3000
- Strapi admin: http://localhost:1337/admin — the first visit asks you to create the account
- Service: http://localhost:4000/health

`.env.local` is already here with both settings, so the build works straight away.

## 3. Run it without Docker

Three terminals. Once, to install:

```powershell
npm ci
npm run cms:install
npm run cms:setup-local
npm run service:install
npm run cms:import
```

Then, any time:

```powershell
npm run cms        # terminal 1 — Strapi on :1337
npm run service    # terminal 2 — playercount on :4000
npm run build      # terminal 3
npm start
```

You cannot show three copies of the service this way — that part of the demo needs Docker.

## 4. Three copies of the service

```powershell
docker compose up -d --scale playercount=3
docker compose ps
```

Open http://localhost:4000/health, http://localhost:4001/health and http://localhost:4002/health. Each answers with a different `instance` — that is the container id. **Write those three values into section 9 of `ARCHITECTURE.md`.** Then put it back:

```powershell
docker compose up -d --scale playercount=1
```

Note which copy the site itself uses: `PLAYERCOUNT_SERVICE_URL` in `.env.local` names port 4000, so it always talks to that one and the other two sit idle.

## 5. The three quality gates

All three must pass on the commit you tag, with the containers running.

```powershell
npx tsc --noEmit        # prints nothing
npm run lint            # no errors, no warnings
Remove-Item -Recurse -Force .next
npm run build           # prints the route table, with 1h on four routes
```

## 6. Git — commit, then push to GitLab

Copy these files over your existing repository folder, the one that already has the
`assignment1` and `assignment2` tags in its `.git`. Do not start a fresh repository:
section 6 of `ARCHITECTURE.md` compares against `assignment2`, and the marker may run
that diff themselves.

```powershell
git add -A
git commit -m "Assignment 3: playercount service, rebuild schedules, redesign"
git tag assignment3
```

Two files look like the sort of thing git skips, and the marker's run fails without
either. Both should print a path:

```powershell
git ls-files cms/seed/a2-content.tar.gz cms/.env
```

**The checklist asks for a GitLab URL.** If your history has been on GitHub, point the
same repository at GitLab as well — nothing is lost, and both remotes keep working:

```powershell
git remote add gitlab https://gitlab.com/<your-user>/<your-repo>.git
git push gitlab main
git push gitlab --tags
```

If `git remote -v` already lists a `gitlab` remote, skip the first line. If GitLab is
your only remote and it is called `origin`, it is just `git push origin main --tags`.

Then on GitLab: **Manage → Members**, add your instructor as a **Reporter**, and check
under **Code → Tags** that `assignment1`, `assignment2` and `assignment3` are all there.
A clone of the `assignment3` tag is what gets marked, so anything you commit after
tagging needs `git tag -f assignment3` and `git push -f gitlab assignment3`.

## 7. What you still have to produce

- **Your student number** and the **three instance values** (steps 0 and 4).
- **The Demonstration Checklist** — fill in the Group Details block and write your name
  in the Presenter column of all 16 rows. Two answers are already decided: the tag is
  `assignment3` and the service name is `playercount`.
  `seed-tools/DEMO-RUN-SHEET.md` walks the 16 rows in order with the exact commands.
- **The demo video**, 15 minutes or less, from `npm start` after deleting `.next`.
  Never `npm run dev`. Row 8 needs you to wait out the full hour — the run sheet says
  where to cut, and that the clock starts at the build, not at the Strapi edit.

## 8. If something goes wrong

| Problem | Fix |
|---|---|
| Port 1337, 3000 or 4000 already in use | Something is still running. `docker compose down` (no `-v`), and close any `npm start` or `npm run cms` terminal. A stale `npm start` is the classic one: the new server silently fails to take port 3000 and you keep seeing the old build. |
| Build fails with "Could not reach Strapi" | Strapi is not up yet. `docker compose ps`, then `docker compose logs strapi`. |
| Build fails with "PLAYERCOUNT_SERVICE_URL is missing" | `Copy-Item .env.example .env.local` |
| `/now-playing` shows an error page | The service is not running. It is the only route that needs it. `docker compose ps` should list a `playercount` container. |
| `/api/playercount` answers 503 | Same cause; the handler is telling you the service could not be reached. |
| `/api/games` returns 403 | The Public role lost its permissions. Settings → Users & Permissions → Roles → Public: `find` and `findOne` for Game and Release only. |
| The catalogue is empty | Strapi was started before the import. Run the import, then `docker compose restart strapi`. |
| The import fails | In the admin create a Full access API token, then `$env:STRAPI_TOKEN = "<token>"` and `node seed-tools/seed.mjs`. It recreates all 300 games, the covers and the 6 releases from `seed-tools/`. Export afterwards with `docker compose exec strapi strapi export --no-encrypt --file seed/a2-content`. |

## 9. Things worth knowing

- The cover art is generated, not any real game's artwork: a gradient, a geometric composition and the title set in Inter. `python3 covers.py` in `seed-tools/` regenerates it if you ever want to. Real box art is copyrighted, so none of it is in here — the `cover` field is a Strapi media upload, so you can replace any image in the admin yourself.
- The 6 releases are all dated October 2026, so "Coming up" is empty today. Edit a couple of dates in the admin and re-export if you want both lists on camera.
- `services/**` and `cms/**` are excluded from ESLint, and `cms` and `seed-tools` from TypeScript, so nothing in them can break the gates.
