import type { StaticImageData } from 'next/image';
import advisory from '@/assets/advisory.webp';
import brand from '@/assets/s-brand.webp';
import builder from '@/assets/car-builder.webp';
import carrierscout from '@/assets/p-leadshub.webp';
import central from '@/assets/eigencentral.webp';
import campaigns from '@/assets/eigencampaigns.webp';
import decor from '@/assets/decor.webp';
import dots from '@/assets/p-eigendots.webp';
import freight from '@/assets/freight-site.webp';
import gulf from '@/assets/gulf-property.webp';
import iq from '@/assets/iq.webp';
import kid from '@/assets/p-kidground.webp';
import mapGuide from '@/assets/map-guide.webp';
import pipe from '@/assets/eigenpipe.webp';
import ranking from '@/assets/ranking.webp';
import road from '@/assets/road-photo.webp';
import enta from '@/assets/p-enta.webp';
import vimo from '@/assets/vimo.webp';
import vin from '@/assets/s-vin.webp';
import visualizer from '@/assets/car-visualizer.webp';

export const FIELDS = [
  'AI agents',
  'Freight',
  'Hospitality',
  'Property',
  'Automotive',
  'Finance',
  'Developer tools',
  'Community and learning',
  'Shops and brands',
] as const;
export type Field = (typeof FIELDS)[number];

export interface Project {
  name: string;
  line: string;
  fields: Field[];
  img?: StaticImageData;
  /** Which part of the picture to keep when a tile crops it. */
  at?: string;
  /** Internal case study slug. */
  slug?: string;
  href?: string;
  note?: string;
}

export const projects: Project[] = [
  {
    name: 'CarrierScout',
    line: 'Finds the right truck in federal carrier records, then keeps the lead warm.',
    fields: ['Freight'],
    img: carrierscout,
    at: '50% 0',
    slug: 'carrierscout',
  },
  {
    name: 'EigenDots',
    line: 'Nine channels, one inbox, and an AI that knows when to call a person.',
    fields: ['AI agents'],
    img: dots,
    at: '50% 0',
    slug: 'eigendots',
  },
  {
    name: 'HTask / EntaAI',
    line: 'Checks guests in, takes the order, and looks at the room first.',
    fields: ['Hospitality', 'AI agents'],
    img: enta,
    slug: 'htask',
    note: 'Sample data',
  },
  {
    name: '1016 Visualizer',
    line: 'Carbon parts on your exact car, with the price moving as you choose.',
    fields: ['Automotive'],
    img: visualizer,
    at: '40% 0',
    slug: '1016-visualizer',
  },
  {
    name: 'EigenPipe',
    line: 'Lets AI work in one folder while you watch every command.',
    fields: ['Developer tools', 'AI agents'],
    img: pipe,
    slug: 'eigenpipe',
    note: 'Early access',
  },
  {
    name: 'A2 Properties',
    line: 'Dubai property search with a map that answers questions and listings that follow the CRM.',
    fields: ['Property'],
    img: mapGuide,
    href: 'https://a2properties.ae',
  },
  {
    name: 'HMC Holding',
    line: 'Company formation in the UAE, starting with a calculator instead of a sales call.',
    fields: ['Property', 'Finance'],
    img: advisory,
    at: '50% 0',
    href: 'https://www.hmc-holding.com',
  },
  {
    name: 'SRC Assistant',
    line: 'Reads a company’s website, learns the brand, and posts every day until told to stop.',
    fields: ['AI agents', 'Shops and brands'],
    img: brand,
    href: 'https://src-assistant.saitarewardscorporation.com',
    note: 'Sample data',
  },
  {
    name: 'Talosian',
    line: 'Trades by the owner’s rules, with keys no server can read.',
    fields: ['Finance'],
    slug: 'talosian',
  },
  {
    name: 'Ryft configurator',
    line: 'Build the car, then send the workshop a sheet it can follow.',
    fields: ['Automotive'],
    img: builder,
    at: '50% 40%',
    href: 'https://ryft.co/',
  },
  {
    name: 'VIN inspection',
    line: 'Type the VIN and the car identifies itself. Mark what is broken and compare with last time.',
    fields: ['Automotive'],
    img: vin,
    note: 'Sample data',
  },
  {
    name: 'Object-following drone',
    line: 'Keeps a moving target in frame. Learned to fly in a browser.',
    fields: ['AI agents'],
    img: road,
    at: '45% 60%',
    slug: 'object-following-drone',
    note: 'Illustration',
  },
  {
    name: 'Raza Environmental',
    line: 'US building inspections from booking to field check to lab result to report.',
    fields: ['Property'],
    href: 'https://razaenvironmental.com',
  },
  {
    name: 'IQMetric',
    line: 'Timed IQ tests, brain games and payments, built from a custom Figma design.',
    fields: ['Community and learning'],
    img: iq,
    href: 'https://iqmetric.eigensol.com',
  },
  {
    name: 'ProductRank',
    line: 'A review community where members, brands and moderators each see their own side.',
    fields: ['Community and learning', 'Shops and brands'],
    img: ranking,
    href: 'https://productrank.eigensol.com',
  },
  {
    name: 'EstateVista',
    line: 'Gulf property in English and Arabic, with yield and mortgage calculators.',
    fields: ['Property'],
    img: gulf,
    href: 'https://estatevista.eigensol.com',
  },
  {
    name: 'EigenCentral',
    line: 'Lets a software client see progress without sending an email to ask.',
    fields: ['Developer tools'],
    img: central,
    href: 'https://eigencentral.eigensol.com',
  },
  {
    name: 'EigenCampaigns',
    line: 'Answers WhatsApp leads in seconds and calls the staff when a person is needed.',
    fields: ['AI agents'],
    img: campaigns,
    href: 'https://eigencampaigns.eigensol.com',
  },
  {
    name: 'Vimo1',
    line: 'Turns an idea into a script, a voice, pictures and subtitles. I contributed as part of the team.',
    fields: ['AI agents'],
    img: vimo,
    at: '50% 40%',
    href: 'https://vimo1.eigensol.com',
    note: 'Launching soon',
  },
  {
    name: 'KidGround',
    line: 'Classroom games for kindergarten to grade 5, with the teacher in control.',
    fields: ['Community and learning'],
    img: kid,
    at: '50% 0',
    href: 'https://kidground.eigensol.com',
  },
  {
    name: 'ExceedSleep',
    line: 'Listens overnight, finds the snoring, and explains the night in the morning.',
    fields: ['Community and learning', 'AI agents'],
    href: 'https://eigensol.com/case-studies/sleep-tracking',
  },
  {
    name: 'Haulluxia Logistics',
    line: 'A website for a motor carrier that is choosy about its freight.',
    fields: ['Freight', 'Shops and brands'],
    img: freight,
    href: 'https://www.haulluxialogistics.com/',
    note: 'Team project',
  },
  {
    name: 'Sajaawat Ghar',
    line: 'A home decor shop with cash on delivery and an app on your phone.',
    fields: ['Shops and brands'],
    img: decor,
    href: 'https://sajaawatghar.com/',
    note: 'Team project',
  },
];

/** Work done as an employee: described in text, without screens. */
export const employment = [
  ['Camden Health System', 'Hospital management, 25+ modules, 40+ hospitals'],
  ['Best Case', 'Law management that runs a firm’s daily operations'],
  ['Legal Pro System', 'Workflow management for legal professionals'],
  ['Planet Hiring', 'Candidate screening and video interviews'],
  ['Help Are Us', 'Charity e-commerce aligned with the UNDP 2030 goals'],
] as const;
