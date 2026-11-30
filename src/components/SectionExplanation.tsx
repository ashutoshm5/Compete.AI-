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
  const rows = dataset.rows;
  const top = rows[0];
  const last = rows[rows.length - 1];
  const avgScore = Math.round(
    rows.reduce((sum, r) => sum + r.overallScore, 0) / rows.length
  );
  const fastest = [...rows].sort((a, b) => b.momentumDelta - a.momentumDelta)[0];
  const slowest = [...rows].sort((a, b) => a.momentumDelta - b.momentumDelta)[0];
  const avgImpact = Math.round(
    rows.reduce((sum, r) => sum + r.highImpactRatio, 0) / rows.length
  );
  const highestImpact = [...rows].sort(
    (a, b) => b.highImpactRatio - a.highImpactRatio
  )[0];

  const negativeMovers = rows.filter((r) => r.momentumDelta < 0);
  const leadGap = top.overallScore - last.overallScore;

  const momentumNote =
    negativeMovers.length > 0
      ? `${formatList(negativeMovers.map((r) => `${r.company} (${r.momentumDelta}%)`))} ${
          negativeMovers.length === 1 ? 'is' : 'are'
        } the only ${
          negativeMovers.length === 1 ? 'company' : 'companies'
        } losing speed right now, while ${fastest.company} is accelerating the fastest at +${fastest.momentumDelta}%.`
      : `Every company in this group is growing in recent activity, with ${fastest.company} accelerating the fastest at +${fastest.momentumDelta}% and ${slowest.company} moving at the steadiest pace (+${slowest.momentumDelta}%).`;

  return {
    title: 'Brief Summary in Simple Words',
    takeawaySummary: `In this group of ${rows.length} companies, ${top.company} holds the #1 spot with an overall score of ${top.overallScore} out of 100—putting it ${top.overallScore - avgScore} points above the group average (${avgScore}) and ${leadGap} points ahead of ${last.company} (${last.overallScore}).`,
    highlights: [
      `${top.company} leads mainly through its ${top.dominantCategory.toLowerCase()} strength, with ${top.highImpactRatio}% of its tracked updates counting as major high-impact moves.`,
      momentumNote,
      `Across the whole group, ${avgImpact}% of tracked updates are high-impact, led by ${highestImpact.company} at ${highestImpact.highImpactRatio}%, meaning most activity reflects meaningful moves rather than minor noise.`,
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
