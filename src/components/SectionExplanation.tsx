import type {
  CompanyMetricRow,
  ComparisonDataset,
  ComparisonTabId,
} from '../data/comparisonMetrics';

interface SectionExplanationProps {
  activeTab: ComparisonTabId;
  dataset: ComparisonDataset;
  rowA?: CompanyMetricRow;
  rowB?: CompanyMetricRow;
}

interface ExplanationContent {
  title: string;
  takeawaySummary: string;
  highlights: string[];
}

function formatList(items: string[]): string {
  if (items.length === 0) return '';
  if (items.length === 1) return items[0];
  if (items.length === 2) return `${items[0]} and ${items[1]}`;
  return `${items.slice(0, -1).join(', ')}, and ${items[items.length - 1]}`;
}

function buildBriefExplanation(dataset: ComparisonDataset): ExplanationContent {
  if (
    dataset.briefSummary &&
    dataset.briefSummary.headline &&
    dataset.briefSummary.reasons.length > 0
  ) {
    return {
      title: 'Why the Winner Stands Out (In Simple Words)',
      takeawaySummary: dataset.briefSummary.headline,
      highlights: dataset.briefSummary.reasons,
    };
  }

  const rows = dataset.rows;
  const top = rows[0];
  const second = rows[1] ?? rows[0];
  const isProducts = dataset.comparisonType === 'products';
  const unitNoun = isProducts ? 'products' : 'companies';
  const bestPillar = [
    { label: isProducts ? 'features and build quality' : 'products and services', a: top.productScore, b: second.productScore },
    { label: isProducts ? 'value for money and pricing' : 'pricing competitiveness', a: top.pricingScore, b: second.pricingScore },
    { label: isProducts ? 'ecosystem and support' : 'partnerships and reach', a: top.partnershipScore, b: second.partnershipScore },
    { label: isProducts ? 'ongoing updates and team backing' : 'hiring and market expansion', a: top.hiringScore, b: second.hiringScore },
  ].sort((x, y) => (y.a - y.b) - (x.a - x.b))[0];

  const runnerUpPillar = [
    { label: isProducts ? 'price/value' : 'pricing flexibility', a: second.pricingScore, b: top.pricingScore },
    { label: isProducts ? 'features' : 'product releases', a: second.productScore, b: top.productScore },
    { label: isProducts ? 'ecosystem support' : 'partnerships', a: second.partnershipScore, b: top.partnershipScore },
  ].sort((x, y) => (y.a - y.b) - (x.a - x.b))[0];

  return {
    title: 'Why the Winner Stands Out (In Simple Words)',
    takeawaySummary:
      rows.length > 1
        ? `Between these ${rows.length} ${unitNoun}, ${top.company} comes out on top (${top.overallScore}/100) ahead of ${second.company} (${second.overallScore}/100), mostly because it offers stronger ${bestPillar.label}.`
        : `${top.company} leads with an overall score of ${top.overallScore}/100.`,
    highlights: [
      isProducts
        ? `Why ${top.company} wins overall: It scores highest in ${bestPillar.label} (${bestPillar.a}/100 vs. ${bestPillar.b}/100 for ${second.company}), making it the stronger all-around choice.`
        : `Why ${top.company} leads the market: It outperforms peers in ${bestPillar.label} (${bestPillar.a}/100 vs. ${bestPillar.b}/100 for ${second.company}) alongside stronger overall market scale.`,
      rows.length > 1
        ? `Where ${second.company} holds its own: Its strongest point against ${top.company} is ${runnerUpPillar.label} (${runnerUpPillar.a}/100 vs. ${runnerUpPillar.b}/100), so it can still appeal if that matters most to you.`
        : `${top.company} shows balanced performance across product, pricing, and partnerships.`,
      isProducts
        ? `Momentum & real-world relevance: ${top.company} is growing at +${top.momentumDelta}% with ${top.highImpactRatio}% of its recent updates directly improving user value, while ${second.company} moves at ${second.momentumDelta >= 0 ? '+' : ''}${second.momentumDelta}%.`
        : `Business growth & scale: ${top.company} is expanding at ${top.momentumDelta >= 0 ? '+' : ''}${top.momentumDelta}% with steady customer and partner traction, compared with ${second.company} at ${second.momentumDelta >= 0 ? '+' : ''}${second.momentumDelta}%.`,
    ],
  };
}

