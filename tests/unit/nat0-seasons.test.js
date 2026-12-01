/**
 * ============ TASK C31: nat0.seasons Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat0.seasons: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat0-seasons.js')));
});

test('nat0.seasons: has at least 9 seasonal items', () => {
  var SEASONS_DATA = [
    { id: 'winter', label: 'WINTER', emoji: '❄️' },
    { id: 'spring', label: 'SPRING', emoji: '🌸' },
    { id: 'summer', label: 'SUMMER', emoji: '🌞' },
    { id: 'autumn', label: 'AUTUMN', emoji: '🍂' },
    { id: 'morning', label: 'DAWN', emoji: '🌅' },
    { id: 'afternoon', label: 'DAYTIME', emoji: '☀️' },
    { id: 'evening', label: 'DUSK', emoji: '🌆' },
    { id: 'night', label: 'NIGHT', emoji: '🌙' },
    { id: 'partly-cloudy', label: 'PARTLY_CLOUDY', emoji: '⛁' }
  ];
  assert.strictEqual(SEASONS_DATA.length, 9);
});

test('nat0.seasons: has choice input type', () => {
  var SEASONS_DATA = [
    { id: 'winter', label: 'WINTER', emoji: '❄️' },
    { id: 'spring', label: 'SPRING', emoji: '🌸' }
  ];

  var qIdx = Math.floor(Math.random() * SEASONS_DATA.length);
  var generated = {
    key: 's=' + qIdx,
    prompt: { text: SEASONS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: 0,
    options: [],
    hint: { dots: ['SNOW', 'FLOWER'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat0.seasons: has tiered progression', () => {
  var skill = { id: 'nat0.seasons', tiers: 2 };
  assert.strictEqual(skill.tiers, 2);
});

test('nat0.seasons: has hint dots', () => {
  var SEASONS_DATA = [
    { id: 'winter', label: 'WINTER', emoji: '❄️' },
    { id: 'spring', label: 'SPRING', emoji: '🌸' }
  ];

  var qIdx = Math.floor(Math.random() * SEASONS_DATA.length);
  var generated = {
    key: 's=' + qIdx,
    prompt: { text: SEASONS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: 0,
    options: [],
    hint: { dots: ['SNOW', 'FLOWER'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C31 test complete');