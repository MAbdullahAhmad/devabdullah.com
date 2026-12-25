'use client';

import { useId, useState, type FormEvent } from 'react';
import { profile } from '@/content/profile';
import { CONTACT_REASONS } from '@/lib/contact';
import { gmailHref, mailtoHref, whatsappHref } from '@/lib/mailto';
import { Button } from './ui/button';

const { email: TO, whatsapp } = profile.contact;

type Reason = keyof typeof CONTACT_REASONS;

/** What the visitor typed, as an email. */
function write(form: HTMLFormElement) {
  const data = new FormData(form);
  const get = (name: string) => String(data.get(name) ?? '').trim();
  const reason = CONTACT_REASONS[get('reason') as Reason];
  const company = get('company');
  return {
    to: TO,
    subject: `${reason}: ${get('name')}${company ? `, ${company}` : ''}`,
    body: [get('message'), '', get('name'), company, get('email')]
      .filter((line, i) => i === 1 || line)
      .join('\n'),
  };
}

/**
 * Opens the visitor's email app with a message to me already written from
 * what they typed. Nothing is sent through this site.
 */
export function ContactForm() {
  const id = useId();
  const [mail, setMail] = useState<ReturnType<typeof write> | null>(null);
  const [copied, setCopied] = useState(false);

  // The browser has already checked the required fields at this point.
  const send = (e: FormEvent<HTMLFormElement>) => {
    e.preventDefault();
    const next = write(e.currentTarget);
    setMail(next);
    setCopied(false);
    location.href = mailtoHref(next);
  };
  const chat = (form: HTMLFormElement | null) => {
    if (!form?.reportValidity()) return;
    const { body } = write(form);
    open(whatsappHref(whatsapp, body), '_blank', 'noopener');
  };
  const copy = async () => {
    if (!mail) return;
    await navigator.clipboard.writeText(
      `To: ${mail.to}\nSubject: ${mail.subject}\n\n${mail.body}`,
    );
    setCopied(true);
  };

  return (
    <form onSubmit={send} className="form">
      <div className="two">
        <div className="field">
          <label htmlFor={`${id}n`}>Your name</label>
          <input
            id={`${id}n`}
            name="name"
            autoComplete="name"
            required
            minLength={2}
            maxLength={80}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}e`}>Email</label>
          <input
            id={`${id}e`}
            name="email"
            type="email"
            autoComplete="email"
            required
          />
        </div>
      </div>
      <div className="two">
        <div className="field">
          <label htmlFor={`${id}c`}>Company, if there is one</label>
          <input
            id={`${id}c`}
            name="company"
            autoComplete="organization"
            maxLength={120}
          />
        </div>
        <div className="field">
          <label htmlFor={`${id}r`}>What is it about?</label>
          <select id={`${id}r`} name="reason" defaultValue="freelance">
            {Object.entries(CONTACT_REASONS).map(([k, v]) => (
              <option key={k} value={k}>
                {v}
              </option>
            ))}
          </select>
        </div>
      </div>
      <div className="field">
        <label htmlFor={`${id}m`}>
          What happened, or what do you want to happen?
        </label>
        <textarea
          id={`${id}m`}
          name="message"
          rows={6}
          required
          minLength={20}
          maxLength={1200}
        />
      </div>
      <div className="row">
        <Button kind="main" type="submit">
          Open it as an email
        </Button>
        <Button type="button" onClick={(e) => chat(e.currentTarget.form)}>
          Send on WhatsApp
        </Button>
      </div>
      {mail && (
        <div className="notice good" role="status">
          <p>
            Your email app should be open with the message written. Press send
            there. Nothing opened?
          </p>
          <div className="row mt-4">
            <Button asChild className="min-h-11">
              <a href={gmailHref(mail)} target="_blank" rel="noopener">
                Open in Gmail
              </a>
            </Button>
            <Button type="button" onClick={copy} className="min-h-11">
              {copied ? 'Copied' : 'Copy the message'}
            </Button>
          </div>
        </div>
      )}
    </form>
  );
}