function buildCategoricalExplanation(
  dataset: ComparisonDataset
): ExplanationContent {
  const categories = dataset.categories;
  const rows = dataset.rows;

  const busiest = [...categories].sort(
    (a, b) => b.totalSignals - a.totalSignals
  )[0];
  const quietest = [...categories].sort(
    (a, b) => a.totalSignals - b.totalSignals
  )[0];
  const widestGap = [...categories].sort((a, b) => b.spread - a.spread)[0];
  const tightestRace = [...categories].sort((a, b) => a.spread - b.spread)[0];

  const rowTotals = rows
    .map((r) => ({
      company: r.company,
      total:
        r.productCount +
        r.pricingCount +
        r.hiringCount +
        r.partnershipCount +
        r.fundingCount +
        r.leadershipCount,
    }))
    .sort((a, b) => b.total - a.total);

  const mostActive = rowTotals[0];
  const leastActive = rowTotals[rowTotals.length - 1];

  return {
    title: 'Categorical Updates in Simple Words',
    takeawaySummary: `${busiest.category} is where the most action is happening right now, with ${busiest.totalSignals} tracked updates (${busiest.sharePct}% of all activity) and ${busiest.leaderCompany} setting the pace at ${busiest.leaderScore}/100. By contrast, ${quietest.category} is the quietest area with ${quietest.totalSignals} updates (${quietest.sharePct}% share).`,
    highlights: [
      `${widestGap.category} shows the widest gap between competitors (${widestGap.spread} points between top and bottom, led by ${widestGap.leaderCompany}), whereas ${tightestRace.category} is the closest race (${tightestRace.spread}-point gap).`,
      `Counting every update across all 6 categories, ${mostActive.company} had the most activity overall (${mostActive.total} updates), while ${leastActive.company} had the fewest (${leastActive.total} updates).`,
      `A 0 under Funding or Leadership simply means no major investment or executive changes were recorded for that company in this period.`,
    ],
  };
}

function buildStrategicExplanation(
  dataset: ComparisonDataset
): ExplanationContent {
  const items = dataset.strategicMetrics;
  const rows = dataset.rows;

  const topItem = items[0];
  const highestConfidence = [...items].sort(
    (a, b) => b.confidencePct - a.confidencePct
  )[0];
  const fastest = [...items].sort(
    (a, b) => parseFloat(b.velocityDelta) - parseFloat(a.velocityDelta)
  )[0];

  const categoryCounts = new Map<string, number>();
  for (const item of items) {
    categoryCounts.set(item.category, (categoryCounts.get(item.category) ?? 0) + 1);
  }
  const topTheme = [...categoryCounts.entries()].sort((a, b) => b[1] - a[1])[0];

  const declining = items.filter((item) => item.velocityDelta.startsWith('-'));
  const omittedCount = Math.max(0, rows.length - items.length);

  return {
    title: 'Strategic Moves in Simple Words',
    takeawaySummary: `${topTheme[0]} is the most common main strength among these top ${items.length} companies (${topTheme[1]} of ${items.length} lead with it). ${topItem.company} ranks highest in overall impact at ${topItem.impactScore}/100, driven by its ${topItem.category.toLowerCase()} momentum.`,
    highlights: [
      `${highestConfidence.company} has the strongest proof behind its numbers, with ${highestConfidence.confidencePct}% confidence backed by ${highestConfidence.consensusSources} independent sources.`,
      `${fastest.company} is speeding up the fastest among these leaders at ${fastest.velocityDelta} velocity.`,
      declining.length > 0
        ? `${formatList(declining.map((d) => `${d.company} (${d.velocityDelta})`))} ${
            declining.length === 1 ? 'is' : 'are'
          } slowing down compared with the rest of the group.`
        : `All ${items.length} featured leaders are gaining speed, with none showing a slowdown.`,
      ...(omittedCount > 0
        ? [
            `This view highlights the top ${items.length} ranked companies; the remaining ${omittedCount} ${
              omittedCount === 1 ? 'company appears' : 'companies appear'
            } in Brief and Categorical updates.`,
          ]
        : []),
    ],
  };
}

