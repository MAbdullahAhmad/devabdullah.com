import type { StaticImageData } from 'next/image';
import models from '@/assets/car-models.webp';
import visualizer from '@/assets/car-visualizer.webp';
import lab from '@/assets/dots-lab.webp';
import sales from '@/assets/dots-sales.webp';
import eigenpipe from '@/assets/eigenpipe.webp';
import booking from '@/assets/enta-booking.webp';
import eigendots from '@/assets/p-eigendots.webp';
import enta from '@/assets/p-enta.webp';
import carrierscout from '@/assets/p-leadshub.webp';
import talosian from '@/assets/p-talosian.webp';
import log from '@/assets/pipe-log.webp';
import road from '@/assets/road-photo.webp';
import room from '@/assets/s-room.webp';
import scout from '@/assets/scout-home.webp';
import tool from '@/assets/scout-tool.webp';
import chart from '@/assets/talosian-chart.webp';
import kinds from '@/assets/talosian-kinds.webp';

export interface Shot {
  src: StaticImageData;
  alt: string;
  caption: string;
  /** Show at phone width instead of full width. */
  tall?: boolean;
}

export interface CaseStudy {
  slug: string;
  name: string;
  what: string;
  headline: string;
  summary: string;
  situation: string[];
  risk: string;
  decisions: { title: string; text: string }[];
  result: string[];
  part: string;
  stack: string;
  live?: { href: string; label: string };
  /** Which kind of work this is, by its id in `offers.ts`. */
  offer: string;
  shots: Shot[];
}

const SAMPLE = 'Sample data.';

