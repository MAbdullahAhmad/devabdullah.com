import type { Metadata } from 'next';
import { Cover, Over } from '@/components/Cover';
import { profile } from '@/content/profile';
import { stills } from '@/content/stills';

export const metadata: Metadata = { title: 'Privacy' };

export default function Privacy() {
  return (
    <>
      <Cover still={stills.window}>
        <h1>Privacy</h1>
        <p className="lead mt-6">
          This site has no analytics, no ads and no tracking cookies.
        </p>
      </Cover>
      <Over>
        <section className="wrap pt-[clamp(20px,4vw,64px)] pb-[var(--gap)]">
          <div className="prose body">
            <h2>If you use the contact form</h2>
            <p>
              The form writes a message from what you type and opens it in your
              own email app or in WhatsApp. You send it from there. Nothing you
              type is sent to or stored on this site.
            </p>
            <h2>Links to other sites</h2>
            <p>
              Project links open sites with their own privacy rules. Cloudflare
              carries the traffic to this site and may process network addresses
              to keep it secure.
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
      </Over>
    </>
  );
}
