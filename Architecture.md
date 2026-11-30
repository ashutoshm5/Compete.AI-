# Compete.Ai Architecture

This document describes the end-to-end system architecture, request lifecycle, and metrics computation pipeline for **Compete.Ai**.

---

## 1. System Architecture

Compete.Ai separates the static React client from the Gemini API key boundary. Both local development (`vite.config.ts` middleware) and production (`api/compare.ts` on Vercel) execute the exact same server handler so no API credentials are ever bundled into `dist/`.

```mermaid
flowchart TD
  subgraph Client["Client Browser (React 19 + Vite Bundle)"]
    Landing["Landing Page (src/App.tsx)"]
    Presets["Quick-Start Presets (SUGGESTION_PRESETS)"]
    PreGate["Client Pre-Check (validateComparisonQuery)"]
    Feedback["Feedback Banner (Ask Relevant Topics / API Notice)"]
    Cache["In-Memory Cache (datasetCache & recents)"]
    Dashboard["Dashboard Shell (ComparisonMetricsView)"]
    Explain["Plain-English Takeaways (SectionExplanation)"]
  end

  subgraph ServerBoundary["Server Boundary (No Key in Client Bundle)"]
    LocalVite["Vite Dev Middleware (vite.config.ts localCompareApiPlugin)"]
    VercelEdge["Vercel Routing (vercel.json /api/*)"]
    Handler["API Handler (api/compare.ts)"]
    EnvVars[".env / Vercel Env (GEMINI_API_KEY, GEMINI_MODEL)"]
  end

  subgraph ExternalAI["Google Gemini REST API"]
    Primary["gemini-3.5-flash-lite (Primary)"]
    Fallback["gemini-3.8-flash (Availability Fallback)"]
  end

  subgraph MetricsCore["Shared Metrics Engine (src/data/comparisonMetrics.ts)"]
    Sanitize["normalizeRow (Clamp & Validate)"]
    Assemble["assembleComparisonDataset (Rollups & Benchmarks)"]
    OfflineDemo["buildComparisonDataset (KNOWN_PROFILES / hashSeed)"]
  end

  Landing --> PreGate
  Presets --> PreGate
  PreGate -->|"Invalid / off-topic"| Feedback
  PreGate -->|"Valid query"| LocalVite
  PreGate -->|"Valid query"| VercelEdge
  LocalVite --> Handler
  VercelEdge --> Handler
  EnvVars --> Handler
  Handler --> Primary
  Primary -->|"Model unavailable"| Fallback
  Primary -->|"relevant: false"| Feedback
  Primary -->|"relevant: true + rows"| Sanitize
  Fallback -->|"relevant: true + rows"| Sanitize
  Sanitize --> Assemble
  Assemble -->|"ComparisonDataset"| Cache
  Feedback -->|"Optional offline preview"| OfflineDemo
  OfflineDemo --> Cache
  Cache --> Dashboard
  Dashboard --> Explain
```

---

## 2. Metrics Architecture

Rather than letting the LLM compute sums, percentages, averages, and spreads independently (which can drift out of sync), Gemini outputs only normalized per-company metric rows (`CompanyMetricRow[]`). The shared metrics engine (`assembleComparisonDataset`) then deterministically derives every category rollup, strategic index, benchmark gap, and plain-English explanation from those exact rows.

```mermaid
flowchart LR
  subgraph InputRows["1. Per-Company Base Metrics (CompanyMetricRow[])"]
    Core["Identity & Overall: company, overallScore (0-100), momentumDelta (-50..100%)"]
    Pillars["4 Pillar Scores (0-100): productScore, pricingScore, hiringScore, partnershipScore"]
    Signals["6 Signal Counts: productCount, pricingCount, hiringCount, partnershipCount, fundingCount, leadershipCount"]
    Trust["Quality Signals: highImpactRatio (0-100%), sourceConsensus (1.0-5.0), dominantCategory"]
  end

  subgraph DerivedEngine["2. Deterministic Aggregation (assembleComparisonDataset)"]
    SortedRows["Ranked Rows: sorted descending by overallScore"]
    CatRollup["Category Rollups (categories x 6): totalSignals, avgScore, sharePct, leaderCompany, leaderScore, runnerUpCompany, spread"]
    StratRollup["Strategic Moves (strategicMetrics, top 6): metricLabel, impactScore, confidencePct, consensusSources, velocityDelta"]
    BenchRollup["Watchlist Benchmarks (benchmarks x 5): leaderCompany, leaderValue, watchlistAvg, gapDelta"]
  end

  subgraph Views["3. Dashboard Tabs & Plain-English Synthesis"]
    BriefTab["Brief Tab: 4 KPI Cards + Ranked ScoreBar Table + buildBriefExplanation"]
    CatTab["Categorical Updates Tab: 6 Category Cards + Signal Count Table + buildCategoricalExplanation"]
    StratTab["Strategic Moves Tab: Lead Metric + Impact Bar + Confidence/Consensus Table + buildStrategicExplanation"]
    DigestTab["C-2-C Digest Tab: Company A vs B 7-Metric Net Delta Table + buildDigestExplanation"]
    TakeawaysTab["Takeaways Tab: 5 Benchmark Leader vs Watchlist Avg Table + buildTakeawaysExplanation"]
  end

  Core --> SortedRows
  Pillars --> SortedRows
  Signals --> CatRollup
  Trust --> StratRollup
  SortedRows --> CatRollup
  SortedRows --> StratRollup
  SortedRows --> BenchRollup

  SortedRows --> BriefTab
  CatRollup --> CatTab
  Signals --> CatTab
  StratRollup --> StratTab
  SortedRows --> DigestTab
  BenchRollup --> TakeawaysTab
```

