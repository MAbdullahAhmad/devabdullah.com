import type { Metadata } from 'next';
import { Cover } from '@/components/Cover';
import { StartButton } from '@/components/start/StartButton';
import { call, usd } from '@/content/offers';
import { profile } from '@/content/profile';
import { stills } from '@/content/stills';
import { ContactForm } from '@/components/ContactForm';

export const metadata: Metadata = {
  title: 'Contact',
  description: 'Write to Abdullah Ahmad about a project, a role or a problem.',
};

export default function Contact() {
  const { contact } = profile;
  return (
    <Cover still={stills.earth} rest>
      <div className="grid items-end max-lg:pt-[36svh] gap-x-[clamp(36px,6vw,110px)] gap-y-12 lg:grid-cols-[minmax(0,5fr)_minmax(0,6fr)]">
        <div>
          <h1 className="lg:text-[clamp(3rem,5.6vw,6rem)]!">
            What keeps breaking?
          </h1>
          <p className="lead mt-6">
            Tell me about the slow page, the tool nobody trusts, or the idea you
            can’t stop drawing. You don’t need a specification.
          </p>
          <ul className="mt-9 grid gap-5">
            {[
              ['Email', contact.email, `mailto:${contact.email}`],
              ['WhatsApp', contact.phoneLabel, contact.whatsapp],
              ['LinkedIn', 'm-abdullah-ahmad', contact.linkedin],
            ].map(([kind, label, href]) => (
              <li key={kind}>
                <a href={href} className="group block w-fit">
                  <span className="small quiet block">{kind}</span>
                  <strong className="text-[clamp(1.1rem,1.5vw,1.4rem)] [overflow-wrap:anywhere] group-hover:underline">
                    {label}
                  </strong>
                </a>
              </li>
            ))}
          </ul>
          <StartButton tab="call" className="mt-9">
            Or book a call, {usd(call.price)}
          </StartButton>
        </div>
        <div className="glass bg-[rgb(12_12_17/.5)]! p-6 md:p-10">
          <ContactForm />
        </div>
      </div>
    </Cover>
  );
}
