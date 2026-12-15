// ReleaseList — the calendar rows, used twice with different data:
// / shows the three nearest releases, /new-releases shows them split into
// "out now" and "coming up". Same component, two strategies, which is what makes
// the pair a clean before-and-after demonstration when an entry is edited.

import type { Release } from "../data/types";

type ReleaseListProps = {
  heading: string;
  releases: Release[];
  emptyMessage: string;
};

const MONTHS = ["Jan", "Feb", "Mar", "Apr", "May", "Jun", "Jul", "Aug", "Sep", "Oct", "Nov", "Dec"];

// Splits Strapi's "2026-10-13" into the two halves of the date tile.
//
// Deliberately string surgery rather than `new Date(...)`. Parsing a date-only
// string gives midnight UTC, so a reader east or west of UTC can be shown the day
// before or after the one Strapi holds. Strapi's date has no time and no zone, so
// there is nothing to convert — just read the parts.
function badge(date: string): { month: string; day: string } {
  const [, month, day] = date.split("-");
  return { month: MONTHS[Number(month) - 1] ?? month, day };
}

export default function ReleaseList({ heading, releases, emptyMessage }: ReleaseListProps) {
  return (
    <section className="release-list section">
      <h2>{heading}</h2>
      {releases.length === 0 ? (
        <p className="notice">{emptyMessage}</p>
      ) : (
        <ul>
          {releases.map((release) => {
            const { month, day } = badge(release.date);
            return (
              <li key={release.id}>
                <time className="release-date" dateTime={release.date}>
                  {month}
                  <br />
                  {day}
                </time>
                <div className="release-body">
                  <strong>{release.title}</strong>
                  <span>{release.note}</span>
                </div>
              </li>
            );
          })}
        </ul>
      )}
    </section>
  );
}
