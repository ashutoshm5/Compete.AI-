export type ComparisonTabId =
  | 'brief'
  | 'categorical'
  | 'strategic'
  | 'digest'
  | 'pricing'
  | 'takeaways';

export type ComparisonEntityType = 'products' | 'companies';

export interface ProductPricingItem {
  product: string;
  startingPrice: string;
  pricingModel: string;
  tiersSummary: string;
  valueScore: number;
  priceTierLabel: string;
}

export type MetricCategory =
  | 'Product'
  | 'Pricing'
  | 'Hiring'
  | 'Partnership'
  | 'Funding'
  | 'Leadership';

export interface CompanyMetricRow {
  company: string;
  overallScore: number;
  momentumDelta: number;
  productCount: number;
  productScore: number;
  pricingCount: number;
  pricingScore: number;
  hiringCount: number;
  hiringScore: number;
  partnershipCount: number;
  partnershipScore: number;
  fundingCount: number;
  leadershipCount: number;
  highImpactRatio: number;
  sourceConsensus: number;
  dominantCategory: MetricCategory;
}

export interface StrategicMetricItem {
  id: string;
  company: string;
  metricLabel: string;
  category: MetricCategory;
  impactScore: number;
  confidencePct: number;
  consensusSources: number;
  velocityDelta: string;
}

export interface CategoryComparisonMetric {
  category: MetricCategory;
  totalSignals: number;
  avgScore: number;
  sharePct: number;
  leaderCompany: string;
  leaderScore: number;
  runnerUpCompany: string;
  spread: number;
}

export interface BenchmarkMetric {
  dimension: string;
  leaderCompany: string;
  leaderValue: string;
  watchlistAvg: string;
  gapDelta: string;
}

export interface BriefPlainSummary {
  headline: string;
  reasons: string[];
}

export interface ComparisonDataset {
  queryLabel: string;
  comparisonType: ComparisonEntityType;
  companies: string[];
  rows: CompanyMetricRow[];
  categories: CategoryComparisonMetric[];
  strategicMetrics: StrategicMetricItem[];
  benchmarks: BenchmarkMetric[];
  pricingItems: ProductPricingItem[];
  briefSummary?: BriefPlainSummary;
}

export const SUGGESTION_PRESETS = [
  {
    label: 'AI Coding Agents (Cursor, Windsurf, Copilot, Claude Code, Replit, Lovable)',
    query: 'Cursor, Windsurf, GitHub Copilot, Claude Code, Replit, Lovable',
  },
  {
    label: 'Big Tech AI Race (Google, Meta, OpenAI, Anthropic, Microsoft, Perplexity)',
    query: 'Google, Meta, OpenAI, Anthropic, Microsoft, Perplexity',
  },
  {
    label: 'AI Compute & Chips (Nvidia, AMD, Intel, Qualcomm, Broadcom)',
    query: 'Nvidia, AMD, Intel, Qualcomm, Broadcom',
  },
];

const CATEGORIES: MetricCategory[] = [
  'Product',
  'Pricing',
  'Hiring',
  'Partnership',
  'Funding',
  'Leadership',
];

const KNOWN_PROFILES: Record<
  string,
  Omit<CompanyMetricRow, 'company'>
