# devabdullah.com

Portfolio of Abdullah Ahmad. Next.js, TypeScript, Tailwind, Three.js (React
Three Fiber), Theatre.js and Lenis.

```bash
npm ci --ignore-scripts
npm run dev      # http://localhost:3000
npm run check    # lint, types, formatting and production build
```

## Where things are

| Path                  | What it holds                                               |
| --------------------- | ----------------------------------------------------------- |
| `content/profile.ts`  | Contact details, jobs, education, skills                    |
| `content/cases.ts`    | The seven case studies                                      |
| `content/work.ts`     | Every project on the Projects page, with its filters        |
| `content/offers.ts`   | Prices, packages, extras, and the days and hours for calls  |
| `content/tools.ts`    | The tools drawer, and small free tools once there are any   |
| `content/stills.ts`   | Pictures from the film that open the other pages            |
| `film/scenes.ts`      | Texts of the film and the second each one appears           |
| `film/timeline.ts`    | Camera and scene movement                                   |
| `film/pace.ts`        | How much scrolling each part of the film gets               |
| `film/`               | The 3D scenes. Models and baked light are in `public/film/` |
| `components/home/`    | The home page around the film, and its ending               |
| `components/start/`   | The prices section and the window for calls and packages    |
| `components/moments/` | One interactive demo per project                            |
| `assets/`             | Pictures. `public/` holds the résumé and CV PDFs            |
| `styles/globals.css`  | Colors, type, glass and page covers                         |

`public/` also takes three files that appear on the site once they exist:
`abdullah.webp` (About photo), `Abdullah-Ahmad-Resume.pdf` and
`Abdullah-Ahmad-CV.pdf`. Rebuild after adding or replacing them.

Visitors who ask for reduced motion, or whose browser has no 3D, get a plain
version of the home page with the same content.

Files in `public/film/` are kept by browsers for a year. After changing one,
rename its numbered folder there and in `film/files.ts`.

The contact form opens the visitor's own email app with the message written, or
WhatsApp. It needs no server settings.
