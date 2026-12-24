'use client';

import Image from 'next/image';
import Link from 'next/link';
import { useState } from 'react';
import { FIELDS, projects, type Field, type Project } from '@/content/work';

function Tile({ p, big }: { p: Project; big: boolean }) {
  const inner = (
    <>
      {p.img ? (
        <div className="pic">
          <Image
            src={p.img}
            alt=""
            style={p.at ? { objectPosition: p.at } : undefined}
            sizes={
              big
                ? '(max-width: 960px) 100vw, 66vw'
                : '(max-width: 620px) 100vw, 33vw'
            }
          />
        </div>
      ) : (
        <div className="word" aria-hidden="true">
          {p.name}
        </div>
      )}
      <h3>{p.name}</h3>
      <p className="quiet">{p.line}</p>
      {p.note && <p className="small quiet">{p.note}</p>}
    </>
  );
  return (
    <li className={`tile${big ? ' big' : ''}`}>
      {p.slug ? (
        <Link href={`/work/${p.slug}`}>{inner}</Link>
      ) : p.href ? (
        <a href={p.href} target="_blank" rel="noopener">
          {inner}
          <span className="sr">Opens the live site in a new tab</span>
        </a>
      ) : (
        inner
      )}
    </li>
  );
}

/** Project wall. On /work it can be filtered; on the home page it is a pick. */
export function Wall({ only }: { only?: string[] }) {
  const [field, setField] = useState<Field | null>(null);
  const list = only
    ? only.map((n) => projects.find((p) => p.name === n)!)
    : projects.filter((p) => !field || p.fields.includes(field));
  // Rows alternate: wide + narrow, narrow + wide, then three equal.
  const isBig = (i: number) =>
    list.length > 3 && [0, 3].includes(i % 7) && !!list[i]?.img;
  return (
    <>
      {!only && (
        <div className="filters" role="group" aria-label="Filter by field">
          <button
            className="btn"
            aria-pressed={!field}
            onClick={() => setField(null)}
          >
            Everything
          </button>
          {FIELDS.map((f) => (
            <button
              key={f}
              className="btn"
              aria-pressed={field === f}
              onClick={() => setField(f)}
            >
              {f}
            </button>
          ))}
        </div>
      )}
      <ul className="wall">
        {list.map((p, i) => (
          <Tile key={p.name} p={p} big={isBig(i)} />
        ))}
      </ul>
    </>
  );
}