> = {
  cursor: {
    overallScore: 92,
    momentumDelta: 18,
    productCount: 7,
    productScore: 95,
    pricingCount: 2,
    pricingScore: 84,
    hiringCount: 5,
    hiringScore: 88,
    partnershipCount: 2,
    partnershipScore: 79,
    fundingCount: 1,
    leadershipCount: 1,
    highImpactRatio: 78,
    sourceConsensus: 3.8,
    dominantCategory: 'Product',
  },
  windsurf: {
    overallScore: 86,
    momentumDelta: 14,
    productCount: 5,
    productScore: 89,
    pricingCount: 2,
    pricingScore: 81,
    hiringCount: 6,
    hiringScore: 91,
    partnershipCount: 2,
    partnershipScore: 76,
    fundingCount: 1,
    leadershipCount: 0,
    highImpactRatio: 71,
    sourceConsensus: 3.2,
    dominantCategory: 'Hiring',
  },
  'github copilot': {
    overallScore: 89,
    momentumDelta: 11,
    productCount: 6,
    productScore: 87,
    pricingCount: 1,
    pricingScore: 77,
    hiringCount: 4,
    hiringScore: 82,
    partnershipCount: 5,
    partnershipScore: 94,
    fundingCount: 0,
    leadershipCount: 1,
    highImpactRatio: 74,
    sourceConsensus: 4.4,
    dominantCategory: 'Partnership',
  },
  'claude code': {
    overallScore: 88,
    momentumDelta: 16,
    productCount: 6,
    productScore: 93,
    pricingCount: 1,
    pricingScore: 75,
    hiringCount: 3,
    hiringScore: 80,
    partnershipCount: 3,
    partnershipScore: 85,
    fundingCount: 1,
    leadershipCount: 0,
    highImpactRatio: 80,
    sourceConsensus: 3.6,
    dominantCategory: 'Product',
  },
  replit: {
    overallScore: 79,
    momentumDelta: 9,
    productCount: 4,
    productScore: 80,
    pricingCount: 3,
    pricingScore: 86,
    hiringCount: 2,
    hiringScore: 72,
    partnershipCount: 3,
    partnershipScore: 81,
    fundingCount: 0,
    leadershipCount: 1,
    highImpactRatio: 62,
    sourceConsensus: 2.9,
    dominantCategory: 'Pricing',
  },
  lovable: {
    overallScore: 84,
    momentumDelta: 21,
    productCount: 5,
    productScore: 86,
    pricingCount: 2,
    pricingScore: 79,
    hiringCount: 3,
    hiringScore: 78,
    partnershipCount: 2,
    partnershipScore: 75,
    fundingCount: 2,
    leadershipCount: 1,
    highImpactRatio: 73,
    sourceConsensus: 3.9,
    dominantCategory: 'Funding',
  },
  google: {
    overallScore: 93,
    momentumDelta: 15,
    productCount: 8,
    productScore: 94,
    pricingCount: 3,
    pricingScore: 88,
    hiringCount: 6,
    hiringScore: 89,
    partnershipCount: 4,
    partnershipScore: 91,
    fundingCount: 1,
    leadershipCount: 1,
    highImpactRatio: 81,
    sourceConsensus: 4.7,
    dominantCategory: 'Product',
  },
  meta: {
    overallScore: 89,
    momentumDelta: 12,
    productCount: 6,
    productScore: 90,
    pricingCount: 1,
    pricingScore: 82,
    hiringCount: 7,
    hiringScore: 93,
    partnershipCount: 4,
    partnershipScore: 86,
    fundingCount: 0,
    leadershipCount: 2,
    highImpactRatio: 75,
    sourceConsensus: 4.5,
    dominantCategory: 'Hiring',
  },
  openai: {
    overallScore: 94,
    momentumDelta: 17,
    productCount: 7,
    productScore: 96,
    pricingCount: 4,
    pricingScore: 91,
    hiringCount: 5,
    hiringScore: 88,
    partnershipCount: 5,
    partnershipScore: 92,
    fundingCount: 2,
    leadershipCount: 1,
    highImpactRatio: 84,
    sourceConsensus: 4.9,
    dominantCategory: 'Product',
  },
  anthropic: {
    overallScore: 91,
    momentumDelta: 19,
    productCount: 6,
    productScore: 93,
    pricingCount: 2,
    pricingScore: 83,
    hiringCount: 5,
    hiringScore: 86,
    partnershipCount: 5,
    partnershipScore: 93,
    fundingCount: 2,
    leadershipCount: 1,
    highImpactRatio: 82,
    sourceConsensus: 4.3,
    dominantCategory: 'Partnership',
  },
  microsoft: {
    overallScore: 88,
    momentumDelta: 10,
    productCount: 6,
    productScore: 87,
    pricingCount: 2,
    pricingScore: 85,
    hiringCount: 4,
    hiringScore: 81,
    partnershipCount: 6,
    partnershipScore: 95,
    fundingCount: 0,
    leadershipCount: 1,
    highImpactRatio: 72,
    sourceConsensus: 4.6,
    dominantCategory: 'Partnership',
  },
  perplexity: {
    overallScore: 83,
    momentumDelta: 22,
    productCount: 5,
    productScore: 86,
    pricingCount: 2,
    pricingScore: 80,
    hiringCount: 4,
    hiringScore: 79,
    partnershipCount: 3,
    partnershipScore: 82,
    fundingCount: 2,
    leadershipCount: 1,
    highImpactRatio: 76,
    sourceConsensus: 3.5,
    dominantCategory: 'Funding',
  },
  nvidia: {
    overallScore: 95,
    momentumDelta: 19,
    productCount: 7,
    productScore: 97,
    pricingCount: 2,
    pricingScore: 84,
    hiringCount: 6,
    hiringScore: 90,
    partnershipCount: 6,
    partnershipScore: 95,
    fundingCount: 1,
    leadershipCount: 1,
    highImpactRatio: 86,
    sourceConsensus: 4.8,
    dominantCategory: 'Product',
  },
  amd: {
    overallScore: 85,
    momentumDelta: 14,
    productCount: 5,
    productScore: 87,
    pricingCount: 2,
    pricingScore: 88,
    hiringCount: 4,
    hiringScore: 81,
    partnershipCount: 4,
    partnershipScore: 84,
    fundingCount: 0,
    leadershipCount: 1,
    highImpactRatio: 74,
    sourceConsensus: 4.1,
    dominantCategory: 'Pricing',
  },
  intel: {
    overallScore: 72,
    momentumDelta: -4,
    productCount: 3,
    productScore: 71,
    pricingCount: 2,
    pricingScore: 76,
    hiringCount: 2,
    hiringScore: 64,
    partnershipCount: 3,
    partnershipScore: 75,
    fundingCount: 1,
    leadershipCount: 2,
    highImpactRatio: 58,
    sourceConsensus: 3.7,
    dominantCategory: 'Leadership',
  },
  qualcomm: {
    overallScore: 80,
    momentumDelta: 8,
    productCount: 4,
    productScore: 82,
    pricingCount: 1,
    pricingScore: 74,
    hiringCount: 3,
    hiringScore: 77,
    partnershipCount: 4,
    partnershipScore: 85,
    fundingCount: 0,
    leadershipCount: 1,
    highImpactRatio: 67,
    sourceConsensus: 3.4,
    dominantCategory: 'Partnership',
  },
  broadcom: {
    overallScore: 84,
    momentumDelta: 11,
    productCount: 4,
    productScore: 83,
    pricingCount: 2,
    pricingScore: 80,
    hiringCount: 3,
    hiringScore: 76,
    partnershipCount: 5,
    partnershipScore: 89,
    fundingCount: 1,
    leadershipCount: 0,
    highImpactRatio: 71,
    sourceConsensus: 3.9,
    dominantCategory: 'Partnership',
  },
};