function buildDigestExplanation(
  rowA: CompanyMetricRow,
  rowB: CompanyMetricRow
): ExplanationContent {
  const dimensions = [
    { label: 'Composite Score', a: rowA.overallScore, b: rowB.overallScore, unit: '/100' },
    { label: 'Product Velocity', a: rowA.productScore, b: rowB.productScore, unit: '/100' },
    { label: 'Pricing Agility', a: rowA.pricingScore, b: rowB.pricingScore, unit: '/100' },
    { label: 'Hiring Signal', a: rowA.hiringScore, b: rowB.hiringScore, unit: '/100' },
    { label: 'Partnership Reach', a: rowA.partnershipScore, b: rowB.partnershipScore, unit: '/100' },
    { label: 'High-Impact Ratio', a: rowA.highImpactRatio, b: rowB.highImpactRatio, unit: '%' },
    { label: 'Momentum Delta', a: rowA.momentumDelta, b: rowB.momentumDelta, unit: '%' },
  ];

  const sameCompany = rowA.company === rowB.company;
  const winsA = dimensions.filter((d) => d.a > d.b);
  const winsB = dimensions.filter((d) => d.b > d.a);
  const ties = dimensions.filter((d) => d.a === d.b);

  const bestForA = [...winsA].sort((x, y) => y.a - y.b - (x.a - x.b))[0];
  const bestForB = [...winsB].sort((x, y) => y.b - y.a - (x.b - x.a))[0];
  const compositeDiff = rowA.overallScore - rowB.overallScore;

  let takeawaySummary = '';
  const highlights: string[] = [];

  if (sameCompany) {
    takeawaySummary = `You have ${rowA.company} selected on both sides, so every row shows a 0% difference and a Tie.`;
    highlights.push(
      'Choose a different company in either dropdown above to compare two competitors side by side.'
    );
  } else {
    const overallWinner =
      compositeDiff === 0
        ? `${rowA.company} and ${rowB.company} are tied overall at ${rowA.overallScore}/100`
        : compositeDiff > 0
          ? `${rowA.company} leads overall by ${compositeDiff} points (${rowA.overallScore}/100 vs. ${rowB.overallScore}/100)`
          : `${rowB.company} leads overall by ${Math.abs(compositeDiff)} points (${rowB.overallScore}/100 vs. ${rowA.overallScore}/100)`;

    takeawaySummary = `Out of the 7 head-to-head areas, ${rowA.company} wins ${winsA.length}, ${rowB.company} wins ${winsB.length}${
      ties.length > 0 ? `, and ${ties.length} ${ties.length === 1 ? 'is' : 'are'} tied` : ''
    }. Overall, ${overallWinner}.`;

    if (bestForA) {
      highlights.push(
        `${rowA.company}’s biggest advantage is ${bestForA.label}, leading by +${bestForA.a - bestForA.b} (${bestForA.a}${bestForA.unit} vs. ${bestForA.b}${bestForA.unit}).`
      );
    } else {
      highlights.push(
        `${rowA.company} does not lead in any single metric against ${rowB.company} in this matchup.`
      );
    }

    if (bestForB) {
      highlights.push(
        `${rowB.company}’s strongest counter-advantage is ${bestForB.label}, beating ${rowA.company} by ${bestForB.b - bestForB.a} (${bestForB.b}${bestForB.unit} vs. ${bestForB.a}${bestForB.unit}).`
      );
    } else {
      highlights.push(
        `${rowB.company} trails across every compared area against ${rowA.company}.`
      );
    }

    highlights.push(
      `Bottom line: ${
        winsA.length > winsB.length
          ? `${rowA.company} holds the broader edge across most categories.`
          : winsB.length > winsA.length
            ? `${rowB.company} holds the broader edge across most categories.`
            : 'Both companies are evenly matched overall, with each leading in different areas.'
      }`
    );
  }

  return {
    title: 'C-2-C Digest in Simple Words',
    takeawaySummary,
    highlights,
  };
}

