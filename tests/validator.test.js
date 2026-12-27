import assert from 'node:assert/strict';
import test from 'node:test';
import { validateIdentifier, validateLines } from '../src/utils/validator.js';

const CURRENT_YEAR = 2026;

test('decodes a CIN and normalizes its case', () => {
  const result = validateIdentifier('l17110mh1973plc019786', 1, CURRENT_YEAR);

  assert.equal(result.valid, true);
  assert.equal(result.normalized, 'L17110MH1973PLC019786');
  assert.equal(result.listingStatus, 'Listed');
  assert.equal(result.state, 'Maharashtra');
  assert.equal(result.year, 1973);
  assert.equal(result.companyType, 'Public limited company');
});

test('accepts the state-code variants and company types supported by the data table', () => {
  const chhattisgarh = validateIdentifier('U12345CG2020GAP123456', 1, CURRENT_YEAR);
  const legacyChhattisgarh = validateIdentifier('U12345CT2020GAT123456', 2, CURRENT_YEAR);
  const uttarakhand = validateIdentifier('U12345UR2020FLC123456', 3, CURRENT_YEAR);
  const ladakh = validateIdentifier('U12345LA2020GOI123456', 4, CURRENT_YEAR);

  assert.equal(chhattisgarh.state, 'Chhattisgarh');
  assert.equal(chhattisgarh.companyType, 'General association company (public)');
  assert.equal(legacyChhattisgarh.state, 'Chhattisgarh (alternate code)');
  assert.equal(legacyChhattisgarh.companyType, 'General association company (private)');
  assert.equal(uttarakhand.state, 'Uttarakhand (alternate code)');
  assert.equal(uttarakhand.companyType, 'Financial leasing company (public)');
  assert.equal(ladakh.state, 'Ladakh');
  assert.equal(ladakh.valid, true);
});

test('accepts LLPINs with or without the display hyphen', () => {
  const plain = validateIdentifier('AAA1234', 1, CURRENT_YEAR);
  const dashed = validateIdentifier('AAA-1234', 2, CURRENT_YEAR);

  assert.equal(plain.valid, true);
  assert.equal(plain.normalized, 'AAA-1234');
  assert.equal(dashed.valid, true);
  assert.equal(dashed.normalized, 'AAA-1234');
});

test('rejects malformed LLPINs and does not treat FLLPIN as an LLPIN', () => {
  const tooLong = validateIdentifier('AAA-12345', 1, CURRENT_YEAR);
  const foreign = validateIdentifier('FLLPIN', 2, CURRENT_YEAR);

  assert.equal(tooLong.valid, false);
  assert.match(tooLong.errors[0], /seven letters\/digits/);
  assert.equal(foreign.entityType, 'Unrecognized');
});

test('reports CIN field errors and future incorporation years', () => {
  const unknownState = validateIdentifier('L17110XX1973PLC019786', 1, CURRENT_YEAR);
  const futureYear = validateIdentifier('U17110MH2027PTC019786', 2, CURRENT_YEAR);

  assert.equal(unknownState.valid, false);
  assert.match(unknownState.errors[0], /not a recognised/);
  assert.match(futureYear.errors[0], /in the future/);
});

test('validates non-empty lines and enforces the batch limit', () => {
  const checked = validateLines('\nAAA-1234\n\nL17110MH1973PLC019786\n', CURRENT_YEAR);
  const overLimit = validateLines(Array(501).fill('AAA-1234').join('\n'), CURRENT_YEAR);

  assert.equal(checked.results.length, 2);
  assert.equal(checked.results[1].id, 2);
  assert.equal(checked.error, null);
  assert.equal(overLimit.results.length, 0);
  assert.match(overLimit.error ?? '', /up to 500/);
});