export const cases: CaseStudy[] = [
  {
    slug: 'carrierscout',
    offer: 'software',
    name: 'CarrierScout',
    what: 'Freight carrier search and sales pipeline',
    headline: 'One index. 38.3\u00a0ms became 9.0.',
    summary:
      'Freight teams search federal carrier records, check who is allowed to drive, and turn the good ones into leads on the same screen.',
    situation: [
      'Someone at a freight brokerage has a load in Dallas and a phone. Somewhere in the federal records is a carrier with the right truck, an active authority and a clean inspection. Finding it by hand takes the morning.',
      'CarrierScout keeps those records in sync and lets a team filter by authority, fleet size, equipment, location and inspection history, then call, note and follow up without leaving the page.',
    ],
    risk: 'A search tool dies quietly. Nobody reports “slow”. They go back to the spreadsheet.',
    decisions: [
      {
        title: 'Measure one thing at a time',
        text: 'I ran the same request with one filter changed each time, threw away the warm-up run and restarted the server between series. Page size barely mattered. One filter did: “has inspection data” took 38.3 ms in the database while the others took 5 to 9.',
      },
      {
        title: 'Give that question its own index',
        text: 'The join was innocent. The database was reading in the wrong order. A partial index on live carriers, sorted the way the page shows them, brought the query to 9.0 ms.',
      },
      {
        title: 'Send the rows before the count',
        text: 'People read the first carrier long before they care that there are 214. The rows stream first and the exact total follows.',
      },
      {
        title: 'Believe the server, not the cache',
        text: 'The browser keeps pages it has already seen, but the server decides whether they are still true. A change to one carrier does not throw away everybody else’s results.',
      },
    ],
    result: [
      'The slow filter now costs about the same as no filter: 9.0 ms against 7.8. That is a local benchmark on production-shaped data, September 2026.',
      'The product ships with 18 free tools for truckers, from cost per mile to IFTA fuel tax.',
    ],
    part: 'Data pipelines, search and indexing, full-stack development, access control and the sales workflow.',
    stack: 'React, TypeScript, Node.js, PostgreSQL',
    live: {
      href: 'https://carrierscout.co',
      label: 'Get it at CarrierScout.co',
    },
    shots: [
      {
        src: carrierscout,
        alt: 'LeadsHub by CarrierScout: carrier cards with filters for fleet, state and cargo',
        caption: `LeadsHub, where the team finds and saves carriers. ${SAMPLE}`,
      },
      {
        src: scout,
        alt: 'CarrierScout home page: Keep your trucking business moving',
        caption: 'The public site, with LeadsHub and the free tools.',
      },
      {
        src: tool,
        alt: 'Cost per mile calculator on CarrierScout',
        caption: 'One of the 18 free tools: what a mile really costs.',
      },
    ],
  },
  {
    slug: 'eigendots',
    offer: 'ai',
    name: 'EigenDots',
    what: 'AI sales and messaging across nine channels',
    headline: 'The AI never guesses the way.',
    summary:
      'One inbox for WhatsApp, email, Instagram and six more channels, with AI that answers, a person who can take over, and an assistant that drives the app for you.',
    situation: [
      'A customer writes on WhatsApp, follows up on Instagram and emails the invoice question. Three people answer. Two of them disagree.',
      'EigenDots puts every conversation in one list. The AI replies from a playbook the team wrote, hands a real buyer to sales, and goes quiet the moment a person steps in.',
    ],
    risk: 'Ask a language model where a button is and it will tell you, confidently, about a button that does not exist.',
    decisions: [
      {
        title: 'Draw the map ourselves',
        text: 'Every page, tab, setting and action is a point on a map written in code. The model picks the destination. A shortest-path search finds the way. The model is never asked for directions.',
      },
      {
        title: 'Skip the doors you can’t open',
        text: 'The route is built from the permissions of the person asking. If you cannot open a page, the assistant cannot walk you there either.',
      },
      {
        title: 'One ledger for every message',
        text: 'Outreach, follow-ups and staff replies go through a single queue that reserves a slot before sending. Ten campaigns running together cannot push one account past its daily limit.',
      },
      {
        title: 'A lab before a launch',
        text: 'A new playbook answers made-up customers first. Each reply is marked against the requirements, and nothing leaves the building.',
      },
    ],
    result: [
      'Nine channels, three AI providers and one inbox, live in production. LinkedIn and TikTok depend on approval from the platforms.',
      'Press Escape or touch the mouse and the assistant stops at once. It is your screen.',
    ],
    part: 'Product architecture, AI agents, channel integrations, unified inbox and sales automation.',
    stack: 'React, TypeScript, Node.js, PostgreSQL, OpenAI, Claude, Gemini',
    live: { href: 'https://eigendots.com', label: 'Get it at EigenDots.com' },
    shots: [
      {
        src: eigendots,
        alt: 'EigenDots website above its inbox, where AI answers and then hands a price request to sales',
        caption: `The website, and the inbox behind it. ${SAMPLE}`,
      },
      {
        src: lab,
        alt: 'The Lab in EigenDots: a playbook answers a made-up customer and is marked against its requirements',
        caption: `The Lab: a playbook meets made-up customers first. ${SAMPLE}`,
      },
      {
        src: sales,
        alt: 'EigenDots sales board with leads in columns',
        caption: `Real buyers land on the sales board with the whole chat. ${SAMPLE}`,
      },
    ],
  },
  {
    slug: 'htask',
    offer: 'ai',
    name: 'HTask / EntaAI',
    what: 'Hotel assistants and room checks',
    headline: 'The room isn’t ready. The photo says so.',
    summary:
      'A kiosk that books and checks in guests in their own language, and a staff system that looks at the room before the guest does.',
    situation: [
      'It is 11:42. A family is in the lobby, one receptionist is on duty, and the guests speak a language she does not.',
      'The kiosk greets them, finds the booking, checks their details and takes the food order. Behind the desk, housekeeping photographs each finished room and the system compares it with the hotel’s own checklist.',
    ],
    risk: 'A chatbot can be wrong and shrug. A front desk that is wrong gives away somebody’s room.',
    decisions: [
      {
        title: 'Let it talk, don’t let it decide',
        text: 'The model works out what the guest wants. Fixed steps do the booking. Prices, dates and room numbers come from the hotel’s system, never from the conversation.',
      },
      {
        title: 'Show the reason, not a score',
        text: 'The room check marks the exact spot it is unhappy with. Housekeeping sees a lamp left on, not “87%”.',
      },
      {
        title: 'A person has the last word',
        text: 'The supervisor can approve the room anyway or send it back. The camera is a second pair of eyes, not the manager.',
      },
      {
        title: 'Software that reaches the room',
        text: 'Kiosks, tablets and small boards such as Raspberry Pi and ESP32 connect to the same system, so a request can end in something physical.',
      },
    ],
    result: [
      'Assistants for reservations, check-in, food orders and complaints, built for hotels in Saudi Arabia.',
      'The same engine can write a new assistant from a plain description, then test it before anyone meets it.',
    ],
    part: 'System architecture, voice and chat agents, tool calling, computer vision and device integration.',
    stack:
      'Python, React, Laravel, language-model APIs, Raspberry Pi, ESP32, Arduino',
    live: {
      href: 'https://eigensol.com/case-studies/htask',
      label: 'HTask on eigensol.com',
    },
    shots: [
      {
        src: enta,
        alt: 'Enta AI hotel kiosk in English and Arabic with check in, room key, food order and check out',
        caption: `The guest picks the language. ${SAMPLE}`,
      },
      {
        src: booking,
        alt: 'Enta AI suggesting a rental unit in Riyadh while the guest talks to it',
        caption: `It suggests a place and the guest answers by voice. ${SAMPLE}`,
      },
      {
        src: room,
        alt: 'Hotel room photo checked against a checklist, with a light marked as left on',
        caption: `Four things right, one lamp on. ${SAMPLE}`,
      },
    ],
  },
  {
    slug: '1016-visualizer',
    offer: 'software',
    name: '1016 Visualizer',
    what: 'Interactive car configurator with orders',
    headline: '$9,130 for a hood. You’d want to see it first.',
    summary:
      'Buyers fit carbon parts to their own car, see the price move, and send the dealer an order that can be built.',
    situation: [
      '1016 Industries sells carbon-fiber parts for supercars. A hood costs $9,130. A photo of the hood on its own, against a white background, does not sell a hood.',
      'The visualizer shows the part on the exact model and version the customer drives, in the material they are paying for.',
    ],
    risk: 'Every car has versions, every version has parts, and some of them do not fit each other. Miss one rule and somebody orders a wing that cannot be mounted.',
    decisions: [
      {
        title: 'Make the picture clickable, not the page',
        text: 'Each part is a hand-drawn outline over the photo, stored with that version of the car. The mark on the hood follows the hood, on every model and in every material.',
      },
      {
        title: 'Keep the basket when the car changes',
        text: 'Switch from V1 to V2 and the parts you chose stay chosen. The order lives apart from the picture.',
      },
      {
        title: 'Price from the serial number',
        text: 'Every outline carries a part number. That number sets the price and goes on the order, so what the buyer saw is what the workshop reads.',
      },
    ],
    result: [
      '44 car configurations and more than 100 variants, with public and wholesale orders.',
    ],
    part: 'Rendering, part outlines, compatibility and pricing rules, and the dealer order flow.',
    stack: 'JavaScript, TypeScript, SVG, HTML5 Canvas, Laravel, MySQL',
    live: {
      href: 'https://1016.eigensol.com/visualizer/1',
      label: 'Open the visualizer',
    },
    shots: [
      {
        src: visualizer,
        alt: 'Lamborghini Huracan LP580 in the visualizer with parts and prices',
        caption: 'The real screen, with real parts and prices.',
      },
      {
        src: models,
        alt: 'List of car models with the number of variants of each',
        caption: 'Every configuration opens from one list.',
      },
    ],
  },
  {
    slug: 'talosian',
    offer: 'software',
    name: 'Talosian',
    what: 'Digital asset automation with sealed keys',
    headline: 'The key never leaves the room.',
    summary:
      'Automated trading that follows the owner’s written rules, with signing keys that even our own servers cannot read.',
    situation: [
      'People want strategies that run while they sleep. The usual way is to hand a server your private key and hope the server is well behaved.',
      'Talosian separates the two. The strategy can ask for a trade. Only a sealed machine can sign one, and only if the owner’s rules allow it.',
    ],
    risk: 'If the server can read the key, so can whoever breaks into the server.',
    decisions: [
      {
        title: 'Seal the rules in with the key',
        text: 'The key and the owner’s limits are encrypted together on the owner’s phone. Nobody can loosen the limits without breaking the seal.',
      },
      {
        title: 'One machine can open it',
        text: 'AWS releases the decryption key only to an isolated enclave whose code matches a known fingerprint. Change one line of that code and the door stays shut.',
      },
      {
        title: 'Check, then sign',
        text: 'Network, tokens, slippage, fees and expiry are checked inside the enclave, next to the key. A clever request from outside gets the same answer as a careless one.',
      },
      {
        title: 'Keep the model away from the money',
        text: 'Language models read the news and suggest. Plain code decides, and it stops duplicate orders, honeypot tokens and bots that will not stop firing.',
      },
    ],
    result: [
      'Owners can revoke permission at any time, and the sealed record is deleted.',
      'This page is about security engineering. It is not investment advice, and it promises no returns.',
    ],
    part: 'System architecture, strategy engine, real-time data, secure signing and subscription billing.',
    stack:
      'React, Node.js, MongoDB, PostgreSQL, OpenAI, Claude, WebSockets, AWS KMS, Nitro Enclaves, Stripe',
    live: {
      href: 'https://talosian.saitarewardscorporation.com',
      label: 'Visit Talosian',
    },
    shots: [
      {
        src: talosian,
        alt: 'Talosian website: Turn your strategy into controlled, transparent execution',
        caption: 'The website. The owner sets the rules before anything runs.',
      },
      {
        src: chart,
        alt: 'Talosian dashboard: price, average cost and buys on one chart, with an estimated range ahead',
        caption:
          'Nine one-dollar buys, what they cost on average, and an estimate that is drawn as one.',
      },
      {
        src: kinds,
        alt: 'Four Talosian strategies, each with a small picture of when it buys and sells',
        caption: 'Every strategy shows what it does before you start it.',
      },
    ],
  },
  {
    slug: 'eigenpipe',
    offer: 'software',
    name: 'EigenPipe',
    what: 'AI-assisted engineering on your own machine',
    headline: 'Every command, in plain sight.',
    summary:
      'Connects an AI model to the code on your computer. It works inside one folder, and you watch every command it runs.',
    situation: [
      'AI writes better code when it can read the project, run the tests and see what broke. That means letting it near your computer.',
      'EigenPipe gives it one folder and a window. You see what it runs as it runs, and you can stop it.',
    ],
    risk: 'The same tool that runs your tests can read your SSH keys, unless something says no.',
    decisions: [
      {
        title: 'A folder is a wall',
        text: 'Every path is checked on your machine before anything happens. Work outside the shared folder is refused, whatever the model’s reason.',
      },
      {
        title: 'Nothing runs out of sight',
        text: 'Each command appears with its output and state. Long ones can be stopped from the same place.',
      },
      {
        title: 'The project explains itself',
        text: 'Rules kept next to the code travel with every request, so the model follows your conventions and not the internet’s average.',
      },
    ],
    result: [
      'Works with models that speak MCP, from VS Code or a terminal. It is in early access.',
      'This website was built through it.',
    ],
    part: 'System architecture, MCP integration, the local clients and the full-stack platform around them.',
    stack: 'TypeScript, Node.js, React, PostgreSQL, WebSockets, MCP, OAuth',
    live: {
      href: 'https://eigenpipe.eigensol.com',
      label: 'eigenpipe.eigensol.com',
    },
    shots: [
      {
        src: eigenpipe,
        alt: 'EigenPipe public website',
        caption: 'The live website.',
      },
      {
        src: log,
        alt: 'EigenPipe page that shows each command the model runs with its state',
        caption: 'Every command in the open, with its state.',
      },
    ],
  },
  {
    slug: 'object-following-drone',
    offer: 'ai',
    name: 'Object-following drone',
    what: 'Computer vision and flight control',
    headline: 'Keep the truck in the frame.',
    summary:
      'Draw a box around something in the live video and a small DJI drone moves to keep it there.',
    situation: [
      'A client wanted a research drone that follows an object. They were remote, the testing was here, and one bad flight can mean buying a new drone.',
      'So most of the flying happened in a browser.',
    ],
    risk: 'The tracker loses the target for half a second, and the drone acts on the last thing it believed.',
    decisions: [
      {
        title: 'Nine zones, one safe one',
        text: 'The frame is split into a grid. While the target sits in the middle, the drone does nothing. Outside it, the drone corrects. Doing nothing is what makes the video watchable.',
      },
      {
        title: 'Crash it in the browser',
        text: 'A small 3D city streams its camera to the same tracking code the drone uses. We could lose the target a hundred times for free.',
      },
      {
        title: 'Smooth, capped and timed out',
        text: 'Corrections ramp up, never exceed a set speed, and stop by themselves when no fresh instruction arrives.',
      },
      {
        title: 'Every piece can be swapped',
        text: 'Camera, tracker, navigator and controller are separate. The same program runs on a drone, a webcam or the simulator.',
      },
    ],
    result: [
      'Proven in the simulator, tested on a real drone, then set up remotely on the client’s own.',
    ],
    part: 'Computer vision, flight-control logic, the simulator and the remote client setup.',
    stack: 'Python, OpenCV, PyTorch, PyQt6, WebSockets, Three.js, DJI Tello',
    shots: [
      {
        src: road,
        alt: 'A truck on an open highway',
        caption:
          'Illustration. The photo is stock, because the client’s footage is private.',
      },
    ],
  },
];

export const getCase = (slug: string) => cases.find((c) => c.slug === slug);
