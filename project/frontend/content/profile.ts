/** Who the site is about. Dates and titles match the CV in /public. */
export const profile = {
  name: 'Abdullah Ahmad',
  role: 'Senior AI and full-stack engineer',
  city: 'Lahore, Pakistan',
  contact: {
    email: 'info@devabdullah.com',
    phone: '+923104090514',
    phoneLabel: '+92 310 4090514',
    /** Every phone number on the site opens WhatsApp, with a first line ready. */
    whatsapp:
      'https://wa.me/923104090514?text=Hi%20Abdullah%2C%20I%20found%20you%20through%20devabdullah.com.%20',
    linkedin: 'https://www.linkedin.com/in/m-abdullah-ahmad/',
  },
} as const;

export const jobs = [
  {
    from: '2023',
    dates: 'Nov 2023 to now',
    company: 'EigenSol',
    href: 'https://eigensol.com',
    title: 'Technical Lead, AI and full-stack SaaS engineer',
    line: 'I design, write and run AI platforms and SaaS products for hotels, freight teams, dealers and property firms.',
    points: [
      'Architect and build SaaS platforms with React, Next.js, Node.js and Laravel, end to end.',
      'Develop AI agents and voice assistants with OpenAI, Claude and MCP for sales, hotels and marketing.',
      'Built the data pipelines and PostgreSQL search behind CarrierScout.',
      'Engineered car visualizers covering 44 car configurations and 100+ variants, with live pricing and orders.',
      'Lead code reviews, automated testing and deployments on AWS, Google Cloud and Docker.',
    ],
  },
  {
    from: '2021',
    dates: 'Sep 2021 to Oct 2023',
    company: 'IrvineTek',
    href: 'https://irvinetek.com/',
    title: 'Senior Software Engineer',
    line: 'I led work on hospital, legal and hiring software, where a mistake lands on somebody’s desk the same morning.',
    points: [
      'Delivered Camden Health System, hospital management with 25+ modules used in 40+ hospitals.',
      'Built Best Case and Legal Pro System for law firms, and Planet Hiring for screening and video interviews.',
      'Delivered Help Are Us, a charity e-commerce platform, with React and DigitalOcean.',
    ],
  },
  {
    from: '2020',
    dates: 'Jan 2020 to Jul 2021',
    company: 'Microtech IT Solutions',
    title: 'Web Developer',
    line: 'I built three custom web projects from database to browser with Laravel, Django and jQuery.',
    points: [
      'Built backend features and responsive interfaces for 3 custom projects with Laravel, Django and jQuery.',
    ],
  },
  {
    from: '2019',
    dates: 'Jul 2019 to Dec 2019',
    company: 'CodeLab IT Solutions',
    title: 'Junior Web Developer',
    line: 'My first full-time job, a year after an internship in the same office: PHP, Laravel, Vue and a box of Arduinos.',
    points: [
      'Contributed to 3 team projects with PHP, Laravel and Vue.js, following an internship in 2018.',
    ],
  },
] as const;

export const education = [
  {
    title: 'BS Artificial Intelligence',
    place: 'University of Management and Technology, Lahore',
    dates: 'Oct 2020 to Aug 2024',
  },
  {
    title: 'Intermediate in Computer Science',
    place: 'Punjab Group of Colleges. 994 out of 1100',
    dates: '2018 to 2020',
  },
] as const;

export const skills = [
  {
    label: 'Frontend',
    items:
      'React, Next.js, TypeScript, JavaScript, Angular, Vue.js, Tailwind CSS',
  },
  {
    label: 'Backend',
    items:
      'Node.js, Express, Python, Django, PHP, Laravel, REST, GraphQL, WebSockets',
  },
  {
    label: 'AI and automation',
    items:
      'OpenAI, Claude, AI agents, voice agents, MCP, n8n, TensorFlow, computer vision',
  },
  {
    label: 'Data and cloud',
    items:
      'PostgreSQL, MySQL, MongoDB, Supabase, AWS, Google Cloud, Docker, Linux, Nginx, CI/CD',
  },
  {
    label: 'Integrations',
    items:
      'Stripe, PayPal, Authorize.net, QuickBooks, Shopify, WhatsApp, CRMs, Web3',
  },
] as const;
