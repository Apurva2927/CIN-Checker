import type { ValidationResult } from '../types/validation';

interface SummaryStatsProps {
  results: ValidationResult[];
}

export function SummaryStats({ results }: SummaryStatsProps) {
  const valid = results.filter((item) => item.valid).length;
  const invalid = results.length - valid;
  const companies = results.filter((item) => item.entityType === 'Company').length;
  const llps = results.filter((item) => item.entityType === 'LLP').length;

  const stats = [
    { label: 'Total', value: results.length, tone: 'neutral', icon: '#' },
    { label: 'Valid', value: valid, tone: 'green', icon: '✓' },
    { label: 'Invalid', value: invalid, tone: 'red', icon: '!' },
    { label: 'Companies', value: companies, tone: 'blue', icon: 'C' },
    { label: 'LLPs', value: llps, tone: 'violet', icon: 'L' },
  ];

  return (
    <div className="summary-grid" aria-label="Validation summary">
      {stats.map((stat) => (
        <div className="summary-card" key={stat.label}>
          <span className={`summary-icon ${stat.tone}`} aria-hidden="true">{stat.icon}</span>
          <div><strong>{stat.value}</strong><span>{stat.label}</span></div>
        </div>
      ))}
    </div>
  );
}