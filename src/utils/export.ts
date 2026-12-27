import type { ValidationResult } from '../types/validation';

function safeCell(value: string | number): string {
  const text = String(value);
  return /^[\u0000-\u0020]*[=+\-@]/.test(text) ? `'${text}` : text;
}

function escapeCsv(value: string | number): string {
  return `"${safeCell(value).replace(/"/g, '""')}"`;
}

export function formatResultsForClipboard(results: ValidationResult[]): string {
  const rows = [
    ['Identifier', 'Valid format', 'Entity type', 'Listing status', 'State', 'Year of incorporation', 'Company type', 'Industry code', 'Registration number', 'Issues'],
    ...results.map((result) => [
      result.normalized,
      result.valid ? 'Yes' : 'No',
      result.entityType,
      result.listingStatus,
      result.state ?? 'Not encoded',
      result.year ?? 'Not encoded',
      result.companyType,
      result.industryCode ?? 'Not encoded',
      result.registrationNumber ?? 'Not encoded',
      result.errors.join('; ') || '—',
    ]),
  ];
  return rows.map((row) => row
    .map((value) => safeCell(String(value).replace(/[\t\r\n]+/g, ' ')))
    .join('\t')).join('\n');
}

export function downloadResults(results: ValidationResult[]): void {
  const rows = [
    ['Identifier', 'Valid format', 'Entity type', 'Listing status', 'State', 'Year of incorporation', 'Company type', 'Industry code', 'Registration number', 'Issues'],
    ...results.map((result) => [
      result.normalized,
      result.valid ? 'Yes' : 'No',
      result.entityType,
      result.listingStatus,
      result.state ?? 'Not encoded',
      result.year ?? 'Not encoded',
      result.companyType,
      result.industryCode ?? 'Not encoded',
      result.registrationNumber ?? 'Not encoded',
      result.errors.join('; ') || '—',
    ]),
  ];
  const csv = `\uFEFF${rows.map((row) => row.map(escapeCsv).join(',')).join('\r\n')}`;
  const url = URL.createObjectURL(new Blob([csv], { type: 'text/csv;charset=utf-8;' }));
  const link = document.createElement('a');
  link.href = url;
  link.download = 'filesure-cin-llpin-results.csv';
  document.body.appendChild(link);
  link.click();
  link.remove();
  window.setTimeout(() => URL.revokeObjectURL(url), 1000);
}