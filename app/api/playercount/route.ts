import { NextResponse } from "next/server";
import { fetchPlayers } from "../../../data/playercount";

// The browser's door to the playercount service. Server code calls the service
// directly through data/; browser code calls this. Nothing on this site fetches
// this address from the server — during npm run build the site is not running yet.

// How out of date this answer may be. A count is worth having for about a
// minute: 15 s in the visitor's own browser stops a panel left open from asking
// again and again, and s-maxage=30 lets a shared cache answer the same slug list
// for everybody else for half a minute. ARCHITECTURE.md section 8 argues both.
const CACHE_LABEL = "public, max-age=15, s-maxage=30";

export async function GET(request: Request) {
  const slugs = new URL(request.url).searchParams.get("slugs")?.trim() ?? "";

  if (slugs === "") {
    // Answered here, without troubling the service.
    return NextResponse.json(
      {
        error: "The slugs parameter is required.",
        parameter: "slugs",
        example: "/api/playercount?slugs=hades,celeste",
      },
      { status: 400, headers: { "Cache-Control": "no-store" } },
    );
  }

  try {
    const body = await fetchPlayers(slugs.split(","));
    // The service's answer, passed through whole, instance and all.
    return NextResponse.json(body, { headers: { "Cache-Control": CACHE_LABEL } });
  } catch (error) {
    // Nothing should keep a copy of an outage, so this one says no-store.
    return NextResponse.json(
      {
        error: "The playercount service could not be reached.",
        detail: error instanceof Error ? error.message : String(error),
      },
      { status: 503, headers: { "Cache-Control": "no-store" } },
    );
  }
}
