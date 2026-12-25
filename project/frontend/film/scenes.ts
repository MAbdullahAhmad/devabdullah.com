/**
 * What is said during the film, and when. Times are seconds on the timeline.
 * The same words are the page's text for people who can't see the film.
 */
export const WORK_AT = 9.2;
export const WORK_EACH = 1.35;

export const work = [
  {
    title: 'AI agents and assistants',
    text: 'They answer, book and sell, and hand over to a person when they should.',
    link: ['EigenDots', '/work/eigendots'],
  },
  {
    title: 'Search and data',
    text: 'Large, messy records turned into search that answers while you are still typing.',
    link: ['CarrierScout', '/work/carrierscout'],
  },
  {
    title: 'Product configurators',
    text: 'Buyers see their exact version, and the price moves with every choice.',
    link: ['1016 Visualizer', '/work/1016-visualizer'],
  },
  {
    title: 'Web apps and SaaS',
    text: 'The whole product: screens, accounts, payments and the server behind them.',
    link: ['HTask', '/work/htask'],
  },
] as const;

export const looks = [
  { name: 'EigenDots', text: 'Nine channels meeting in one place.', at: 14.9 },
  { name: 'KidGround', text: 'Bright blocks for classroom games.', at: 15.75 },
  {
    name: 'A2 Properties',
    text: 'A calm skyline for homes in Dubai.',
    at: 16.8,
  },
  { name: '1016', text: 'Dark carbon for custom car parts.', at: 17.8 },
] as const;
export const LOOKS_END = 18.55;

export const tunnel = [
  ['Ten users', 'forgive you.'],
  ['Ten thousand', 'don’t.'],
] as const;

export const hurry = {
  title: 'Built in a hurry',
  text: 'One box does everything: pages, files, payments, data. It works in the demo. Then people arrive.',
  from: 21.9,
  to: 25.1,
} as const;

export const built = [
  {
    title: 'Built to last',
    text: 'First, a load balancer. It spreads visitors out, so no single part has to carry everyone.',
    from: 25.4,
    to: 26.55,
  },
  {
    title: 'Copies, not one box',
    text: 'The app runs in several containers. If one stops, the others carry on.',
    from: 26.5,
    to: 27.6,
  },
  {
    title: 'Slow work waits in line',
    text: 'Emails, reports and AI calls go into a queue, so nobody watches a spinner.',
    from: 27.55,
    to: 28.6,
  },
  {
    title: 'Data with a spare',
    text: 'The database keeps a live copy, and a backup for the day something goes wrong.',
    from: 28.55,
    to: 31.4,
  },
] as const;

/** Under water, in this order. Names match `content/work.ts`. */
export const sunk = [
  'CarrierScout',
  'EigenDots',
  'HTask / EntaAI',
  '1016 Visualizer',
  'A2 Properties',
  'EigenPipe',
  'HMC Holding',
  'Ryft configurator',
] as const;
