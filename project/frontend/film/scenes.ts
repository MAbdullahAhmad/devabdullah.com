/**
 * What is said during the film, and when. Times are seconds on the timeline.
 * The same words are the page's text for people who can't see the film.
 */

/** The four products on the route. `x` and `z` are where each one stands. */
export const stops = [
  {
    id: 'dots',
    title: 'AI agents and assistants',
    text: 'Messages from nine channels meet in one place. AI answers what it knows, and hands the rest to a person.',
    link: ['EigenDots', '/work/eigendots'],
    x: 11,
    z: -34,
    from: 15.7,
    to: 18.5,
  },
  {
    id: 'trucks',
    title: 'Search and data',
    text: 'Millions of carrier records, and the right truck comes up while you are still typing.',
    link: ['CarrierScout', '/work/carrierscout'],
    x: -11,
    z: -62,
    from: 18.9,
    to: 21.7,
  },
  {
    id: 'car',
    title: 'Product configurators',
    text: 'Buyers build their exact version, and the price moves with every part.',
    link: ['1016 Visualizer', '/work/1016-visualizer'],
    x: 11,
    z: -90,
    from: 22.1,
    to: 25.1,
  },
  {
    id: 'hotel',
    title: 'Web apps and SaaS',
    text: 'A hotel run from one system: the kiosk in the lobby, the room upstairs and the staff in between.',
    link: ['HTask / EntaAI', '/work/htask'],
    x: -11,
    z: -118,
    from: 25.5,
    to: 28.3,
  },
] as const;

export const LOOKS_AT = { x: 11, z: -148 } as const;
export const looks = [
  { name: 'EigenDots', text: 'Nine channels meeting in one place.', at: 29 },
  {
    name: 'KidGround',
    text: 'Big, bright and loud, because its players are in kindergarten.',
    at: 30.2,
  },
  {
    name: 'A2 Properties',
    text: 'A calm skyline for homes in Dubai.',
    at: 31.2,
  },
  { name: '1016', text: 'Dark carbon for custom car parts.', at: 32.2 },
] as const;
export const LOOKS_END = 33.3;

/** Name of everything that is inside the display. */
export const INSIDE = 'inside';

/** Where the hurried app ends up, breaks and is rebuilt. */
export const SITE = { x: 0, z: -190 } as const;
/** The glowing ring at the end of the route. */
export const GATE = { x: 0, y: 9, z: -250, r: 8 } as const;

export const crowd = [
  { text: 'Ten users forgive you.', from: 33.6, to: 35.5 },
  { text: 'Ten thousand don’t.', from: 35.7, to: 37.5 },
] as const;

export const hurry = {
  title: 'Built in a hurry',
  text: 'One box does everything: pages, files, payments, data. It works in the demo. Then people arrive.',
  from: 37.8,
  to: 40.9,
} as const;
export const broke = { text: 'Broke under load', from: 41.2, to: 43 } as const;

export const built = [
  {
    title: 'Built to last',
    text: 'First, a load balancer. It spreads visitors out, so no single part has to carry everyone.',
    from: 43.3,
    to: 44.7,
  },
  {
    title: 'Copies, not one box',
    text: 'The app runs in several containers. If one stops, the others carry on.',
    from: 44.65,
    to: 45.95,
  },
  {
    title: 'Slow work waits in line',
    text: 'Emails, reports and AI calls go into a queue, so nobody watches a spinner.',
    from: 45.9,
    to: 47.2,
  },
  {
    title: 'Data with a spare',
    text: 'The database keeps a live copy, and a backup for the day something goes wrong.',
    from: 47.15,
    to: 49.2,
  },
] as const;

/** After the water: five short scenes around the desk. */
export const after = {
  night: {
    title: '3 am. A server stops.',
    text: 'Nobody has to wake up. The others take over, and a fresh copy starts by itself.',
    from: 67.4,
    to: 72.2,
    /** what happens on the desk, as it happens */
    steps: [
      { text: 'Five servers, all answering.', tone: 'ok', from: 68, to: 68.7 },
      { text: 'Server 4 stops answering.', tone: 'bad', from: 68.7, to: 69.6 },
      {
        text: 'The other four take its visitors.',
        tone: 'busy',
        from: 69.6,
        to: 70.4,
      },
      { text: 'A new server 4 is running.', tone: 'ok', from: 70.4, to: 72 },
    ],
  },
  answer: {
    title: 'AI that knows when to stop',
    text: 'It answers what it knows. When a question needs judgment, a person gets the whole conversation.',
    from: 72.5,
    to: 76.2,
  },
  showroom: {
    title: 'A showroom on a tablet',
    text: 'Turn the car, change the look, and see it before anyone cuts the carbon.',
    link: ['1016 Visualizer', '/work/1016-visualizer'],
    from: 76.8,
    to: 80,
  },
  world: {
    title: 'From Lahore, for clients around the world',
    text: 'So far: the United States, the United Kingdom, Europe, Saudi Arabia and the UAE.',
    from: 84.7,
    to: 88.3,
  },
  tools: {
    title: 'The tools drawer',
    text: 'What I reach for, from Linux and PostgreSQL to Claude and a box of Arduinos.',
    link: ['the drawer', '/tools'],
    from: 91.8,
    to: 94.2,
  },
} as const;

/** The chapter menu. `at` is a second of the film; `to` is a section below it. */
export const chapters = [
  { name: 'Start', at: 0 },
  { name: 'The desk', at: 5.4 },
  { name: 'What I build', at: 13.8 },
  { name: 'Different looks', at: 29.6 },
  { name: 'Built to last', at: 38.4 },
  { name: 'Selected projects', at: 58.2 },
  { name: '3 am', at: 69.2 },
  { name: 'AI at work', at: 74.8 },
  { name: 'Showroom', at: 78.2 },
  { name: 'Around the world', at: 86.4 },
  { name: 'Tools', at: 92.4 },
  { name: 'Services', to: 'services' },
  { name: 'More work', to: 'more' },
  { name: 'Skills', to: 'skills' },
  { name: 'Career', to: 'career' },
  { name: 'Questions', to: 'questions' },
  { name: 'Contact', to: 'contact' },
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
  'EstateVista',
] as const;
