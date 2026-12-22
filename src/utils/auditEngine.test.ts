import test from 'node:test';
import assert from 'node:assert/strict';
import { BUSINESS_TYPES, QUESTION_ORDER, QUESTIONS_BY_TYPE } from '../data/auditData';
import type { AuditAnswerMap } from '../types/audit';
import { calculateAuditResult, getScoreBand } from './auditEngine';

function makeAnswers(score: 0 | 1 | 2 | 3): AuditAnswerMap {
  return Object.fromEntries(QUESTION_ORDER.map((key) => [key, score])) as AuditAnswerMap;
}

test('all-worst answers score 0 and return Manual and exposed with 3 real weak areas', () => {
  for (const type of BUSINESS_TYPES) {
    const result = calculateAuditResult(type.id, makeAnswers(0));
    assert.equal(result.score, 0, `${type.id} should score 0`);
    assert.equal(result.band, 'Manual and exposed');
    assert.equal(result.noMajorLeaks, false);
    assert.equal(result.weakAreas.length, 3);
    assert.ok(result.whatsappUrl.startsWith('https://wa.me/2349056529919?text='));
    const decoded = decodeURIComponent(result.whatsappUrl.split('text=')[1]);
    assert.ok(decoded.includes(type.label), 'WhatsApp message must include business type');
    assert.ok(decoded.includes('0/100'), 'WhatsApp message must include score');
    assert.ok(decoded.includes(result.weakAreas[0].leakTitle), 'WhatsApp message must include biggest leak');
  }
});

test('all-best answers score 100 and return no leaks found', () => {
  for (const type of BUSINESS_TYPES) {
    const result = calculateAuditResult(type.id, makeAnswers(3));
    assert.equal(result.score, 100, `${type.id} should score 100`);
    assert.equal(result.band, 'Mostly organised');
    assert.equal(result.noMajorLeaks, true);
    assert.equal(result.weakAreas.length, 0, 'Must never invent leaks at 100');
    assert.ok(result.bandSummary.toLowerCase().includes('no major leaks found'));
    const decoded = decodeURIComponent(result.whatsappUrl.split('text=')[1]);
    assert.ok(decoded.includes(type.label));
    assert.ok(decoded.includes('100/100'));
    assert.ok(decoded.includes('No major leaks found'));
  }
});

test('only real weak areas are listed and never padded to 3', () => {
  const answers: AuditAnswerMap = {
    ...makeAnswers(3),
    payments: 0,
    reporting: 2,
  };
  const result = calculateAuditResult('school', answers);
  assert.equal(result.noMajorLeaks, false);
  assert.equal(result.weakAreas.length, 2, 'Should list only the 2 imperfect areas');
  assert.equal(result.weakAreas[0].key, 'payments', 'Lowest scoring leak must come first');
  assert.equal(result.weakAreas[1].key, 'reporting');
  assert.equal(result.score, Math.round(((6 * 3 + 0 + 2) / 24) * 100));
});

test('band boundaries match plain labels', () => {
  assert.equal(getScoreBand(0).band, 'Manual and exposed');
  assert.equal(getScoreBand(44).band, 'Manual and exposed');
  assert.equal(getScoreBand(45).band, 'Partly organised');
  assert.equal(getScoreBand(79).band, 'Partly organised');
  assert.equal(getScoreBand(80).band, 'Mostly organised');
  assert.equal(getScoreBand(100).band, 'Mostly organised');
});

test('copy and question datasets contain no em dashes or en dashes', () => {
  const allStrings: string[] = [];
  for (const bt of BUSINESS_TYPES) {
    allStrings.push(bt.label, bt.shortLabel, bt.description, bt.pricingNote);
    const qs = QUESTIONS_BY_TYPE[bt.id];
    assert.equal(qs.length, 8, `${bt.id} must have 8 questions`);
    for (const q of qs) {
      allStrings.push(q.topicLabel, q.prompt, q.leakTitle, q.leakCost, q.firstFix);
      for (const opt of q.options) {
        allStrings.push(opt.label, opt.detail);
      }
    }
    const sampleWorst = calculateAuditResult(bt.id, makeAnswers(0));
    const sampleBest = calculateAuditResult(bt.id, makeAnswers(3));
    allStrings.push(sampleWorst.bandSummary, sampleWorst.copySummary, sampleBest.copySummary);
  }

  for (const text of allStrings) {
    assert.equal(text.includes('\u2014'), false, `Found em dash in: ${text}`);
    assert.equal(text.includes('\u2013'), false, `Found en dash in: ${text}`);
  }
});
