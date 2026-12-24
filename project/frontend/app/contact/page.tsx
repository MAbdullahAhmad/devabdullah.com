import type { Metadata } from 'next';
import { profile } from '@/content/profile';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to Abdullah Ahmad about a project, a role or a problem.',
};

export default function Contact() {
  const { contact } = profile;
  return (
    <section className="wrap case-head" style={{ paddingBottom: 'var(--gap)' }}>
      <h1>What keeps breaking?</h1>
      <div
        className="split"
        style={{ alignItems: 'start', marginTop: 'clamp(40px,5vw,72px)' }}
      >
        <div>
          <p className="lead">
            Tell me about the slow page, the tool nobody trusts, or the idea you
            can’t stop drawing. You don’t need a specification.
          </p>
          <ul className="ways" style={{ marginTop: 36 }}>
            <li>
              <a href={`mailto:${contact.email}`}>
                <span className="quiet">Email</span>
                <strong>{contact.email}</strong>
              </a>
            </li>
            <li>
              <a href={contact.whatsapp}>
                <span className="quiet">WhatsApp</span>
                <strong>{contact.phoneLabel}</strong>
              </a>
            </li>
            <li>
              <a href={contact.linkedin}>
                <span className="quiet">LinkedIn</span>
                <strong>m-abdullah-ahmad</strong>
              </a>
            </li>
          </ul>
        </div>
        <ContactForm />
      </div>
    </section>
  );
}
