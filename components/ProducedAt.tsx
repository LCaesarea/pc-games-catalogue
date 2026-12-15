// ProducedAt — the line that proves when a page was produced.
//
// This is the evidence for the whole rendering-strategy story, and it is why the
// demo video can show the difference without any developer tools:
//
//   static route        the time never changes on reload, because the HTML was
//                       made once, at build time (or at the last scheduled rebuild)
//   server-side route   the time changes on every reload, because the HTML is
//                       made again for each request
//
// The caller passes the time, so whichever moment the page captured is the
// moment shown. Nothing here reads the clock itself.

type ProducedAtProps = {
  strategy: string; // plain-English description shown in brackets
  time: string; // ISO timestamp captured by the page
};

export default function ProducedAt({ strategy, time }: ProducedAtProps) {
  return (
    <p className="produced-at">
      Produced at: <time dateTime={time}>{time}</time> ({strategy})
    </p>
  );
}
