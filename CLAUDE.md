# getoios — OIOS marketing site (getoios.com)

The OIOS marketing website. Next.js 16 (App Router) · React 19 · TypeScript 5.9 · Tailwind v4. Animations via `motion` + GSAP. Integrations: Resend (email), Cal.com (scheduling). See `README.md` for the full stack, env vars, and API-route table.

## Layout
- `src/app/` — App Router pages (`privacy/`, `terms/`, `sms/`; `/` is the static front door in `public/jarvis/`, served by a `beforeFiles` rewrite, so there is no root `page.tsx`; every old page address redirects to it in `next.config.ts`) and `api/` (2 routes: calcom, handoff).
- `src/components/` — React components. `src/lib/` — utilities (rate-limit, sanitize). `src/hooks/` — hooks.
- `public/` — static assets.

## Commands
- `npm run dev` — dev server at http://localhost:3000
- `npm run build` — production build (run before pushing)
- `npm test` — Playwright tests (covers pages + API routes); `npm run test:ui` to debug
- `npm run lint` — ESLint

## Gotchas
- **Deploy = Vercel auto-deploy from `main`.** Manual: `npx vercel --prod`. Vercel project `getoios` (team `omniaintelligenceai`); repo `omniaintelligenceteam-ctrl/silent-ai-partner`. Account for build lag + CDN cache before calling a change live.
- Env vars live in `.env.local` (values in `reference_access_credentials.md`); never commit secrets.
- Every API route must keep its rate limiting + input sanitization (`src/lib/`).
- `next.config.ts` whitelists remote image hosts (unsplash, videos.getoios.com, `*.r2.dev`, R2). New external image sources must be added there or `next/image` will throw.

## Wes's decisions
- A merge to `main` deploys the public site. Open a pull request, and merge only on his yes for that slice.
- Keep his name off public pages (12 Nov 2026: "remove my name").
- No 3D hero (he turned one down on 15 Nov 2026). No Day 1-7 install checklist and no month-to-month terms on the page.
- The company name is "Omnia AI Intelligence" (27 Oct 2026). The mark is the Omnia icon of brand kit v5.
- Pictures: natural light, a real room, a person who is present but not the subject. Write the prompts and hand them to him: he makes the pictures himself unless he asks.

## Testing traps
- `OIOS_TEST_URL=http://127.0.0.1:PORT npx playwright test tests/pages`, against `npx next start -p PORT`.
- A real post to the live form emails the team and needs his yes each time. Never run `tests/api` against a preview or the live site.
- Wait for the Vercel preview status before a merge, or production may not deploy.
- JPG, PNG, GIF, ICO and SVG files are cached for a year (`vercel.json`), so a changed one needs a new file name.

## Brand & copy
This is customer-facing OIOS surface — follow brand-voice + anti-AI-tells rules from the global CLAUDE.md before editing any visible copy. Never reference pricing numbers; tier names are capability levels only.
