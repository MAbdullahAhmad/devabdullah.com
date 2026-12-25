/** Prices in US dollars. Change a number here and it changes everywhere. */
export interface Offer {
  id: string;
  name: string;
  price: number;
  /** The price is where it starts; the rest depends on the project. */
  from?: true;
  /** Charged by the hour. */
  hourly?: true;
  text: string;
  includes: string[];
  /** Which extras make sense with it, by id. */
  extras: string[];
}

export const offers: Offer[] = [
  {
    id: 'one-page',
    name: 'One-page site',
    price: 600,
    text: 'One page that says who you are and moves nicely while it does.',
    includes: [
      'Your own design, not a template',
      'Simple scroll and hover animation',
      'Works on phones, light and dark',
      'Contact by email and WhatsApp',
    ],
    extras: ['3d', 'language', 'search', 'chat', 'care'],
  },
  {
    id: 'portfolio',
    name: 'Portfolio with CMS',
    price: 1200,
    text: 'Show your work, and add the next project yourself.',
    includes: [
      'Everything in the one-page site',
      'Project pages with pictures and stories',
      'An admin to add and edit projects',
      'Page titles and previews for search and sharing',
    ],
    extras: ['3d', 'page', 'language', 'search', 'chat', 'care'],
  },
  {
    id: 'multi-page',
    name: 'Multi-page site with dynamic features',
    price: 1500,
    text: 'Several pages that do something: sign in, search, book, calculate.',
    includes: [
      'Up to six pages in one design',
      'One dynamic feature, with its database',
      'Forms that reach your inbox',
      'Set up on your domain',
    ],
    extras: ['3d', 'page', 'language', 'payments', 'chat', 'search', 'care'],
  },
  {
    id: 'platform',
    name: 'Complete CMS platform',
    price: 15000,
    text: 'The whole system for a business that runs on its content: every kind of page and record, the people who edit it, and the cloud it runs on.',
    includes: [
      'Content types for everything you publish',
      'Roles, drafts, approvals and history',
      'Media library, search and an API',
      'Packed in Docker containers',
      'Set up on AWS or Google Cloud',
      'Automatic releases, backups and monitoring',
    ],
    extras: ['3d', 'language', 'payments', 'chat', 'care'],
  },
  {
    id: 'ai',
    name: 'AI for your business',
    price: 1500,
    from: true,
    text: 'Assistants that answer, book and sell, and hand over to a person when they should.',
    includes: [
      'AI agents, chatbots and voice',
      'Generative AI on your own documents and data',
      'Running language models in production: tests, costs, limits',
      'Machine learning and computer vision',
    ],
    extras: ['payments', 'language', 'care'],
  },
  {
    id: 'software',
    name: 'Custom software',
    price: 4000,
    from: true,
    text: 'The whole product: screens, accounts, payments, admin and the server behind it.',
    includes: [
      'SaaS products and web apps',
      'CMS, CRM and ERP systems',
      'Search over large, messy data',
      'Integrations with the tools you already use',
    ],
    extras: ['payments', 'chat', 'language', 'care'],
  },
  {
    id: 'hourly',
    name: 'By the hour',
    price: 27,
    hourly: true,
    text: 'For fixes, small features and apps that already exist.',
    includes: [
      'Bug fixing and speed work',
      'New features in your code',
      'Code review and advice',
    ],
    extras: [],
  },
];

export interface Extra {
  id: string;
  name: string;
  price: number;
  /** Can be taken more than once. */
  many?: true;
  monthly?: true;
}

export const extras: Extra[] = [
  { id: '3d', name: '3D opening scene', price: 400 },
  { id: 'page', name: 'Extra page', price: 80, many: true },
  { id: 'language', name: 'Second language', price: 250 },
  { id: 'payments', name: 'Online payments', price: 250 },
  { id: 'chat', name: 'AI chat assistant', price: 500 },
  { id: 'search', name: 'Setup for search engines', price: 120 },
  { id: 'care', name: 'Monthly care', price: 60, monthly: true },
];

export const call = {
  minutes: 45,
  price: 49,
  topics: [
    'Building a SaaS product',
    'A website or CMS',
    'AI for my business',
    'Making my app scale',
    'Something else',
  ],
  /**
   * When people can ask for a call, in Lahore time (UTC+5, no summer time).
   * Days: 1 is Monday, 7 is Sunday. The last call starts one hour before `to`.
   */
  days: [1, 2, 3, 4, 5],
  from: 14,
  to: 22,
  /** Hours of notice, and how many days ahead can be picked. */
  notice: 20,
  ahead: 14,
  /**
   * Your Cal.com page, such as `abdullah/consultation`. Once it is filled in,
   * people book a free slot in your real calendar instead of asking for one.
   */
  calendar: '',
} as const;

export const priceFaq = [
  {
    q: 'Do I pay for the call if we work together?',
    a: 'No. The $49 comes off the price of the project.',
  },
  {
    q: 'What happens after I pick a time?',
    a: 'Your email app or WhatsApp opens with the request written. I reply to confirm the time, with a Google Meet link and how to pay. Nothing is charged on this site.',
  },
  {
    q: 'What does “from” mean?',
    a: 'It is where that kind of work starts. Tell me what you need and I will give you one price before anything begins.',
  },
  {
    q: 'What if my project does not fit a package?',
    a: 'Most don’t fit exactly. Pick the closest one, add what is missing in the notes, or book a call and we will work it out together.',
  },
];

export const usd = (n: number) => `$${n.toLocaleString('en-US')}`;
export const offerOf = (id: string) => offers.find((o) => o.id === id)!;
export const priceOf = ({ price, from, hourly }: Offer) =>
  `${from ? 'from ' : ''}${usd(price)}${hourly ? ' an hour' : ''}`;
