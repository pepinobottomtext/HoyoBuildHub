import { test } from 'node:test';
import assert from 'node:assert/strict';
import { extractStatsJs } from '../server/ocr.js';

test('the Windows OCR parser returns the recognized lines the UI displays', () => {
  const result = extractStatsJs('Lv. 80\nCRIT Rate 72.5%\n\nSPD 134', 'hsr');
  assert.deepEqual(result.rawLines, ['Lv. 80', 'CRIT Rate 72.5%', 'SPD 134']);
  assert.equal(result.level, 80);
  assert.equal(result.stats.critRate, 72.5);
});
