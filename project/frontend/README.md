# devabdullah.com

Portfolio of Abdullah Ahmad. Next.js, TypeScript, plain CSS, Motion and Lenis.

```bash
npm ci --ignore-scripts
npm run dev      # http://localhost:3000
npm run check    # lint, types, formatting and production build
```

## Where things are

| Path                     | What it holds                                    |
| ------------------------ | ------------------------------------------------ |
| `content/profile.ts`     | Contact details, jobs, education, skills         |
| `content/cases.ts`       | The seven case studies                           |
| `content/work.ts`        | Every project on the Work page, with its filters |
| `content/car.json`       | Part outlines and list prices of the car demo    |
| `components/Machine.tsx` | The simulation at the top of the home page       |
| `components/moments/`    | One interactive demo per project                 |
| `assets/`                | Pictures. `public/` holds the résumé and CV PDFs |
| `styles/globals.css`     | Colors, type and layout                          |

`public/` also takes three files that appear on the site once they exist:
`abdullah.webp` (About photo), `Abdullah-Ahmad-Resume.pdf` and
`Abdullah-Ahmad-CV.pdf`. Rebuild after adding or replacing them.

The contact form needs SMTP or Resend settings, see `.env.example`. Without
them it offers the visitor a filled-in email instead.
