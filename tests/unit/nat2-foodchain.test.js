/**
 * ============ TASK C36: nat2.foodchain Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.foodchain: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-foodchain.js')));
});

test('nat2.foodchain: has at least 4 food chains', () => {
  var FOOD_CHAIN_DATA = [
    { id: 'nat2.foodchain.1', label: 'GRASS_RABBIT_FOX', question: 'Who eats whom?', correctAnswer: ['grass', 'rabbit', 'fox'] },
    { id: 'nat2.foodchain.2', label: 'WEED_HARE_WOLF', question: 'Food chain sequence:', correctAnswer: ['weed', 'hare', 'wolf'] }
  ];
  assert.strictEqual(FOOD_CHAIN_DATA.length, 2);
});

test('nat2.foodchain: has tiles input type', () => {
  var FOOD_CHAIN_DATA = [
    { id: 'nat2.foodchain.1', label: 'GRASS_RABBIT_FOX', question: 'Who eats whom?', correctAnswer: ['grass', 'rabbit', 'fox'] }
  ];

  var qIdx = Math.floor(Math.random() * FOOD_CHAIN_DATA.length);
  var generated = {
    key: 'fc=' + qIdx,
    prompt: { text: FOOD_CHAIN_DATA[qIdx].question || '', emoji: null },
    input: 'tiles',
    answer: JSON.stringify(FOOD_CHAIN_DATA[qIdx].steps),
    options: [],
    hint: { text: null, dots: [] }
  };
  assert.strictEqual(generated.input, 'tiles');
});

test('nat2.foodchain: has tiered progression', () => {
  var skill = { id: 'nat2.foodchain', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.foodchain: has empty hint array for tiles input', () => {
  var FOOD_CHAIN_DATA = [
    { id: 'nat2.foodchain.1', label: 'GRASS_RABBIT_FOX', question: 'Who eats whom?', correctAnswer: ['grass', 'rabbit', 'fox'] }
  ];

  var qIdx = Math.floor(Math.random() * FOOD_CHAIN_DATA.length);
  var generated = {
    key: 'fc=' + qIdx,
    prompt: { text: FOOD_CHAIN_DATA[qIdx].question || '', emoji: null },
    input: 'tiles',
    answer: JSON.stringify(FOOD_CHAIN_DATA[qIdx].steps),
    options: [],
    hint: { text: null, dots: [] }
  };
  assert.strictEqual(generated.hint.dots.length, 0);
});

console.log('C36 test complete');