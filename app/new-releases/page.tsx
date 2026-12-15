// /new-releases — server-side.
//
// Why this one is not static: the page sorts releases into "out now" and "coming
// up" by comparing each date with today. A build cannot know what today is, so a
// static copy would be wrong the moment the date rolled over. force-dynamic makes
// Next.js render it again for every request, which is also why its Produced-at
// line moves on every reload while /games stays still.
//
// Never put `export const revalidate` in this file: next to force-dynamic it is
// silently ignored, and the build gives no warning.

import PageHeader from "../../components/PageHeader";
import ProducedAt from "../../components/ProducedAt";
import ReleaseList from "../../components/ReleaseList";
import { getReleases } from "../../data/releases";

export const dynamic = "force-dynamic";

export default async function NewReleasesPage() {
  const now = new Date();
  const today = now.toISOString().slice(0, 10); // YYYY-MM-DD, to compare with Strapi's date field
  const releases = await getReleases();
  const outNow = releases.filter((release) => release.date <= today);
  const comingUp = releases.filter((release) => release.date > today);

  return (
    <>
      <PageHeader title="New releases" intro="What is out now and what is coming up, based on today's date." />
      <ProducedAt strategy="server-side, produced on every request" time={now.toISOString()} />
      <ReleaseList heading="Out now" releases={outNow} emptyMessage="Nothing tracked as released yet." />
      <ReleaseList heading="Coming up" releases={comingUp} emptyMessage="No upcoming releases tracked." />
    </>
  );
}