### Metric Formulas & Constraints

| Metric Group | Field / Output | Range / Formula | Rendered In |
| --- | --- | --- | --- |
| **Composite** | `overallScore` | Integer `1..100` | Brief (`ScoreBar`, Top KPI), Strategic (`impactScore`), C-2-C Digest, Takeaways (`Composite Index`) |
| **Momentum** | `momentumDelta` | Integer `-50..100` (%) | Brief (`DeltaPill`, Peak Momentum KPI), Strategic (`velocityDelta`), C-2-C Digest |
| **Pillar Scores** | `productScore`, `pricingScore`, `hiringScore`, `partnershipScore` | Integer `1..100` each | Brief table, C-2-C Digest, Takeaways |
| **Category Signal Counts** | `productCount`, `pricingCount`, `hiringCount`, `partnershipCount`, `fundingCount`, `leadershipCount` | Non-negative integers | Categorical updates table + `totalSignals` & `sharePct` cards |
| **Funding & Leadership Scores** | Derived category score | Funding: `min(96, 65 + fundingCount * 14)` / Leadership: `min(94, 62 + leadershipCount * 15)` | Categorical updates (`leaderScore`, `avgScore`, `spread`) |
| **Category Spread** | `spread` | `leaderScore - lowestScore` across cohort | Categorical updates cards + explanation |
| **Impact & Confidence** | `highImpactRatio`, `sourceConsensus`, `confidencePct` | `confidencePct = min(98, 84 + round(sourceConsensus * 2.5))` | Brief (`Impact %`), Strategic Moves (`Confidence`, `Consensus`), C-2-C Digest |
| **Benchmark Lead Gap** | `gapDelta` | `+(leaderScore - watchlistAvg) pts` across 5 dimensions | Takeaways table + explanation |

---

## 3. Request & Relevance-Gate Sequence

```mermaid
sequenceDiagram
  actor User
  participant UI as App.tsx (Client)
  participant Gate as validateComparisonQuery
  participant API as api/compare.ts
  participant Gemini as Gemini API (3.5-flash-lite)
  participant Engine as assembleComparisonDataset

  User->>UI: Enter query & press Enter
  UI->>Gate: Pre-validate input
  alt Empty, filler, or general non-company question
    Gate-->>UI: valid: false
    UI-->>User: Show "Ask relevant topics" banner
  else Potential company/product query
    UI->>API: POST /api/compare (query)
    API->>API: Read GEMINI_API_KEY from env
    alt Missing API key
      API-->>UI: 503 MISSING_API_KEY
      UI-->>User: Show API notice + optional offline preview
    else API key present
      API->>Gemini: generateContent (JSON schema + relevance gate)
      alt Off-topic query (relevant=false)
        Gemini-->>API: relevant=false + reason
        API-->>UI: 200 relevant=false + message
        UI-->>User: Show "Ask relevant topics" banner
      else Valid comparison (relevant=true)
        Gemini-->>API: relevant=true + rows
        API->>Engine: normalizeRow + assembleComparisonDataset
        Engine-->>API: ComparisonDataset
        API-->>UI: 200 relevant=true + dataset
        UI-->>User: Cache dataset & open Dashboard
      end
    end
  end
```

---

## 4. Security & Deployment Design

- **Key Isolation**: `.env` is ignored by `.gitignore` (`.env*`). Neither `api/compare.ts` nor `GEMINI_API_KEY` is referenced by any browser module; `vite.config.ts` only mounts `localCompareApiPlugin` when `apply: 'serve'` (development mode).
- **Exact Cohort Matching**: When the user provides 2 or more company/product names (e.g., `dgx spark and rtx spark`), both `SYSTEM_INSTRUCTION` in `api/compare.ts` and `parseCompaniesFromQuery` in `src/data/comparisonMetrics.ts` preserve the exact requested items without padding unrequested competitors. Only single-name queries expand with peer competitors.
- **Vercel Hosting**: [vercel.json](./vercel.json) configures Vite static output (`dist/`) while routing `/api/compare` directly to the Vercel Serverless Function in [api/compare.ts](./api/compare.ts).
