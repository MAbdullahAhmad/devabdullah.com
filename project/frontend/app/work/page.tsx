import type { Metadata } from 'next';
import { Wall } from '@/components/Wall';
import { employment } from '@/content/work';

export const metadata: Metadata = {
  title: 'Projects',
  description:
    'Freight search, hotel assistants, car configurators, property platforms and the tools behind them.',
};

export default function Work() {
  return (
    <>
      <section className="wrap case-head" style={{ paddingBottom: 0 }}>
        <h1>Work that had to work.</h1>
        <p className="lead" style={{ marginTop: 28 }}>
          Some of these are products I lead. Some are for clients I will never
          stop answering. The ones with a story open here. The rest open live.
        </p>
      </section>
      <section className="wrap" style={{ paddingBottom: 'var(--gap)' }}>
        <Wall />
      </section>
      <section className="sec mist">
        <div className="wrap split" style={{ alignItems: 'start' }}>
          <div>
            <h2>At IrvineTek</h2>
            <p className="body quiet" style={{ marginTop: 20 }}>
              Work I led as an employee from 2021 to 2023. The screens belong to
              their owners, so here are the facts without the pictures.
            </p>
          </div>
          <ul className="ways">
            {employment.map(([name, what]) => (
              <li key={name} style={{ padding: '18px 0' }}>
                <strong>{name}</strong>
                <span className="quiet">{what}</span>
              </li>
            ))}
          </ul>
        </div>
      </section>
    </>
  );
}
