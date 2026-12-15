// playercount — owns how many people are playing each game right now.
//
// This number changes every minute, so it does not belong in Strapi: an editor
// would be publishing 300 entries a minute and every static page would still be
// showing whatever value existed when it was built.
//
// The service has no database and no copy of the catalogue. It is given a slug
// and computes a count for it, which is why a fourth copy could be added without
// any answer changing (see ARCHITECTURE.md section 9).

const express = require("express");
const os = require("os");

const app = express();
const PORT = Number(process.env.PORT) || 4000;

// Set from os.hostname(). Inside a container that is the container's id, so each
// of the three copies reports a different value.
const INSTANCE = os.hostname();

const STARTED_AT = Date.now();

const MAX_SLUGS = 50;
const SLUG_PATTERN = /^[a-z0-9][a-z0-9-]{0,79}$/;

// FNV-1a. Any small hash would do; this one is short and has no dependencies.
function hash(text) {
  let value = 0x811c9dc5;
  for (let i = 0; i < text.length; i++) {
    value ^= text.charCodeAt(i);
    value = Math.imul(value, 0x01000193);
  }
  return value >>> 0;
}

// A game's long-run popularity. Derived from the slug alone, so it never moves.
// The shape is a power law: a few games with six figures, a long tail of hundreds.
function popularity(slug) {
  const rank = hash(slug) % 1000;
  return Math.round(300000 / (rank + 3));
}

// How busy the day is at this minute. One cycle per 24 hours, lowest around
// 07:00 UTC and highest around 19:00 UTC.
function timeOfDayFactor(minutesSinceEpoch) {
  const minuteOfDay = minutesSinceEpoch % 1440;
  const phase = ((minuteOfDay - 420) / 1440) * 2 * Math.PI;
  return 0.55 + 0.45 * Math.sin(phase);
}

// The only part that moves minute to minute. Every copy of the service computes
// the same value for the same slug in the same minute, so three copies agree.
function countFor(slug, minutesSinceEpoch) {
  const wobble = 0.97 + (hash(`${slug}:${minutesSinceEpoch}`) % 61) / 1000;
  return Math.max(1, Math.round(popularity(slug) * timeOfDayFactor(minutesSinceEpoch) * wobble));
}

function peakFor(slug) {
  // The best any minute of a day could reach: full popularity, top of the wobble.
  return Math.round(popularity(slug) * 1.03);
}

app.get("/health", (request, response) => {
  response.json({
    status: "ok",
    service: "playercount",
    instance: INSTANCE,
    uptimeSeconds: Math.round((Date.now() - STARTED_AT) / 1000),
  });
});

app.get("/players", (request, response) => {
  const raw = typeof request.query.slugs === "string" ? request.query.slugs.trim() : "";

  if (raw === "") {
    return response.status(400).json({
      error: "The slugs parameter is required.",
      parameter: "slugs",
      example: "/players?slugs=hades,celeste",
      instance: INSTANCE,
    });
  }

  const slugs = raw
    .split(",")
    .map((slug) => slug.trim().toLowerCase())
    .filter((slug) => slug !== "");

  if (slugs.length > MAX_SLUGS) {
    return response.status(400).json({
      error: `The slugs parameter takes at most ${MAX_SLUGS} slugs; ${slugs.length} were given.`,
      parameter: "slugs",
      example: "/players?slugs=hades,celeste",
      instance: INSTANCE,
    });
  }

  const minutesSinceEpoch = Math.floor(Date.now() / 60000);

  // A slug the service cannot read comes back with nulls rather than failing the
  // whole request, so one bad slug in a list of fifty does not cost the other 49.
  const players = slugs.map((slug) =>
    SLUG_PATTERN.test(slug)
      ? { slug, now: countFor(slug, minutesSinceEpoch), peak24h: peakFor(slug) }
      : { slug, now: null, peak24h: null },
  );

  response.json({
    players,
    instance: INSTANCE,
    servedAt: new Date().toISOString(),
  });
});

app.listen(PORT, () => {
  console.log(`playercount listening on ${PORT} as ${INSTANCE}`);
});
