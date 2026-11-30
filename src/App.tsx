import { FormEvent, useMemo, useState } from 'react';
import { ComparisonMetricsView } from './components/ComparisonMetricsView';
import {
  buildComparisonDataset,
  SUGGESTION_PRESETS,
  validateComparisonQuery,
  type ComparisonDataset,
  type ComparisonTabId,
} from './data/comparisonMetrics';

const assets = '/assets';

const navItems: { id: ComparisonTabId; label: string; icon: string }[] = [
  { id: 'brief', label: 'Brief', icon: '6dd47.png' },
  { id: 'categorical', label: 'Categorical updates', icon: '11f68.png' },
  { id: 'strategic', label: 'Strategic Moves', icon: '0fdd9.png' },
  { id: 'digest', label: 'C-2-C Digest', icon: '78c06.png' },
  { id: 'pricing', label: 'Pricing', icon: 'pricing.png' },
  { id: 'takeaways', label: 'Takeaways', icon: '296b3.png' },
];

function Brand({ compact = false }: { compact?: boolean }) {
  return (
    <div className={`brand ${compact ? 'brand--compact' : ''}`}>
      <img
        className="brand-logo"
        src={`${assets}/logo-mark.png`}
        alt=""
        aria-hidden="true"
      />
      <span>Compete.</span>
      <span className="brand-ai">AI</span>
    </div>
  );
}

type SearchFeedback = {
  kind: 'irrelevant' | 'error';
  message: string;
  pendingQuery?: string;
};

interface CompareApiResponse {
  relevant?: boolean;
  dataset?: ComparisonDataset;
  message?: string;
  error?: string;
}

