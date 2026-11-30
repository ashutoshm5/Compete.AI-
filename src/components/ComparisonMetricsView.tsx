import { useState } from 'react';
import type {
  ComparisonDataset,
  ComparisonTabId,
} from '../data/comparisonMetrics';
import { SectionExplanation } from './SectionExplanation';

interface ComparisonMetricsViewProps {
  activeTab: ComparisonTabId;
  dataset: ComparisonDataset;
}

function DeltaPill({ value }: { value: number }) {
  const positive = value >= 0;
  return (
    <span
      className={`metric-delta ${
        positive ? 'metric-delta--up' : 'metric-delta--down'
      }`}
    >
      {positive ? `+${value}%` : `${value}%`}
    </span>
  );
}

function ScoreBar({ value, highlight = false }: { value: number; highlight?: boolean }) {
  return (
    <div className="score-bar-wrap">
      <div className="score-bar-track">
        <div
          className={`score-bar-fill ${highlight ? 'score-bar-fill--top' : ''}`}
          style={{ width: `${Math.min(100, Math.max(0, value))}%` }}
        />
      </div>
      <span className="score-bar-val">{value}</span>
    </div>
  );
}

/**
 * Renders strictly comparative metrics inside .glass-content across all 5 tabs.
 */
export function ComparisonMetricsView({
  activeTab,
  dataset,
}: ComparisonMetricsViewProps) {
  const [companyA, setCompanyA] = useState(dataset.rows[0]?.company ?? '');
  const [companyB, setCompanyB] = useState(dataset.rows[1]?.company ?? '');

  const rowA =
    dataset.rows.find((r) => r.company === companyA) ?? dataset.rows[0];
  const rowB =
    dataset.rows.find((r) => r.company === companyB) ??
    dataset.rows[1] ??
    dataset.rows[0];

  const topCompany = dataset.rows[0];
  const avgScore = Math.round(
    dataset.rows.reduce((sum, r) => sum + r.overallScore, 0) /
      dataset.rows.length
  );
  const fastestMover = [...dataset.rows].sort(
    (a, b) => b.momentumDelta - a.momentumDelta
  )[0];
  const avgImpact = Math.round(
    dataset.rows.reduce((sum, r) => sum + r.highImpactRatio, 0) /
      dataset.rows.length
  );

  if (activeTab === 'brief') {
    return (
      <div className="metrics-view">
        <div className="metrics-kpi-grid">
          <div className="metric-card">
            <span className="metric-card-label">Top Composite Score</span>
            <strong className="metric-card-value">{topCompany.overallScore}/100</strong>
            <span className="metric-card-sub">{topCompany.company}</span>
          </div>
          <div className="metric-card">
            <span className="metric-card-label">Cohort Average</span>
            <strong className="metric-card-value">{avgScore}/100</strong>
            <span className="metric-card-sub">
              {dataset.rows.length} companies compared
            </span>
          </div>
          <div className="metric-card">
            <span className="metric-card-label">Peak Momentum</span>
            <strong className="metric-card-value">+{fastestMover.momentumDelta}%</strong>
            <span className="metric-card-sub">{fastestMover.company}</span>
          </div>
          <div className="metric-card">
            <span className="metric-card-label">Avg High-Impact Ratio</span>
            <strong className="metric-card-value">{avgImpact}%</strong>
            <span className="metric-card-sub">Verified signal density</span>
          </div>
        </div>

        <div className="metrics-table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Composite</th>
                <th>Momentum</th>
                <th>Product</th>
                <th>Pricing</th>
                <th>Hiring</th>
                <th>Partners</th>
                <th>Impact %</th>
              </tr>
            </thead>
            <tbody>
              {dataset.rows.map((row, idx) => (
                <tr key={row.company}>
                  <td className="cell-company">
                    <span className="rank-index">0{idx + 1}</span>
                    <span>{row.company}</span>
                  </td>
                  <td className="cell-bar">
                    <ScoreBar value={row.overallScore} highlight={idx === 0} />
                  </td>
                  <td>
                    <DeltaPill value={row.momentumDelta} />
                  </td>
                  <td className="cell-num">{row.productScore}</td>
                  <td className="cell-num">{row.pricingScore}</td>
                  <td className="cell-num">{row.hiringScore}</td>
                  <td className="cell-num">{row.partnershipScore}</td>
                  <td className="cell-num">{row.highImpactRatio}%</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SectionExplanation activeTab="brief" dataset={dataset} />
      </div>
    );
  }

  if (activeTab === 'categorical') {
    return (
      <div className="metrics-view">
        <div className="category-metrics-grid">
          {dataset.categories.map((cat) => (
            <div key={cat.category} className="metric-card metric-card--category">
              <div className="metric-card-top">
                <span className="metric-card-label">{cat.category}</span>
                <span className="metric-chip">{cat.sharePct}% share</span>
              </div>
              <div className="metric-card-row">
                <strong className="metric-card-value">{cat.leaderScore}</strong>
                <span className="metric-card-sub">
                  Avg {cat.avgScore} • Spread {cat.spread} pts
                </span>
              </div>
              <div className="metric-card-foot">
                <span>Leader: {cat.leaderCompany}</span>
                <span>{cat.totalSignals} signals</span>
              </div>
            </div>
          ))}
        </div>

        <div className="metrics-table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Product</th>
                <th>Pricing</th>
                <th>Hiring</th>
                <th>Partnership</th>
                <th>Funding</th>
                <th>Leadership</th>
              </tr>
            </thead>
            <tbody>
              {dataset.rows.map((row) => (
                <tr key={row.company}>
                  <td className="cell-company">{row.company}</td>
                  <td className="cell-num">{row.productCount}</td>
                  <td className="cell-num">{row.pricingCount}</td>
                  <td className="cell-num">{row.hiringCount}</td>
                  <td className="cell-num">{row.partnershipCount}</td>
                  <td className="cell-num">{row.fundingCount}</td>
                  <td className="cell-num">{row.leadershipCount}</td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SectionExplanation activeTab="categorical" dataset={dataset} />
      </div>
    );
  }

  if (activeTab === 'strategic') {
    return (
      <div className="metrics-view">
        <div className="metrics-table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Company</th>
                <th>Lead Metric</th>
                <th>Category</th>
                <th>Impact Score</th>
                <th>Confidence</th>
                <th>Consensus</th>
                <th>Velocity</th>
              </tr>
            </thead>
            <tbody>
              {dataset.strategicMetrics.map((item, idx) => (
                <tr key={item.id}>
                  <td className="cell-company">
                    <span className="rank-index">0{idx + 1}</span>
                    <span>{item.company}</span>
                  </td>
                  <td>{item.metricLabel}</td>
                  <td>
                    <span className="metric-chip">{item.category}</span>
                  </td>
                  <td className="cell-bar">
                    <ScoreBar value={item.impactScore} highlight={idx === 0} />
                  </td>
                  <td className="cell-num">{item.confidencePct}%</td>
                  <td className="cell-num">{item.consensusSources} sources</td>
                  <td>
                    <span
                      className={`metric-delta ${
                        item.velocityDelta.startsWith('-')
                          ? 'metric-delta--down'
                          : 'metric-delta--up'
                      }`}
                    >
                      {item.velocityDelta}
                    </span>
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SectionExplanation activeTab="strategic" dataset={dataset} />
      </div>
    );
  }

  if (activeTab === 'digest' && rowA && rowB) {
    const dimensions = [
      { label: 'Composite Score', a: rowA.overallScore, b: rowB.overallScore, unit: '/100' },
      { label: 'Product Velocity', a: rowA.productScore, b: rowB.productScore, unit: '/100' },
      { label: 'Pricing Agility', a: rowA.pricingScore, b: rowB.pricingScore, unit: '/100' },
      { label: 'Hiring Signal', a: rowA.hiringScore, b: rowB.hiringScore, unit: '/100' },
      { label: 'Partnership Reach', a: rowA.partnershipScore, b: rowB.partnershipScore, unit: '/100' },
      { label: 'High-Impact Ratio', a: rowA.highImpactRatio, b: rowB.highImpactRatio, unit: '%' },
      { label: 'Momentum Delta', a: rowA.momentumDelta, b: rowB.momentumDelta, unit: '%' },
    ];

    return (
      <div className="metrics-view">
        <div className="c2c-selectors">
          <label className="c2c-select-box">
            <span>Company A</span>
            <select
              value={rowA.company}
              onChange={(e) => setCompanyA(e.target.value)}
            >
              {dataset.rows.map((r) => (
                <option key={r.company} value={r.company}>
                  {r.company}
                </option>
              ))}
            </select>
          </label>
          <span className="c2c-vs">VS</span>
          <label className="c2c-select-box">
            <span>Company B</span>
            <select
              value={rowB.company}
              onChange={(e) => setCompanyB(e.target.value)}
            >
              {dataset.rows.map((r) => (
                <option key={r.company} value={r.company}>
                  {r.company}
                </option>
              ))}
            </select>
          </label>
        </div>

        <div className="metrics-table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Comparison Metric</th>
                <th>{rowA.company}</th>
                <th>{rowB.company}</th>
                <th>Net Delta</th>
                <th>Leader</th>
              </tr>
            </thead>
            <tbody>
              {dimensions.map((dim) => {
                const diff = dim.a - dim.b;
                const leader =
                  diff === 0 ? 'Tie' : diff > 0 ? rowA.company : rowB.company;
                return (
                  <tr key={dim.label}>
                    <td className="cell-company">{dim.label}</td>
                    <td className="cell-num">
                      {dim.a}
                      {dim.unit}
                    </td>
                    <td className="cell-num">
                      {dim.b}
                      {dim.unit}
                    </td>
                    <td>
                      <DeltaPill value={diff} />
                    </td>
                    <td>
                      <span className="metric-chip">{leader}</span>
                    </td>
                  </tr>
                );
              })}
            </tbody>
          </table>
        </div>

        <SectionExplanation
          activeTab="digest"
          dataset={dataset}
          rowA={rowA}
          rowB={rowB}
        />
      </div>
    );
  }

  if (activeTab === 'pricing') {
    if (
      dataset.comparisonType !== 'products' ||
      dataset.pricingItems.length === 0
    ) {
      return (
        <div className="metrics-view">
          <div className="pricing-empty-state">
            <p className="pricing-empty-title">No relevant data</p>
            <p className="pricing-empty-sub">
              Pricing details are shown only when comparing specific products,
              tools, or hardware models rather than whole companies.
            </p>
          </div>
        </div>
      );
    }

    const sortedPricing = [...dataset.pricingItems].sort(
      (a, b) => b.valueScore - a.valueScore
    );

    return (
      <div className="metrics-view">
        <div className="metrics-table-wrap">
          <table className="metrics-table">
            <thead>
              <tr>
                <th>Product</th>
                <th>Starting Price</th>
                <th>Pricing Model</th>
                <th>Plans / Tiers</th>
                <th>Tier</th>
                <th>Value Score</th>
              </tr>
            </thead>
            <tbody>
              {sortedPricing.map((item, idx) => (
                <tr key={item.product}>
                  <td className="cell-company">
                    <span className="rank-index">0{idx + 1}</span>
                    <span>{item.product}</span>
                  </td>
                  <td className="cell-num">{item.startingPrice}</td>
                  <td>{item.pricingModel}</td>
                  <td className="cell-tiers">{item.tiersSummary}</td>
                  <td>
                    <span className="metric-chip">{item.priceTierLabel}</span>
                  </td>
                  <td className="cell-bar">
                    <ScoreBar value={item.valueScore} highlight={idx === 0} />
                  </td>
                </tr>
              ))}
            </tbody>
          </table>
        </div>

        <SectionExplanation activeTab="pricing" dataset={dataset} />
      </div>
    );
  }

  return (
    <div className="metrics-view">
      <div className="metrics-table-wrap">
        <table className="metrics-table">
          <thead>
            <tr>
              <th>Benchmark Dimension</th>
              <th>Category Leader</th>
              <th>Leader Metric</th>
              <th>Watchlist Avg</th>
              <th>Lead Gap</th>
            </tr>
          </thead>
          <tbody>
            {dataset.benchmarks.map((item) => (
              <tr key={item.dimension}>
                <td className="cell-company">{item.dimension}</td>
                <td>{item.leaderCompany}</td>
                <td className="cell-num">{item.leaderValue}</td>
                <td className="cell-num">{item.watchlistAvg}</td>
                <td>
                  <span className="metric-delta metric-delta--up">
                    {item.gapDelta}
                  </span>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      <SectionExplanation activeTab="takeaways" dataset={dataset} />
    </div>
  );
}