function hashSeed(input: string): number {
  let hash = 0;
  for (let i = 0; i < input.length; i += 1) {
    hash = (hash * 31 + input.charCodeAt(i)) >>> 0;
  }
  return hash;
}

/**
 * Parses a user query into clean company/product names (clamped 2..10, padding or normalizing
 * natural phrases like "Google vs Meta..." into the compared cohort).
 */
export function parseCompaniesFromQuery(rawQuery: string): string[] {
  const cleaned = rawQuery.split(':')[0].trim();
  const parts = cleaned
    .split(/,|\bvs\.?\b|\band\b|\n/gi)
    .map((s) => s.replace(/\bfor\b.*$/i, '').trim())
    .filter((s) => s.length > 1);

  const unique: string[] = [];
  const seen = new Set<string>();
  for (const part of parts) {
    const key = part.toLowerCase();
    if (!seen.has(key)) {
      seen.add(key);
      unique.push(part);
    }
  }

  if (unique.length >= 2) {
    return unique.slice(0, 10);
  }

  // Only when user typed a single name, expand with relevant peers up to 5 for comparison
  const lowerSet = new Set(unique.map((u) => u.toLowerCase()));
  const fallbackPool = lowerSet.has('nvidia') || lowerSet.has('amd')
    ? ['Nvidia', 'AMD', 'Intel', 'Qualcomm', 'Broadcom']
    : lowerSet.has('google') || lowerSet.has('meta')
      ? ['Google', 'Meta', 'OpenAI', 'Anthropic', 'Microsoft']
      : ['Cursor', 'Windsurf', 'GitHub Copilot', 'Claude Code', 'Replit'];

  for (const peer of fallbackPool) {
    if (unique.length >= 5) break;
    if (!lowerSet.has(peer.toLowerCase())) {
      lowerSet.add(peer.toLowerCase());
      unique.push(peer);
    }
  }

  return unique;
}