export default function App() {
  const [query, setQuery] = useState('');
  const [activeQuery, setActiveQuery] = useState(SUGGESTION_PRESETS[0].query);
  const [recents, setRecents] = useState<string[]>([
    SUGGESTION_PRESETS[0].query,
    SUGGESTION_PRESETS[1].query,
  ]);
  const [datasetCache, setDatasetCache] = useState<
    Record<string, ComparisonDataset>
  >(() => ({
    [SUGGESTION_PRESETS[0].query.toLowerCase()]: buildComparisonDataset(
      SUGGESTION_PRESETS[0].query
    ),
    [SUGGESTION_PRESETS[1].query.toLowerCase()]: buildComparisonDataset(
      SUGGESTION_PRESETS[1].query
    ),
  }));
  const [activeTab, setActiveTab] = useState<ComparisonTabId>('brief');
  const [showDashboard, setShowDashboard] = useState(false);
  const [isLoading, setIsLoading] = useState(false);
  const [searchFeedback, setSearchFeedback] = useState<SearchFeedback | null>(
    null
  );

  const dataset = useMemo(
    () =>
      datasetCache[activeQuery.toLowerCase()] ??
      buildComparisonDataset(activeQuery),
    [activeQuery, datasetCache]
  );

  function openWithDataset(trimmed: string, nextDataset: ComparisonDataset) {
    const resolvedLabel =
      nextDataset.queryLabel?.trim() ||
      (nextDataset.companies.length > 0
        ? nextDataset.companies.join(', ')
        : trimmed);

    setDatasetCache((prev) => ({
      ...prev,
      [trimmed.toLowerCase()]: nextDataset,
      [resolvedLabel.toLowerCase()]: nextDataset,
    }));
    setQuery(resolvedLabel);
    setActiveQuery(resolvedLabel);
    setRecents((prev) =>
      [
        resolvedLabel,
        ...prev.filter(
          (item) =>
            item.toLowerCase() !== resolvedLabel.toLowerCase() &&
            item.toLowerCase() !== trimmed.toLowerCase()
        ),
      ].slice(0, 6)
    );
    setActiveTab('brief');
    setShowDashboard(true);
  }

  async function launchComparison(value: string) {
    if (isLoading) return;

    const trimmed = value.trim();
    const preCheck = validateComparisonQuery(trimmed);
    if (!preCheck.valid) {
      setSearchFeedback({
        kind: 'irrelevant',
        message: preCheck.message,
      });
      return;
    }

    setQuery(trimmed);
    setSearchFeedback(null);
    setIsLoading(true);

    try {
      const response = await fetch('/api/compare', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ query: trimmed }),
      });

      const responseText = await response.text();
      let data: CompareApiResponse = {};
      try {
        data = responseText ? (JSON.parse(responseText) as CompareApiResponse) : {};
      } catch {
        setSearchFeedback({
          kind: 'error',
          message: `API endpoint /api/compare returned an unexpected response (HTTP ${response.status}). Check your Vercel function logs and GEMINI_API_KEY environment variable.`,
          pendingQuery: trimmed,
        });
        return;
      }

      if (response.ok && data.relevant === false) {
        setSearchFeedback({
          kind: 'irrelevant',
          message:
            data.message ||
            'Please ask about relevant topics — Compete.AI only compares companies, brands, and products.',
        });
        return;
      }

      if (response.ok && data.relevant && data.dataset) {
        openWithDataset(trimmed, data.dataset);
        return;
      }

      setSearchFeedback({
        kind: 'error',
        message:
          data.message ||
          'Unable to fetch comparison intelligence right now. Please check your API key.',
        pendingQuery: trimmed,
      });
    } catch {
      setSearchFeedback({
        kind: 'error',
        message:
          'Could not reach /api/compare. Verify the server is running and GEMINI_API_KEY is configured in .env.',
        pendingQuery: trimmed,
      });
    } finally {
      setIsLoading(false);
    }
  }

  function openOfflinePreview(value: string) {
    const trimmed = value.trim();
    const preCheck = validateComparisonQuery(trimmed);
    if (!preCheck.valid) {
      setSearchFeedback({
        kind: 'irrelevant',
        message: preCheck.message,
      });
      return;
    }
    setSearchFeedback(null);
    openWithDataset(trimmed, buildComparisonDataset(trimmed));
  }

  function openDashboard(event?: FormEvent) {
    event?.preventDefault();
    void launchComparison(query);
  }

  return (
    <main className={`app-shell ${showDashboard ? 'is-dashboard' : ''}`}>
      <div className="aurora aurora-left" />
      <div className="aurora aurora-right" />

      <header className="site-header">
        <button
          className="brand-button"
          type="button"
          aria-label="Return to search"
          onClick={() => {
            setShowDashboard(false);
            setSearchFeedback(null);
          }}
        >
          <Brand compact={showDashboard} />
        </button>
        <p className="header-tagline">Your Competition, Under Intelligence.</p>
      </header>

      <section
        className="landing"
        aria-hidden={showDashboard}
        inert={showDashboard ? true : undefined}
      >
        <div className="landing-center">
          <div className="hero-copy">
            <p className="eyebrow">Your Competition</p>
            <h1>Under Intelligence</h1>
          </div>

          <form
            className={`search-form ${isLoading ? 'is-loading' : ''}`}
            onSubmit={openDashboard}
          >
            <input
              value={query}
              disabled={isLoading}
              maxLength={300}
              onChange={(event) => {
                setQuery(event.target.value);
                if (searchFeedback) setSearchFeedback(null);
              }}
              placeholder={
                isLoading
                  ? 'Analyzing companies and products…'
                  : 'Enter company/product names to compare'
              }
              aria-label="Company or product names"
            />
            <button
              type="submit"
              className="search-ask-btn"
              disabled={isLoading}
              aria-label={isLoading ? 'Analyzing companies and products' : 'Ask'}
            >
              <svg
                className="search-ask-icon"
                viewBox="0 0 16 16"
                fill="none"
                aria-hidden="true"
              >
                <path
                  d="M8 1.75L14.25 8L8 14.25L1.75 8L8 1.75Z"
                  stroke="currentColor"
                  strokeWidth="1.4"
                  strokeLinejoin="round"
                />
              </svg>
              <span>{isLoading ? 'Asking…' : 'Ask'}</span>
            </button>
          </form>

          {searchFeedback && (
            <div
              className={`search-feedback search-feedback--${searchFeedback.kind}`}
              role="alert"
            >
              <p className="search-feedback-title">
                {searchFeedback.kind === 'irrelevant'
                  ? 'Ask relevant topics'
                  : 'API configuration notice'}
              </p>
              <p className="search-feedback-text">{searchFeedback.message}</p>
              {searchFeedback.kind === 'error' && searchFeedback.pendingQuery && (
                <button
                  type="button"
                  className="search-feedback-action"
                  onClick={() =>
                    openOfflinePreview(searchFeedback.pendingQuery ?? '')
                  }
                >
                  Preview with sample data instead
                </button>
              )}
            </div>
          )}

          <div className="suggestions">
            <p>
              <img
                className="suggestion-dot"
                src={`${assets}/33b4c.svg`}
                alt=""
              />
              Get started with
            </p>
            <div className="suggestion-list">
              {SUGGESTION_PRESETS.map((preset) => (
                <button
                  key={preset.query}
                  type="button"
                  disabled={isLoading}
                  onClick={() => void launchComparison(preset.query)}
                >
                  {preset.label}
                </button>
              ))}
            </div>
          </div>
        </div>

        <img
          className="decor decor-chart"
          src={`${assets}/599bd.png`}
          alt=""
        />
        <img
          className="decor decor-tasks"
          src={`${assets}/6e0dc.png`}
          alt=""
        />

        <footer className="site-footer">
          <p>Wreckers.Pvt.Ltd</p>
          <p>All rights reserved</p>
        </footer>
      </section>

      <section
        className="dashboard"
        aria-hidden={!showDashboard}
        inert={!showDashboard ? true : undefined}
      >
        <div className="dashboard-frame">
          <aside>
            <div className="aside-header">
              <p>Recents</p>
              <span className="aside-count">{recents.length}</span>
            </div>

            <div className="recents-list">
              {recents.map((item) => {
                const isCurrent =
                  item.toLowerCase() === activeQuery.toLowerCase();
                return (
                  <button
                    key={item}
                    type="button"
                    title={item}
                    className={isCurrent ? 'active' : ''}
                    onClick={() => setActiveQuery(item)}
                  >
                    {item}
                  </button>
                );
              })}
            </div>

            <div className="recents-divider" aria-hidden="true" />
          </aside>

          <div className="workspace">
            <nav aria-label="Comparison metrics sections">
              {navItems.map((item) => {
                const isActive = activeTab === item.id;
                return (
                  <button
                    key={item.id}
                    type="button"
                    aria-pressed={isActive}
                    className={isActive ? 'active' : ''}
                    onClick={() => setActiveTab(item.id)}
                  >
                    <span
                      className="nav-icon"
                      style={{
                        maskImage: `url("${assets}/${item.icon}")`,
                        WebkitMaskImage: `url("${assets}/${item.icon}")`,
                      }}
                    />
                    <span>{item.label}</span>
                  </button>
                );
              })}
            </nav>

            <div className="glass-content">
              <ComparisonMetricsView
                key={dataset.queryLabel}
                activeTab={activeTab}
                dataset={dataset}
              />
            </div>
          </div>
        </div>
      </section>
    </main>
  );
}
