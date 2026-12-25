'use client';

import { CalendarClock, Mail, MessageCircle } from 'lucide-react';
import { Button } from '@/components/ui/button';
import { profile } from '@/content/profile';
import { mailtoHref, whatsappHref } from '@/lib/mailto';
import { StartButton } from './StartButton';

/** Set a meeting about a product: pick a time, or write right away. */
export function Meet({ about }: { about: string }) {
  const { email, whatsapp } = profile.contact;
  const text = `Hi Abdullah, I would like to talk about ${about}. `;
  return (
    <div className="flex items-center gap-2">
      <StartButton tab="call" about={about}>
        <CalendarClock aria-hidden="true" className="size-4.5" />
        Set a meeting
      </StartButton>
      <Button asChild size="icon" className="size-12.5">
        <a
          href={mailtoHref({ to: email, subject: about, body: text })}
          aria-label={`Email me about ${about}`}
          title="Email"
        >
          <Mail className="size-5" />
        </a>
      </Button>
      <Button asChild size="icon" className="size-12.5">
        <a
          href={whatsappHref(whatsapp, text)}
          target="_blank"
          rel="noopener"
          aria-label={`WhatsApp me about ${about}`}
          title="WhatsApp"
        >
          <MessageCircle className="size-5" />
        </a>
      </Button>
    </div>
  );
}