function buildRowForCompany(company: string): CompanyMetricRow {
  const known = KNOWN_PROFILES[company.toLowerCase()];
  if (known) {
    return { company, ...known };
  }

  const h = hashSeed(company.toLowerCase());
  const productScore = 70 + (h % 26);
  const pricingScore = 66 + ((h >> 3) % 27);
  const hiringScore = 64 + ((h >> 6) % 28);
  const partnershipScore = 68 + ((h >> 9) % 26);
  const overallScore = Math.round(
    (productScore + pricingScore + hiringScore + partnershipScore) / 4
  );

  return {
    company,
    overallScore,
    momentumDelta: 4 + (h % 19),
    productCount: 3 + (h % 5),
    productScore,
    pricingCount: 1 + ((h >> 2) % 3),
    pricingScore,
    hiringCount: 2 + ((h >> 4) % 5),
    hiringScore,
    partnershipCount: 1 + ((h >> 5) % 5),
    partnershipScore,
    fundingCount: (h >> 7) % 2,
    leadershipCount: (h >> 8) % 2,
    highImpactRatio: 60 + (h % 25),
    sourceConsensus: Number((2.5 + ((h % 22) / 10)).toFixed(1)),
    dominantCategory: CATEGORIES[h % CATEGORIES.length],
  };
}

const OFF_TOPIC_PATTERN =
  /^(?:who|what|why|when|where|how|can you|could you|please|tell me|write|explain|define|solve|calculate|translate|summarize|give me|make me|recipe|weather|lyrics|poem|essay|story|joke|horoscope|symptoms)\b/i;

const FILLER_QUERY_PATTERN =
  /^(?:hi|hello|hey|yo|sup|ok|okay|yes|no|thanks|thank you|bye|test|testing|asdf+|qwerty+|123+|none|nothing|random)$/i;

const COMPARISON_HINT_PATTERN =
  /\b(?:compare|comparison|competitor|competitors|company|companies|product|products|brand|brands|startup|startups|app|apps|tool|tools|software|saas|vs\.?)\b/i;

export type QueryValidationResult =
  | { valid: true }
  | { valid: false; message: string };

/**
 * Fast pre-check for empty, gibberish, or obviously off-topic prompts before hitting the API.
 */
export function validateComparisonQuery(rawQuery: string): QueryValidationResult {
  const trimmed = rawQuery.trim();
  if (trimmed.length < 2 || !/[a-zA-Z]/.test(trimmed)) {
    return {
      valid: false,
      message:
        'Please ask about relevant topics — enter 1 to 10 company or product names to compare (for example: Cursor, Windsurf, GitHub Copilot).',
    };
  }

  if (FILLER_QUERY_PATTERN.test(trimmed)) {
    return {
      valid: false,
      message:
        'Please ask about relevant topics — Compete.AI only compares companies, brands, and products.',
    };
  }

  if (
    OFF_TOPIC_PATTERN.test(trimmed) &&
    !COMPARISON_HINT_PATTERN.test(trimmed) &&
    !trimmed.includes(',')
  ) {
    return {
      valid: false,
      message:
        'Please ask about relevant topics — Compete.AI is designed for comparing companies and products, not general questions.',
    };
  }

  return { valid: true };
}

const KNOWN_PRODUCT_PRICING: Record<
  string,
  Omit<ProductPricingItem, 'product'>
> = {
  cursor: {
    startingPrice: 'Free / $20/mo',
    pricingModel: 'Freemium Subscription',
    tiersSummary: 'Hobby Free • Pro $20 • Ultra $200',
    valueScore: 90,
    priceTierLabel: 'Mid-Tier',
  },
  windsurf: {
    startingPrice: 'Free / $15/mo',
    pricingModel: 'Freemium Subscription',
    tiersSummary: 'Free • Pro $15 • Teams $30',
    valueScore: 92,
    priceTierLabel: 'Value Leader',
  },
  'github copilot': {
    startingPrice: 'Free / $10/mo',
    pricingModel: 'Subscription',
    tiersSummary: 'Free • Pro $10 • Business $19',
    valueScore: 94,
    priceTierLabel: 'Entry',
  },
  'claude code': {
    startingPrice: '$20/mo or API',
    pricingModel: 'Subscription + Usage',
    tiersSummary: 'Pro $20 • Max $100+ • API pay-as-you-go',
    valueScore: 86,
    priceTierLabel: 'Premium',
  },
  replit: {
    startingPrice: 'Free / $20/mo',
    pricingModel: 'Freemium + Usage',
    tiersSummary: 'Starter Free • Core $20 • Teams $35',
    valueScore: 84,
    priceTierLabel: 'Mid-Tier',
  },
  lovable: {
    startingPrice: 'Free / $25/mo',
    pricingModel: 'Credit Subscription',
    tiersSummary: 'Free • Pro $25 • Business $50',
    valueScore: 82,
    priceTierLabel: 'Mid-Tier',
  },
};