function buildTakeawaysExplanation(
  dataset: ComparisonDataset
): ExplanationContent {
  const benchmarks = dataset.benchmarks;
  const parsedGap = (gapDelta: string) =>
    Number.parseInt(gapDelta.replace(/[^0-9-]/g, ''), 10) || 0;

  const sortedByGap = [...benchmarks].sort(
    (a, b) => parsedGap(b.gapDelta) - parsedGap(a.gapDelta)
  );
  const largestGap = sortedByGap[0];
  const smallestGap = sortedByGap[sortedByGap.length - 1];

  const leaderWins = new Map<string, string[]>();
  for (const b of benchmarks) {
    const existing = leaderWins.get(b.leaderCompany) ?? [];
    existing.push(b.dimension);
    leaderWins.set(b.leaderCompany, existing);
  }
  const topSweeper = [...leaderWins.entries()].sort(
    (a, b) => b[1].length - a[1].length
  )[0];

  const composite = benchmarks[0];

  return {
    title: 'Takeaways in Simple Words',
    takeawaySummary:
      topSweeper[1].length > 1
        ? `${topSweeper[0]} is the clear standout overall, leading ${topSweeper[1].length} of the ${benchmarks.length} benchmark areas (${formatList(topSweeper[1])}). ${composite.leaderCompany} holds the top Composite Index at ${composite.leaderValue} compared with the ${composite.watchlistAvg} group average.`
        : `No single company sweeps every area—${leaderWins.size} different companies share the ${benchmarks.length} top spots, with ${composite.leaderCompany} leading the overall Composite Index at ${composite.leaderValue}.`,
    highlights: [
      `Biggest lead: ${largestGap.dimension} has the widest gap, where ${largestGap.leaderCompany} (${largestGap.leaderValue}) sits ${largestGap.gapDelta} above the ${largestGap.watchlistAvg} group average.`,
      `Closest race: ${smallestGap.dimension} has the smallest gap (${smallestGap.gapDelta}), meaning ${smallestGap.leaderCompany} (${smallestGap.leaderValue}) is only slightly ahead of the rest (${smallestGap.watchlistAvg}).`,
      `Overall takeaway: Large lead gaps show where a leader has a strong moat, while small gaps show where competitors are close enough to catch up quickly.`,
    ],
  };
}

function buildPricingExplanation(
  dataset: ComparisonDataset
): ExplanationContent {
  const items = [...dataset.pricingItems].sort(
    (a, b) => b.valueScore - a.valueScore
  );
  const topValue = items[0];
  const lowestValue = items[items.length - 1];
  const avgValue = Math.round(
    items.reduce((sum, item) => sum + item.valueScore, 0) / items.length
  );

  const models = Array.from(new Set(items.map((item) => item.pricingModel)));

  return {
    title: 'Pricing Comparison in Simple Words',
    takeawaySummary: `Among the ${items.length} compared products, ${topValue.product} earns the highest value-for-money score at ${topValue.valueScore}/100 (starting at ${topValue.startingPrice}), compared with the group average of ${avgValue}/100.`,
    highlights: [
      `Entry price points range across ${formatList(
        items.map((item) => `${item.product} (${item.startingPrice})`)
      )}.`,
      `${
        models.length === 1
          ? `All compared products use a ${models[0]} model.`
          : `These products span ${models.length} pricing approaches: ${formatList(models)}.`
      }`,
      items.length > 1
        ? `At the other end of the value ranking, ${lowestValue.product} scores ${lowestValue.valueScore}/100 in its ${lowestValue.priceTierLabel.toLowerCase()} tier (${lowestValue.tiersSummary}).`
        : `${topValue.product} sits in the ${topValue.priceTierLabel.toLowerCase()} tier (${topValue.tiersSummary}).`,
    ],
  };
}

export function SectionExplanation({
  activeTab,
  dataset,
  rowA,
  rowB,
}: SectionExplanationProps) {
  if (dataset.rows.length === 0) {
    return null;
  }

  let content: ExplanationContent;

  switch (activeTab) {
    case 'brief':
      content = buildBriefExplanation(dataset);
      break;
    case 'categorical':
      content = buildCategoricalExplanation(dataset);
      break;
    case 'strategic':
      content = buildStrategicExplanation(dataset);
      break;
    case 'digest':
      content = buildDigestExplanation(
        rowA ?? dataset.rows[0],
        rowB ?? dataset.rows[1] ?? dataset.rows[0]
      );
      break;
    case 'pricing':
      if (
        dataset.comparisonType !== 'products' ||
        dataset.pricingItems.length === 0
      ) {
        return null;
      }
      content = buildPricingExplanation(dataset);
      break;
    case 'takeaways':
      content = buildTakeawaysExplanation(dataset);
      break;
  }

  return (
    <section className="explanation-section" aria-label={content.title}>
      <h2 className="explanation-title">{content.title}</h2>
      <p className="explanation-summary">{content.takeawaySummary}</p>
      <ul className="explanation-highlights">
        {content.highlights.map((line, index) => (
          <li key={index}>{line}</li>
        ))}
      </ul>
    </section>
  );
}
