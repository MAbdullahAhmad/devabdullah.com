import Link from 'next/link';
import { profile } from '@/content/profile';

export function Footer() {
  const { contact } = profile;
  return (
    <footer className="foot dark">
      <div className="wrap">
        <h2>Tell me what keeps breaking.</h2>
        <p className="lead quiet" style={{ marginTop: 24 }}>
          Or what you want to build and hope won’t. One honest sentence is
          enough to start.
        </p>
        <div className="row" style={{ marginTop: 32 }}>
          <Link className="btn go" href="/contact">
            Write to me
          </Link>
          <a className="btn" href={contact.whatsapp}>
            Message on WhatsApp
          </a>
        </div>
        <div className="foot-end small">
          <p style={{ paddingBlock: 8 }}>
            © 2026 {profile.name}, {profile.city}
          </p>
          <ul>
            <li>
              <a href={`mailto:${contact.email}`}>{contact.email}</a>
            </li>
            <li>
              <a href={contact.linkedin}>LinkedIn</a>
            </li>
            <li>
              <Link href="/privacy">Privacy</Link>
            </li>
          </ul>
        </div>
      </div>
    </footer>
  );
}