const KNOWN_COMPANY_NAMES = new Set([
  'google',
  'meta',
  'openai',
  'anthropic',
  'microsoft',
  'perplexity',
  'nvidia',
  'amd',
  'intel',
  'qualcomm',
  'broadcom',
  'apple',
  'amazon',
  'tesla',
  'nike',
  'adidas',
]);

function inferComparisonType(
  companies: string[],
  rawQuery: string
): ComparisonEntityType {
  const knownProductsCount = companies.filter(
    (c) => KNOWN_PRODUCT_PRICING[c.toLowerCase()] !== undefined
  ).length;
  if (knownProductsCount > 0 && knownProductsCount >= companies.length / 2) {
    return 'products';
  }
  const knownCompaniesCount = companies.filter((c) =>
    KNOWN_COMPANY_NAMES.has(c.toLowerCase())
  ).length;
  if (knownCompaniesCount > 0 && knownCompaniesCount >= companies.length / 2) {
    return 'companies';
  }
  if (
    /\b(?:dgx|rtx|gtx|iphone|galaxy|pixel|macbook|ipad|watch|copilot|cursor|windsurf|spark|pro|max|ultra|mini|air|series)\b/i.test(
      rawQuery
    )
  ) {
    return 'products';
  }
  return 'companies';
}

function buildPricingItemsForRows(
  rows: CompanyMetricRow[]
): ProductPricingItem[] {
  return rows.map((row) => {
    const known = KNOWN_PRODUCT_PRICING[row.company.toLowerCase()];
    if (known) {
      return { product: row.company, ...known };
    }
    return {
      product: row.company,
      startingPrice: 'Custom / Varies',
      pricingModel: 'Commercial / Tiered',
      tiersSummary: 'Standard • Pro • Enterprise',
      valueScore: row.pricingScore,
      priceTierLabel: row.pricingScore >= 85 ? 'Competitive' : 'Standard',
    };
  });
}

/**
 * Generates deterministic comparison-only metrics across competitors or products.
 */
export function buildComparisonDataset(rawQuery: string): ComparisonDataset {
  const companies = parseCompaniesFromQuery(rawQuery);
  const rows = companies.map(buildRowForCompany);
  const comparisonType = inferComparisonType(companies, rawQuery);
  const pricingItems =
    comparisonType === 'products' ? buildPricingItemsForRows(rows) : [];
  return assembleComparisonDataset(
    rawQuery,
    rows,
    comparisonType,
    pricingItems
  );
}

/**
 * Derives category rollups, strategic metrics, and benchmarks from normalized company rows.
 */
