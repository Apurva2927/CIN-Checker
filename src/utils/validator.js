import { COMPANY_TYPES, STATE_CODES } from '../data/mcaData.js';

const CIN_PATTERN = /^[LU]\d{5}[A-Z]{2}\d{4}[A-Z]{3}\d{6}$/;
const LLPIN_PATTERN = /^[A-Z]{3}-?\d{4}$/;

/**
 * @param {string} value
 * @param {number} currentYear
 * @returns {string[]}
 */
function getCinErrors(value, currentYear) {
  const errors = [];

  if (value.length !== 21) {
    errors.push(`A CIN must be exactly 21 characters; this entry has ${value.length}.`);
  }
  if (value.length < 1 || !/^[LU]/.test(value)) {
    errors.push('Character 1 must be L (listed) or U (unlisted).');
  }
  if (value.length < 6 || !/^\d{5}$/.test(value.slice(1, 6))) {
    errors.push('Characters 2–6 (industry code) must be five digits.');
  }

  const stateCode = value.slice(6, 8);
  if (value.length < 8 || !/^[A-Z]{2}$/.test(stateCode)) {
    errors.push('Characters 7–8 (state code) must be two letters.');
  } else if (!STATE_CODES[stateCode]) {
    errors.push(`“${stateCode}” is not a recognised Indian state or territory code.`);
  }

  const yearCode = value.slice(8, 12);
  if (value.length < 12 || !/^\d{4}$/.test(yearCode)) {
    errors.push('Characters 9–12 (incorporation year) must be four digits.');
  } else if (Number(yearCode) === 0) {
    errors.push('The incorporation year must be after year 0000.');
  } else if (Number(yearCode) > currentYear) {
    errors.push(`The incorporation year ${yearCode} is in the future.`);
  }

  if (value.length < 15 || !/^[A-Z]{3}$/.test(value.slice(12, 15))) {
    errors.push('Characters 13–15 (company type) must be three letters.');
  }
  if (value.length < 21 || !/^\d{6}$/.test(value.slice(15, 21))) {
    errors.push('Characters 16–21 (registration number) must be six digits.');
  }
  return errors;
}

/**
 * @typedef {import('../types/validation').ValidationResult} ValidationResult
 */

/**
 * @param {string} input
 * @param {number} id
 * @returns {ValidationResult}
 */
function validateLlpin(input, id) {
  const compact = input.replace(/-/g, '');
  const errors = [];

  if (!LLPIN_PATTERN.test(input)) {
    if (compact.length !== 7) {
      errors.push('An LLPIN must contain seven letters/digits: three letters followed by four digits. The hyphen is optional.');
    } else {
      if (!/^[A-Z]{3}/.test(compact)) {
        errors.push('The first three LLPIN characters must be letters.');
      }
      if (!/^\d{4}$/.test(compact.slice(3))) {
        errors.push('The last four LLPIN characters must be digits.');
      }
    }
    if (input.includes('-') && (input.indexOf('-') !== 3 || input.lastIndexOf('-') !== 3)) {
      errors.push('If present, the LLPIN hyphen must follow the first three letters.');
    }
  }

  return {
    id,
    input,
    normalized: LLPIN_PATTERN.test(input) ? `${compact.slice(0, 3)}-${compact.slice(3)}` : input,
    valid: LLPIN_PATTERN.test(input) && errors.length === 0,
    entityType: 'LLP',
    listingStatus: 'Not encoded',
    state: null,
    year: null,
    companyType: 'Limited Liability Partnership',
    industryCode: null,
    registrationNumber: null,
    errors,
  };
}

/**
 * Validates an identifier's structure only; it does not query MCA records.
 * @param {string} input
 * @param {number} id
 * @param {number} currentYear
 * @returns {ValidationResult}
 */
export function validateIdentifier(input, id, currentYear) {
  const value = input.trim().toUpperCase();

  const looksLikeLlpin = /^[A-Z]{3}-?\d/.test(value)
    || (/^[A-Z]/.test(value) && value.length <= 8 && value.includes('-'));
  if (looksLikeLlpin) {
    return validateLlpin(value, id);
  }

  if (!/^[LU]/.test(value) && value.length !== 21) {
    return {
      id,
      input,
      normalized: value,
      valid: false,
      entityType: 'Unrecognized',
      listingStatus: 'Not encoded',
      state: null,
      year: null,
      companyType: '—',
      industryCode: null,
      registrationNumber: null,
      errors: ['Enter a 21-character CIN or an LLPIN such as AAA-1234.'],
    };
  }

  const errors = getCinErrors(value, currentYear);
  const stateCode = value.slice(6, 8);
  const yearCode = value.slice(8, 12);
  const typeCode = value.slice(12, 15);

  return {
    id,
    input,
    normalized: value,
    valid: CIN_PATTERN.test(value) && errors.length === 0,
    entityType: 'Company',
    listingStatus: value[0] === 'L' ? 'Listed' : value[0] === 'U' ? 'Unlisted' : 'Not encoded',
    state: STATE_CODES[stateCode] ?? null,
    year: /^\d{4}$/.test(yearCode) ? Number(yearCode) : null,
    companyType: COMPANY_TYPES[typeCode] ?? (typeCode ? `Other company type (${typeCode})` : '—'),
    industryCode: /^\d{5}$/.test(value.slice(1, 6)) ? value.slice(1, 6) : null,
    registrationNumber: /^\d{6}$/.test(value.slice(15, 21)) ? value.slice(15, 21) : null,
    errors,
  };
}

/**
 * @param {string} text
 * @param {number} currentYear
 * @param {number} [limit=500]
 * @returns {{results: ValidationResult[], error: string | null}}
 */
export function validateLines(text, currentYear, limit = 500) {
  const lines = text.split(/\r?\n/).map((line) => line.trim()).filter(Boolean);

  if (lines.length === 0) {
    return { results: [], error: 'Paste at least one CIN or LLPIN to get started.' };
  }
  if (lines.length > limit) {
    return {
      results: [],
      error: `This checker supports up to ${limit} identifiers at a time. You pasted ${lines.length}; split the list and try again.`,
    };
  }

  return {
    results: lines.map((line, index) => validateIdentifier(line, index + 1, currentYear)),
    error: null,
  };
}
