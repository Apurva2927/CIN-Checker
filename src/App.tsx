import { useMemo, useState } from 'react';
import { FilterBar } from './components/FilterBar';
import { Header } from './components/Header';
import { InputPanel } from './components/InputPanel';
import { ResultsTable } from './components/ResultsTable';
import { SummaryStats } from './components/SummaryStats';
import { SAMPLE_INPUT } from './data/sampleData';
import type { ResultFilter, ValidationResult } from './types/validation';
import { downloadResults, formatResultsForClipboard } from './utils/export';
import { validateLines } from './utils/validator.js';

function EmptyResults({ onLoadSample }: { onLoadSample: () => void }) {
  return (
    <div className="empty-state">
      <div className="empty-illustration" aria-hidden="true">
        <span className="paper paper-back" />
        <span className="paper paper-front"><i /><i /><i /></span>
        <span className="empty-check">✓</span>
      </div>
      <h3>Your results will feel right at home here.</h3>
      <p>Drop in a CIN or LLPIN and we’ll break down what each character means.</p>
      <button className="text-button empty-sample-button" type="button" onClick={onLoadSample}>See a sample check <span aria-hidden="true">→</span></button>
    </div>
  );
}

function App() {
  const [input, setInput] = useState('');
  const [results, setResults] = useState<ValidationResult[]>([]);
  const [error, setError] = useState<string | null>(null);
  const [filter, setFilter] = useState<ResultFilter>('all');
  const [query, setQuery] = useState('');
  const [copyMessage, setCopyMessage] = useState<{ text: string; tone: 'success' | 'error' } | null>(null);
  const hasResults = results.length > 0;

  const visibleResults = useMemo(() => {
    const normalizedQuery = query.trim().toUpperCase();
    return results.filter((result) => {
      const matchesFilter = filter === 'all' || (filter === 'valid' ? result.valid : !result.valid);
      const searchable = `${result.normalized} ${result.state ?? ''} ${result.companyType}`.toUpperCase();
      return matchesFilter && searchable.includes(normalizedQuery);
    });
  }, [filter, query, results]);

  function runCheck() {
    const checked = validateLines(input, new Date().getFullYear());
    setCopyMessage(null);
    setError(checked.error);
    if (checked.error) {
      setResults([]);
    } else {
      setResults(checked.results);
      setFilter('all');
      setQuery('');
    }
  }

  function loadSample() {
    setInput(SAMPLE_INPUT);
    setError(null);
    setResults([]);
    setCopyMessage(null);
  }

  function clearInput() {
    setInput('');
    setError(null);
    setResults([]);
    setQuery('');
    setFilter('all');
    setCopyMessage(null);
  }

  function copyResults() {
    if (!navigator.clipboard) {
      setCopyMessage({ text: 'Clipboard access is unavailable in this browser.', tone: 'error' });
      return;
    }

    navigator.clipboard.writeText(formatResultsForClipboard(visibleResults)).then(
      () => setCopyMessage({ text: `Copied ${visibleResults.length} results.`, tone: 'success' }),
      () => setCopyMessage({ text: 'Copy failed. Check clipboard permissions and try again.', tone: 'error' }),
    );
  }

  return (
    <div className="app-shell" id="top">
      <Header />
      <main>
        <section className="hero">
          <div className="hero-copy">
            <div className="eyebrow"><span className="eyebrow-icon">✳</span> THE COMPANY ID, DECODED</div>
            <h1>Know the company<br />behind the <span>number.</span></h1>
            <p>Make sense of any Indian CIN or LLPIN. See its status, state, incorporation year and company type — all in one clear view.</p>
          </div>
          <div className="hero-aside">
            <div className="aside-icon" aria-hidden="true">
              <svg viewBox="0 0 48 48" fill="none"><path d="M24 5 40 13.5v17L24 39l-16-8.5v-17L24 5Z" stroke="currentColor" strokeWidth="1.7" /><path d="M17 24h14M24 17v14" stroke="currentColor" strokeWidth="1.7" strokeLinecap="round" /><circle cx="24" cy="24" r="20" stroke="currentColor" strokeOpacity=".25" /></svg>
            </div>
            <div><strong>A little less guesswork.</strong><span>A lot more confidence.</span></div>
          </div>
          <span className="hero-orbit orbit-one" aria-hidden="true" />
          <span className="hero-orbit orbit-two" aria-hidden="true" />
        </section>

        <div className="workspace">
          <InputPanel
            value={input}
            onChange={(value) => { setInput(value); setError(null); setResults([]); setCopyMessage(null); }}
            onValidate={runCheck}
            onLoadSample={loadSample}
            onClear={clearInput}
            error={error}
            isReady={input.trim().length > 0}
          />

          <section className="results-section" aria-labelledby="results-heading">
            <div className="results-heading-row">
              <div className="results-title">
                <span className="step-number">02</span>
                <div><h2 id="results-heading">The clear picture</h2><p>{hasResults ? 'Here’s what we found in your list.' : 'Your decoded results, all in one place.'}</p></div>
              </div>
              {hasResults && <span className="results-count">{results.length} {results.length === 1 ? 'result' : 'results'}</span>}
            </div>

            {hasResults ? (
              <>
                <SummaryStats results={results} />
                <FilterBar
                  filter={filter}
                  onFilterChange={(value) => { setFilter(value); setCopyMessage(null); }}
                  query={query}
                  onQueryChange={(value) => { setQuery(value); setCopyMessage(null); }}
                  results={results}
                  onExport={() => downloadResults(visibleResults)}
                  onCopy={copyResults}
                  copyMessage={copyMessage}
                  copyDisabled={visibleResults.length === 0}
                />
                <ResultsTable results={visibleResults} />
                <p className="verification-note"><span aria-hidden="true">ⓘ</span> Format checks only — not a live MCA record lookup. Confirm an entity’s current details on the <a href="https://www.mca.gov.in/" target="_blank" rel="noreferrer">Ministry of Corporate Affairs website</a>.</p>
                <details className="format-guide">
                  <summary>How to read a CIN</summary>
                  <p>A 21-character CIN is arranged in this order:</p>
                  <div className="format-segments">
                    <span><b>1</b> Listing status</span><span><b>2–6</b> Industry code</span>
                    <span><b>7–8</b> State</span><span><b>9–12</b> Incorporation year</span>
                    <span><b>13–15</b> Company type</span><span><b>16–21</b> ROC registration number</span>
                  </div>
                  <p>An LLPIN has three letters followed by four digits; the hyphen is optional. State, year and listing status are not encoded in it. FLLPINs are a separate MCA identifier and are not decoded by this checker.</p>
                </details>
              </>
            ) : <EmptyResults onLoadSample={loadSample} />}
          </section>
        </div>
      </main>
      <footer className="footer">
        <a className="footer-brand" href="#top">filesure<span>.</span></a>
        <span>Clear answers for doing business.</span>
        <span className="footer-right">Your data never leaves this device <span className="footer-shield">✳</span></span>
      </footer>
    </div>
  );
}

export default App;