export interface Tool {
  name: string;
  text: string;
  href: string;
}

/** Add a small free tool here and it appears on /tools. */
export const tools: Tool[] = [];

/** What is in the drawer: a name and its place in public/film/logos.webp. */
export const drawer: { title: string; items: [name: string, at: number][] }[] =
  [
    {
      title: 'Languages',
      items: [
        ['JavaScript', 2],
        ['TypeScript', 3],
        ['Python', 1],
        ['PHP', 7],
        ['Java', 4],
        ['C', 5],
        ['C++', 6],
        ['Bash', 45],
        ['HTML5', 8],
        ['CSS', 9],
      ],
    },
    {
      title: 'Websites and apps',
      items: [
        ['React', 15],
        ['Vue.js', 16],
        ['Node.js', 17],
        ['Express', 18],
        ['Laravel', 24],
        ['Tailwind CSS', 12],
        ['Bootstrap', 13],
        ['MUI', 14],
        ['Sass', 10],
        ['jQuery', 11],
      ],
    },
    {
      title: 'Data',
      items: [
        ['PostgreSQL', 20],
        ['MySQL', 23],
        ['MongoDB', 19],
        ['Supabase', 21],
        ['Neo4j', 22],
      ],
    },
    {
      title: 'Servers and cloud',
      items: [
        ['Linux', 0],
        ['Docker', 25],
        ['Nginx', 26],
        ['AWS', 27],
        ['Google Cloud', 56],
        ['Cloudflare', 28],
        ['Vercel', 29],
        ['Netlify', 30],
        ['cPanel', 31],
        ['XAMPP', 32],
      ],
    },
    {
      title: 'AI and numbers',
      items: [
        ['Claude', 34],
        ['OpenAI', 35],
        ['MCP', 36],
        ['Groq', 37],
        ['n8n', 33],
        ['TensorFlow', 38],
        ['scikit-learn', 39],
        ['NumPy', 41],
        ['pandas', 42],
        ['Matplotlib', 40],
        ['Jupyter', 43],
      ],
    },
    {
      title: 'Payments and platforms',
      items: [
        ['Stripe', 52],
        ['PayPal', 51],
        ['Authorize.net', 53],
        ['Ethereum', 54],
        ['Binance', 55],
        ['Meta', 57],
        ['LinkedIn', 58],
        ['Slack', 59],
      ],
    },
    {
      title: 'On the desk',
      items: [
        ['VS Code', 44],
        ['GitHub', 46],
        ['Android Studio', 47],
        ['Raspberry Pi', 48],
        ['Arduino', 49],
        ['ESP32', 50],
      ],
    },
  ];
