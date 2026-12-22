import test from 'node:test';
import assert from 'node:assert/strict';
import {
  buildAdminLeadWhatsappUrl,
  escapeCsvCell,
  generateLeadsCsv,
  parseTrackingParams,
  validateNigerianPhone,
} from './leadUtils';
import type { AdminRecordItem } from '../types/audit';

test('parseTrackingParams extracts valid sources, ref, and defaults to direct', () => {
  assert.deepEqual(parseTrackingParams('?source=whatsapp&ref=penn-connect'), {
    source: 'whatsapp',
    ref: 'penn-connect',
  });
  assert.deepEqual(parseTrackingParams('?source=STATUS'), {
    source: 'status',
    ref: null,
  });
  assert.deepEqual(parseTrackingParams('?source=unknown&ref=grace-academy'), {
    source: 'direct',
    ref: 'grace-academy',
  });
  assert.deepEqual(parseTrackingParams(''), {
    source: 'direct',
    ref: null,
  });
});

test('validateNigerianPhone accepts common NG mobile formats and rejects invalid ones', () => {
  const local = validateNigerianPhone('0803 123 4567');
  assert.equal(local.valid, true);
  assert.equal(local.normalized, '+2348031234567');
  assert.equal(local.waDigits, '2348031234567');

  const intl = validateNigerianPhone('+234 905 652 9919');
  assert.equal(intl.valid, true);
  assert.equal(intl.normalized, '+2349056529919');

  const raw234 = validateNigerianPhone('2347012345678');
  assert.equal(raw234.valid, true);
  assert.equal(raw234.normalized, '+2347012345678');

  const ten = validateNigerianPhone('8123456789');
  assert.equal(ten.valid, true);
  assert.equal(ten.normalized, '+2348123456789');

  assert.equal(validateNigerianPhone('12345').valid, false);
  assert.equal(validateNigerianPhone('+1 415 555 2671').valid, false);
  assert.equal(validateNigerianPhone('06012345678').valid, false);
  assert.equal(validateNigerianPhone('').valid, false);
});

test('buildAdminLeadWhatsappUrl includes lead name, business, score, and biggest leak', () => {
  const url = buildAdminLeadWhatsappUrl({
    contactName: 'Ada Okafor',
    businessName: 'Grace Schools',
    businessTypeLabel: 'School',
    whatsappNumber: '+2348031234567',
    score: 42,
    biggestLeak: 'Unreconciled fees and hidden balances',
  });
  assert.ok(url.startsWith('https://wa.me/2348031234567?text='));
  const decoded = decodeURIComponent(url.split('text=')[1]);
  assert.ok(decoded.includes('Ada'));
  assert.ok(decoded.includes('Grace Schools'));
  assert.ok(decoded.includes('42/100'));
  assert.ok(decoded.includes('unreconciled fees and hidden balances'));
});

test('CSV export neutralizes formula injection and escapes quotes/commas', () => {
  assert.equal(escapeCsvCell('=SUM(A1:A2)'), "'=SUM(A1:A2)");
  assert.equal(escapeCsvCell('+2348031234567'), "'+2348031234567");
  assert.equal(escapeCsvCell('Hello, "Benin"'), '"Hello, ""Benin"""');

  const sample: AdminRecordItem[] = [
    {
      id: 'aud_1',
      auditId: 'aud_1',
      createdAt: Date.UTC(2026, 11, 22, 10, 0, 0),
      businessName: 'Benin Meds, Ltd',
      contactName: 'Dr. Ehi',
      whatsappNumber: '+2348031234567',
      businessType: 'pharmacy',
      businessTypeLabel: 'Pharmacy / store',
      score: 58,
      band: 'Partly organised',
      biggestLeak: 'Stockouts, shrinkage, and expired goods',
      source: 'whatsapp',
      ref: 'benin-meds',
      status: 'New',
      isAnonymous: false,
      whatsappClicked: true,
      answers: [],
    },
  ];
  const csv = generateLeadsCsv(sample);
  assert.ok(csv.includes('Business Name'));
  assert.ok(csv.includes('"Benin Meds, Ltd"'));
  assert.ok(csv.includes("'+2348031234567"));
  assert.ok(csv.includes('benin-meds'));
});
