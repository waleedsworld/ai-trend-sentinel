<div align="center">

# AI Trend Sentinel 🛰️

### Your crypto trading command center — live coin **sentiment**, **whale** movements, and **profit/loss predictions**, all in one calm, dark-mode dashboard.

Stand watch over the market so you don't have to squint at ten tabs at once.

[![License: MIT](https://img.shields.io/badge/License-MIT-22c55e.svg)](LICENSE)
[![React 18](https://img.shields.io/badge/React-18-61dafb?logo=react&logoColor=white)](https://react.dev/)
[![TypeScript](https://img.shields.io/badge/TypeScript-5-3178c6?logo=typescript&logoColor=white)](https://www.typescriptlang.org/)
[![Vite](https://img.shields.io/badge/Vite-5-646cff?logo=vite&logoColor=white)](https://vitejs.dev/)
[![Tailwind CSS](https://img.shields.io/badge/Tailwind-3-38bdf8?logo=tailwindcss&logoColor=white)](https://tailwindcss.com/)
[![Supabase](https://img.shields.io/badge/Supabase-Auth%20%26%20Edge-3ecf8e?logo=supabase&logoColor=white)](https://supabase.com/)
[![PRs Welcome](https://img.shields.io/badge/PRs-welcome-brightgreen.svg)](#-contributing)

![AI Trend Sentinel demo](assets/demo.gif)

<sub>▶️ Live walkthrough — swap `assets/demo.gif` with your own screen recording.</sub>

</div>

---

AI Trend Sentinel pulls market chatter, on-chain whale activity, and Binance market data into a single React dashboard, then layers sentiment scoring and prediction views on top. It's built for the moment you want the *shape* of the market at a glance — bullish, bearish, or just plain choppy — without drowning in raw numbers.

![AI Trend Sentinel dashboard walkthrough](assets/demo.gif)

<p align="center"><em>The Sentinel dashboard — profit/loss cards, live performance chart, market-sentiment gauges, and a whale-activity feed on one screen.</em></p>

> Prefer a still? See the full-resolution [dashboard screenshot](assets/dashboard.png).

## 📑 Table of Contents

- [Features](#-features)
- [Tech Stack](#-tech-stack)
- [Getting Started](#-getting-started)
- [Configuration](#-configuration)
- [Project Structure](#️-project-structure)
- [Available Scripts](#-available-scripts)
- [Live Demo](#-live-demo)
- [Contributing](#-contributing)
- [License](#-license)

---

## ✨ Features

- **Sentinel Dashboard** — profit/loss cards, an interactive performance chart, market-sentiment gauges, and a whale-activity feed on one screen.
- **Coin Sentiment** — per-coin bullish / neutral / bearish scoring sourced from live market chatter, with an "Overall Market" mode when you just want the vibe.
- **Predictions Suite** — profit predictions, loss predictions, a combined overview, and a settings page to tune the thresholds that matter to you.
- **Trading Views** — bought, sold, and volatile trade breakdowns, plus an all-trades ledger.
- **Assets & Leverage** — portfolio overview, asset distribution and profit charts, spent-vs-profit tracking, and a leverage view.
- **Whale Watch** — a live table of large trades so the big splashes don't sneak past you.
- **Light & dark themes** — one click, and it remembers your choice.
- **Fully responsive** — the sidebar folds away on mobile and every card reflows cleanly down to phone width.
- **Supabase auth** — sign in / sign up baked in via Supabase Auth UI.

![Predictions](docs/media/predictions.png)

![All Coins](docs/media/coins.png)

<p align="center"><img src="docs/media/mobile-dashboard.png" alt="Mobile dashboard" width="320" /></p>

---

## 🧰 Tech Stack

| Layer | What we used |
| --- | --- |
| Framework | **React 18** + **TypeScript** |
| Build tool | **Vite 5** (SWC) |
| UI | **shadcn/ui** (Radix primitives) + **Tailwind CSS** |
| Charts | **Recharts** |
| Data | **@tanstack/react-query** |
| Backend / auth | **Supabase** (auth + Deno edge functions) |
| Routing | **React Router 6** |
| Icons | **lucide-react** |
| Forms & validation | **react-hook-form** + **zod** |

---

## 🚀 Getting Started

### Prerequisites

You'll need just two things installed:

- **Node.js 18+** — check with `node -v`. Don't have it? Grab it from [nodejs.org](https://nodejs.org/) or install via [nvm](https://github.com/nvm-sh/nvm#installing-and-updating).
- **npm** — ships with Node, so if Node's in, you're set (`npm -v` to confirm).

### Install & run

```bash
# 1. Clone the repo
git clone https://github.com/waleedsworld/ai-trend-sentinel.git
cd ai-trend-sentinel

# 2. Install dependencies
npm install

# 3. Fire up the dev server
npm run dev
```

Vite will print a local URL (usually `http://localhost:8080`). Open it and you're watching the market. 🛰️

### Build for production

```bash
npm run build      # outputs to dist/
npm run preview    # serve the production build locally
```

---

## 🧪 Testing

Unit and component tests run on [Vitest](https://vitest.dev/) + Testing Library; end-to-end smoke tests run on [Playwright](https://playwright.dev/).

```bash
npm run test           # unit + component tests (jsdom)
npm run test:watch     # watch mode
npm run test:coverage  # coverage report (text + html)
npm run test:e2e       # Playwright smoke tests (builds & serves the app)
```

What's covered:

- **Unit** — profit/loss and prediction math (`src/utils/predictionCalculations`), cumulative chart aggregation (`src/utils/chartDataProcessing`), and the trade-alert queue/rate-limit logic (`src/utils/notificationService`).
- **Component / hook** — the sentiment stats card, the `useTheme` dark/light toggle, and the 404 page.
- **End-to-end** — the SPA boots, the dashboard shell and Sign In dialog render, and unknown routes fall through to the 404 page with a working link home.

CI runs the whole suite plus a production build on every push and pull request (`.github/workflows/ci.yml`).

---

## 🔌 Configuration

The Supabase project is wired up in `src/integrations/supabase/client.ts` using a **public anon key** (safe to ship in the client — that's what it's for). If you want to point the app at your own Supabase project:

1. Create a project at [supabase.com](https://supabase.com/).
2. Swap `SUPABASE_URL` and the anon key in `src/integrations/supabase/client.ts`.
3. Deploy the edge functions under `supabase/functions/` (Binance spot/margin/trades/whales proxies) with the Supabase CLI.

The sentiment and coin-search data come from a hosted market API; if those endpoints are unreachable the dashboard degrades gracefully to sensible defaults instead of crashing.

---

## 🗂️ Project Structure

```
src/
├── components/      # dashboard, coins, trading, assets, theme, and shadcn ui/
├── pages/           # one file per route (Dashboard, Predictions, Trading, …)
├── hooks/           # use-theme, use-mobile, use-toast
├── lib/             # binance helpers + utils
├── services/        # volatile-trade service
├── utils/           # chart data processing, prediction calcs, notifications
└── integrations/    # supabase client + generated types
supabase/functions/  # edge functions (Binance proxies, IP, orders)
```

---

## 📜 Available Scripts

| Command | What it does |
| --- | --- |
| `npm run dev` | Start the Vite dev server with hot reload. |
| `npm run build` | Type-check and build the production bundle into `dist/`. |
| `npm run build:dev` | Build in development mode (unminified, source-mapped). |
| `npm run preview` | Serve the production build locally for a final look. |
| `npm run lint` | Run ESLint across the project. |

---

## 🧭 Live Demo

Live demo — **deploying soon.**

---

## 🤝 Contributing

Contributions are welcome! If you spot a bug or have an idea:

1. Fork the repo and create a branch (`git checkout -b feat/your-idea`).
2. Make your change and keep the build green (`npm run build` and `npm run lint`).
3. Open a pull request describing what you changed and why.

For anything larger, open an issue first so we can talk it through.

---

## 📜 License

Released under the [MIT License](LICENSE). Trade responsibly — this dashboard is a lookout, not financial advice. 📈
