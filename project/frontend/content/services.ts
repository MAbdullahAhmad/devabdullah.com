export const services = [
  {
    title: 'AI agents and assistants',
    text: 'Chat and voice assistants that answer, book and sell, and hand over to a person when they should.',
    example: ['EigenDots', '/work/eigendots'],
    offer: 'ai',
  },
  {
    title: 'Web apps and SaaS products',
    text: 'The whole product: screens, accounts, payments, admin and the server behind it.',
    example: ['HTask', '/work/htask'],
    offer: 'software',
  },
  {
    title: 'Search and data',
    text: 'Large, messy data turned into search that answers while people are still typing.',
    example: ['CarrierScout', '/work/carrierscout'],
    offer: 'software',
  },
  {
    title: 'Product configurators',
    text: 'Let buyers see their exact version, with the price moving as they choose.',
    example: ['1016 Visualizer', '/work/1016-visualizer'],
    offer: 'software',
  },
  {
    title: 'Automation and integrations',
    text: 'Payments, CRMs, WhatsApp, spreadsheets and calendars that pass work along without anyone copying it.',
    example: ['EigenDots', '/work/eigendots'],
    offer: 'ai',
  },
  {
    title: 'Fixing apps built in a hurry',
    text: 'I find what breaks under real use, make it safe and fast, and leave it easier to change.',
    example: ['CarrierScout', '/work/carrierscout'],
    offer: 'hourly',
  },
] as const;

export const faq = [
  {
    q: 'What do you need from me to start?',
    a: 'One honest paragraph: who uses it, what they do today, and what should be different. A specification helps, but it isn’t required.',
  },
  {
    q: 'Can you work on an app that already exists?',
    a: 'Yes. I start by reading the code and measuring what is slow or fragile, then tell you what I would fix first and why.',
  },
  {
    q: 'Do you work with clients in other countries?',
    a: 'Yes. My work so far has been for clients in the United States, Saudi Arabia, the UAE, the UK and Europe. I’m based in Lahore, Pakistan.',
  },
  {
    q: 'What do you build with?',
    a: 'Mostly React, Next.js, TypeScript, Node.js, Python, Laravel and PostgreSQL, on AWS, Google Cloud or a plain Linux server. I pick what your team can keep running.',
  },
  {
    q: 'Can AI be trusted with my customers?',
    a: 'With limits. I let the model understand the question and let normal code handle money, bookings and permissions. When it isn’t sure, a person gets the conversation.',
  },
  {
    q: 'Do you work alone or with a team?',
    a: 'Both. I lead engineering at EigenSol and still write a great deal of the code. For each project here I say what my part was.',
  },
] as const;
