import type { ResultFilter, ValidationResult } from '../types/validation';

interface FilterBarProps {
  filter: ResultFilter;
  onFilterChange: (filter: ResultFilter) => void;
  query: string;
  onQueryChange: (query: string) => void;
  results: ValidationResult[];
  onExport: () => void;
  onCopy: () => void;
  copyMessage: { text: string; tone: 'success' | 'error' } | null;
  copyDisabled: boolean;
}

export function FilterBar({ filter, onFilterChange, query, onQueryChange, results, onExport, onCopy, copyMessage, copyDisabled }: FilterBarProps) {
  const filters: { value: ResultFilter; label: string; count: number }[] = [
    { value: 'all', label: 'All', count: results.length },
    { value: 'valid', label: 'Valid', count: results.filter((item) => item.valid).length },
    { value: 'invalid', label: 'Invalid', count: results.filter((item) => !item.valid).length },
  ];

  return (
    <div className="results-toolbar">
      <div className="filter-tabs" aria-label="Filter results">
        {filters.map((item) => (
          <button
            type="button"
            key={item.value}
            className={`filter-tab${filter === item.value ? ' active' : ''}`}
            aria-pressed={filter === item.value}
            onClick={() => onFilterChange(item.value)}
          >
            {item.label}<span>{item.count}</span>
          </button>
        ))}
      </div>
      <div className="toolbar-actions">
        <label className="search-box">
          <svg viewBox="0 0 20 20" fill="none" aria-hidden="true"><circle cx="8.8" cy="8.8" r="5.8" stroke="currentColor" strokeWidth="1.6" /><path d="m13 13 4 4" stroke="currentColor" strokeWidth="1.6" strokeLinecap="round" /></svg>
          <span className="sr-only">Search results</span>
          <input value={query} onChange={(event) => onQueryChange(event.target.value)} placeholder="Find an identifier" />
        </label>
        <button className="copy-button" type="button" onClick={onCopy} disabled={copyDisabled}>
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><rect x="6" y="5" width="9" height="10" rx="1.5" stroke="currentColor" strokeWidth="1.4" /><path d="M12 5V3.8c0-.44-.36-.8-.8-.8H4.8c-.44 0-.8.36-.8.8v8.4c0 .44.36.8.8.8H6" stroke="currentColor" strokeWidth="1.4" strokeLinecap="round" /></svg>
          Copy
        </button>
        <button className="export-button" type="button" onClick={onExport}>
          <svg viewBox="0 0 18 18" fill="none" aria-hidden="true"><path d="M9 2.5v8m0 0 3-3m-3 3-3-3M3 12v2.5c0 .55.45 1 1 1h10c.55 0 1-.45 1-1V12" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round" /></svg>
          Export CSV
        </button>
      </div>
      {copyMessage && <span className={`copy-feedback copy-feedback-${copyMessage.tone}`} role="status" aria-live="polite">{copyMessage.text}</span>}
    </div>
  );
}