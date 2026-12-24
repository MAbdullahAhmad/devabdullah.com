import Link from 'next/link';

export default function NotFound() {
  return (
    <section className="wrap case-head" style={{ paddingBottom: 'var(--gap)' }}>
      <h1>Well, this broke.</h1>
      <p className="lead" style={{ marginTop: 28 }}>
        There is no page at this address. It may have moved, or the link has a
        typo.
      </p>
      <div className="row" style={{ marginTop: 32 }}>
        <Link className="btn go" href="/">
          Go to the start
        </Link>
        <Link className="btn" href="/work">
          See the work
        </Link>
      </div>
    </section>
  );
}
