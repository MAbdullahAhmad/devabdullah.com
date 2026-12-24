import Link from 'next/link';
import type { ReactNode } from 'react';

const Fold = ({ duo, children }: { duo?: boolean; children: ReactNode }) =>
  duo ? <div className="stack">{children}</div> : <>{children}</>;

/** The text half of a home page moment. */
export function Moment({
  id,
  title,
  name,
  what,
  children,
  duo,
}: {
  id: string;
  title: string;
  name: string;
  what: string;
  children: ReactNode;
  /** Headline left, text right, for sections with a full-width demo. */
  duo?: boolean;
}) {
  return (
    <div className={duo ? 'duo' : 'stack'}>
      <h2>{title}</h2>
      <Fold duo={duo}>
        <p className="who">
          {name}, {what}
        </p>
        <div className="body stack quiet">{children}</div>
        <div className="row" style={{ marginTop: 28 }}>
          <Link className="btn" href={`/work/${id}`}>
            Read the {name} story
          </Link>
        </div>
      </Fold>
    </div>
  );
}
