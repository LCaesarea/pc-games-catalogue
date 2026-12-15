// PageHeader — the title and one-line description at the top of a route.
//
// Deliberately dumb: it takes two strings and renders them. Every route uses it
// so the heading hierarchy stays the same from page to page (one <h1> each).

type PageHeaderProps = {
  title: string;
  intro: string;
};

export default function PageHeader({ title, intro }: PageHeaderProps) {
  return (
    <header className="page-header">
      <h1>{title}</h1>
      <p>{intro}</p>
    </header>
  );
}
