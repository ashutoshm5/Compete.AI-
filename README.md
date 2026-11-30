# Compete.Ai

**Your Competition, Under Intelligence.**

Compete.Ai is a competitive-intelligence web application that compares companies, brands, startups, software tools, and hardware products across five structured analytical views, complete with plain-language takeaways under every section.

---

## Key Features

- **Company & Product Comparison**: Enter two or more company/product names (e.g., `Nvidia DGX Spark vs RTX Spark` or `Cursor, Windsurf, GitHub Copilot`) to compare only the requested items, or enter a single name to benchmark it against peer competitors.
- **5 Analytical Dashboard Tabs**:
  - **Brief** — Top KPI cards, ranked composite score bars, momentum deltas, pillar scores, and high-impact ratios.
  - **Categorical updates** — Signal counts, share percentages, averages, and competitive spread across Product, Pricing, Hiring, Partnership, Funding, and Leadership.
  - **Strategic Moves** — Each leader's dominant velocity index, impact score, confidence percentage, source consensus, and velocity change.
  - **C-2-C Digest** — Interactive head-to-head comparison between any two companies in the cohort across 7 dimensions.
  - **Takeaways** — Category leaders benchmarked against the watchlist average and lead gap.
- **Plain-English Summaries (`SectionExplanation`)**: Every tab renders a dynamically computed summary in simple words directly beneath its bars and tables.
- **Off-Topic Relevance Gate**: Queries unrelated to companies, brands, or products (e.g., weather, recipes, general trivia, greetings) stay on the landing page with an **Ask relevant topics** prompt.
- **Server-Side API Key Routing**: `GEMINI_API_KEY` is read strictly on the server (via `.env` locally and Vercel Environment Variables in production) and is never embedded in the client bundle.

---

## High-Level Architecture

```mermaid
flowchart LR
  User["User Browser (React 19 UI)"] -->|"1. Search query"| PreCheck["validateComparisonQuery (Client Gate)"]
  PreCheck -->|"Off-topic"| Prompt["Ask Relevant Topics Banner"]
  PreCheck -->|"Valid query"| ApiCall["POST /api/compare"]
  ApiCall -->|"Local dev"| ViteMW["Vite Dev Middleware (vite.config.ts)"]
  ApiCall -->|"Production"| VercelFn["Vercel Serverless Function (api/compare.ts)"]
  ViteMW --> Handler["compareHandler + .env"]
  VercelFn --> Handler
  Handler -->|"x-goog-api-key"| Gemini["Google Gemini API (gemini-3.5-flash-lite)"]
  Gemini -->|"Rows or relevant:false"| Rollup["assembleComparisonDataset"]
  Rollup -->|"ComparisonDataset"| Dashboard["ComparisonMetricsView + SectionExplanation"]
```

For the complete system and metrics architecture diagrams, see [Architecture.md](./Architecture.md).

---

## Tech Stack

- **Frontend**: React 19, TypeScript 5.7, Vite 8, Tailwind CSS v4
- **Backend / Serverless**: Node.js HTTP handler (`api/compare.ts`) deployed on Vercel
- **AI Provider**: Google Gemini REST API (`gemini-3.5-flash-lite` default, `gemini-3.8-flash` fallback)
- **Formatting**: `oxfmt`

---

## Project Structure

```text
.
├── api/
│   └── compare.ts                     # Vercel serverless route & Gemini integration
├── public/
│   ├── favicon.png                    # Compete.Ai browser tab icon
│   └── assets/                        # Landing illustrations & nav icons
├── src/
│   ├── components/
│   │   ├── ComparisonMetricsView.tsx  # 5-tab metrics dashboard
│   │   └── SectionExplanation.tsx     # Plain-English takeaways per tab
│   ├── data/
│   │   └── comparisonMetrics.ts       # Types, validation, dataset assembly & demo data
│   ├── App.tsx                        # Landing search, caching, recents & shell
│   ├── index.css                      # Tailwind v4 + custom dark glass UI styles
│   └── main.tsx                       # React entrypoint
├── .figma/make/site.json              # Site title ("Compete.Ai") & icon config
├── .env                               # Local API key (gitignored via .env*)
├── index.html                         # HTML shell
├── package.json                       # Scripts & dependencies
├── tsconfig.json                      # TypeScript config (includes src, api, vite.config.ts)
├── vercel.json                        # Vercel Vite framework & SPA rewrite config
├── vite.config.ts                     # Vite config + dev-only /api/compare middleware
├── Architecture.md                    # System & metrics architecture diagrams
└── README.md                          # Project documentation
```

---

## Getting Started (Local Development)

### 1. Install dependencies

```bash
npm install
```

### 2. Configure your API key in `.env`

Open `.env` at the project root and paste your Google Gemini API key (do **not** prefix it with `VITE_`):

```env
GEMINI_API_KEY=your_gemini_api_key_here
```

Optional environment variables:
- `GOOGLE_API_KEY` — Supported as an alias if `GEMINI_API_KEY` is not set.
- `GEMINI_MODEL` — Optional model override (defaults to `gemini-3.5-flash-lite`).

### 3. Run the development server

```bash
npm run dev
```

Vite starts on `$PORT` (default `8443`) and mounts `POST /api/compare` locally using your `.env` values.

### Available Scripts

| Command | Description |
| --- | --- |
| `npm run dev` | Start Vite dev server with local `/api/compare` middleware |
| `npm run build` | Build production static bundle to `dist/` |
| `npm run preview` | Preview production `dist/` build locally |
| `npm run format` | Format codebase with `oxfmt` |
| `npx tsc --noEmit` | Run strict TypeScript type checking across `src`, `api`, and `vite.config.ts` |

---

## Deploying to Vercel

1. Push the repository to GitHub (note that `.env*` is ignored by `.gitignore`, so your local `.env` is never committed).
2. Import the project in **Vercel** — [vercel.json](./vercel.json) configures Vite as the framework and preserves `/api/*` routing alongside SPA fallback rewrites.
3. In **Vercel Project Settings → Environment Variables**, add:
   - **Name**: `GEMINI_API_KEY`
   - **Value**: *your Gemini API key*
4. Deploy. `api/compare.ts` runs as a Vercel Serverless Function and `dist/` contains zero API secrets.
