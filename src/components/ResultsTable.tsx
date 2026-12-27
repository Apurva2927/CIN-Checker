import type { ValidationResult } from '../types/validation';

interface ResultsTableProps {
  results: ValidationResult[];
}

function ResultRow({ result }: { result: ValidationResult }) {
  return (
    <article className={`result-card${result.valid ? '' : ' result-card-invalid'}`}>
      <div className="result-identity">
        <span className={`result-mark ${result.valid ? 'mark-valid' : 'mark-invalid'}`} aria-hidden="true">
          {result.valid ? '✓' : '!'}
        </span>
        <div className="identifier-cell">
          <code>{result.normalized || '—'}</code>
          <span className="entity-label">{result.entityType}</span>
        </div>
      </div>
      <div className="result-detail detail-status">
        <span className="detail-label">Status</span>
        <span className={`status-pill ${result.valid ? 'status-valid' : 'status-invalid'}`}>
          {result.valid ? 'Format valid' : 'Needs a look'}
        </span>
      </div>
      <div className="result-detail detail-listing">
        <span className="detail-label">Listing status</span>
        <span className="detail-value">
          {result.listingStatus === 'Not encoded' ? <span className="muted-value">Not encoded</span> : (
            <><span className={`listing-dot ${result.listingStatus === 'Listed' ? 'is-listed' : ''}`} />{result.listingStatus}</>
          )}
        </span>
      </div>
      <div className="result-detail detail-state">
        <span className="detail-label">State</span>
        <span className="detail-value">{result.state ?? <span className="muted-value">Not encoded</span>}</span>
      </div>
      <div className="result-detail detail-year">
        <span className="detail-label">Incorporated</span>
        <span className="detail-value">{result.year ?? <span className="muted-value">Not encoded</span>}</span>
      </div>
      <div className="result-detail company-type-detail">
        <span className="detail-label">Company type</span>
        <span className="detail-value">{result.companyType}</span>
      </div>
      <div className="result-detail detail-industry">
        <span className="detail-label">Industry code</span>
        <span className="detail-value">{result.industryCode ?? <span className="muted-value">Not encoded</span>}</span>
      </div>
      <div className="result-detail detail-registration">
        <span className="detail-label">ROC reg. no.</span>
        <span className="detail-value">{result.registrationNumber ?? <span className="muted-value">Not encoded</span>}</span>
      </div>
      {!result.valid && (
        <div className="result-errors">
          <span className="error-heading">What needs fixing</span>
          <ul>{result.errors.map((error) => <li key={error}>{error}</li>)}</ul>
        </div>
      )}
    </article>
  );
}

export function ResultsTable({ results }: ResultsTableProps) {
  if (results.length === 0) {
    return <div className="no-matches"><span>⌕</span><strong>No matching identifiers</strong><p>Try another number or change your filters.</p></div>;
  }

  return (
    <div className="result-list" aria-live="polite">
      {results.map((result) => <ResultRow key={`${result.id}-${result.input}`} result={result} />)}
    </div>
  );
}