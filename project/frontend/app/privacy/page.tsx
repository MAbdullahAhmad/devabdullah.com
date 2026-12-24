import type { Metadata } from 'next';
import { profile } from '@/content/profile';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <section
      className="wrap case-head prose"
      style={{ paddingBottom: 'var(--gap)' }}
    >
      <h1 style={{ fontSize: 'clamp(2.7rem,6vw,5.6rem)' }}>Privacy</h1>
      <div className="body">
        <p className="lead">
          This site has no analytics, no ads and no tracking cookies.
        </p>
        <h2>If you use the contact form</h2>
        <p>
          Your name, email, company and message are sent to me by email so I can
          answer. They are not kept in a database on this site and not shared
          with anyone else, apart from the email service that delivers them.
        </p>
        <p>
          To stop spam, the server remembers how many times a network address
          has used the form for a few minutes, in memory only.
        </p>
        <h2>Links to other sites</h2>
        <p>
          Project links open sites with their own privacy rules. Cloudflare
          carries the traffic to this site and may process network addresses to
          keep it secure.
        </p>
        <h2>Your message, your call</h2>
        <p>
          Write to{' '}
          <a href={`mailto:${profile.contact.email}`}>
            {profile.contact.email}
          </a>{' '}
          and I will show you or delete what you sent.
        </p>
      </div>
    </section>
  );
}