export function assembleComparisonDataset(
  rawQuery: string,
  inputRows: CompanyMetricRow[],
  comparisonType: ComparisonEntityType = 'companies',
  pricingItems: ProductPricingItem[] = []
): ComparisonDataset {
  const rows = [...inputRows].sort((a, b) => b.overallScore - a.overallScore);
  const companies = rows.map((r) => r.company);

  const totalCategorySignals = rows.reduce(
    (sum, r) =>
      sum +
      r.productCount +
      r.pricingCount +
      r.hiringCount +
      r.partnershipCount +
      r.fundingCount +
      r.leadershipCount,
    0
  );

  const categories: CategoryComparisonMetric[] = CATEGORIES.map((category) => {
    const getCount = (r: CompanyMetricRow) => {
      switch (category) {
        case 'Product':
          return r.productCount;
        case 'Pricing':
          return r.pricingCount;
        case 'Hiring':
          return r.hiringCount;
        case 'Partnership':
          return r.partnershipCount;
        case 'Funding':
          return r.fundingCount;
        case 'Leadership':
          return r.leadershipCount;
      }
    };

    const getScore = (r: CompanyMetricRow) => {
      switch (category) {
        case 'Product':
          return r.productScore;
        case 'Pricing':
          return r.pricingScore;
        case 'Hiring':
          return r.hiringScore;
        case 'Partnership':
          return r.partnershipScore;
        case 'Funding':
          return Math.min(96, 65 + r.fundingCount * 14);
        case 'Leadership':
          return Math.min(94, 62 + r.leadershipCount * 15);
      }
    };

    const sorted = [...rows].sort((a, b) => getScore(b) - getScore(a));
    const totalSignals = rows.reduce((acc, r) => acc + getCount(r), 0);
    const avgScore = Math.round(
      rows.reduce((acc, r) => acc + getScore(r), 0) / rows.length
    );

    const leaderScore = getScore(sorted[0]);
    const lowestScore = getScore(sorted[sorted.length - 1]);

    return {
      category,
      totalSignals,
      avgScore,
      sharePct:
        totalCategorySignals > 0
          ? Math.round((totalSignals / totalCategorySignals) * 100)
          : 0,
      leaderCompany: sorted[0].company,
      leaderScore,
      runnerUpCompany: sorted[1]?.company ?? sorted[0].company,
      spread: leaderScore - lowestScore,
    };
  });

  const strategicMetrics: StrategicMetricItem[] = rows.slice(0, 6).map((r, idx) => ({
    id: `sm-${r.company}-${idx}`,
    company: r.company,
    metricLabel: `${r.dominantCategory} Velocity Index`,
    category: r.dominantCategory,
    impactScore: r.overallScore,
    confidencePct: Math.min(98, 84 + Math.round(r.sourceConsensus * 2.5)),
    consensusSources: Math.max(2, Math.round(r.sourceConsensus)),
    velocityDelta: `${r.momentumDelta >= 0 ? '+' : ''}${r.momentumDelta}%`,
  }));

  const avgOverall = Math.round(
    rows.reduce((s, r) => s + r.overallScore, 0) / rows.length
  );
  const avgProduct = Math.round(
    rows.reduce((s, r) => s + r.productScore, 0) / rows.length
  );
  const avgPricing = Math.round(
    rows.reduce((s, r) => s + r.pricingScore, 0) / rows.length
  );
  const avgHiring = Math.round(
    rows.reduce((s, r) => s + r.hiringScore, 0) / rows.length
  );
  const avgPartnership = Math.round(
    rows.reduce((s, r) => s + r.partnershipScore, 0) / rows.length
  );

  const byProduct = [...rows].sort((a, b) => b.productScore - a.productScore)[0];
  const byPricing = [...rows].sort((a, b) => b.pricingScore - a.pricingScore)[0];
  const byHiring = [...rows].sort((a, b) => b.hiringScore - a.hiringScore)[0];
  const byPartnership = [...rows].sort(
    (a, b) => b.partnershipScore - a.partnershipScore
  )[0];

  const benchmarks: BenchmarkMetric[] = [
    {
      dimension: 'Composite Index',
      leaderCompany: rows[0].company,
      leaderValue: `${rows[0].overallScore}/100`,
      watchlistAvg: `${avgOverall}/100`,
      gapDelta: `+${rows[0].overallScore - avgOverall} pts`,
    },
    {
      dimension: 'Product Velocity',
      leaderCompany: byProduct.company,
      leaderValue: `${byProduct.productScore}/100`,
      watchlistAvg: `${avgProduct}/100`,
      gapDelta: `+${byProduct.productScore - avgProduct} pts`,
    },
    {
      dimension: 'Pricing Agility',
      leaderCompany: byPricing.company,
      leaderValue: `${byPricing.pricingScore}/100`,
      watchlistAvg: `${avgPricing}/100`,
      gapDelta: `+${byPricing.pricingScore - avgPricing} pts`,
    },
    {
      dimension: 'Hiring Signal',
      leaderCompany: byHiring.company,
      leaderValue: `${byHiring.hiringScore}/100`,
      watchlistAvg: `${avgHiring}/100`,
      gapDelta: `+${byHiring.hiringScore - avgHiring} pts`,
    },
    {
      dimension: 'Partnership Reach',
      leaderCompany: byPartnership.company,
      leaderValue: `${byPartnership.partnershipScore}/100`,
      watchlistAvg: `${avgPartnership}/100`,
      gapDelta: `+${byPartnership.partnershipScore - avgPartnership} pts`,
    },
  ];

  return {
    queryLabel: rawQuery,
    comparisonType,
    companies,
    rows,
    categories,
    strategicMetrics,
    benchmarks,
    pricingItems: comparisonType === 'products' ? pricingItems : [],
  };
}
