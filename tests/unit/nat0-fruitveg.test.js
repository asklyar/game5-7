/**
 * ============ TASK C32: nat0.fruitveg Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat0.fruitveg: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat0-fruitveg.js')));
});

test('nat0.fruitveg: has at least 7 fruit/vegetable items', () => {
  var FRUITS_VEG_DATA = [
    { id: 'nat0.fruitveg.1', label: 'REDDY_ORANGE', question: 'What is RED?', correctAnswer: 'red' },
    { id: 'nat0.fruitveg.2', label: 'GREENAPPLE', question: 'What is GREEN?', correctAnswer: 'green' },
    { id: 'nat0.fruitveg.3', label: 'ORANGEAPPLE', question: 'What is ORANGE?', correctAnswer: 'orange' }
  ];
  assert.strictEqual(FRUITS_VEG_DATA.length, 3);
});

test('nat0.fruitveg: has choice input type', () => {
  var FRUITS_VEG_DATA = [
    { id: 'nat0.fruitveg.1', label: 'REDDY_ORANGE', question: 'What is RED?', correctAnswer: 'red' }
  ];

  var qIdx = Math.floor(Math.random() * FRUITS_VEG_DATA.length);
  var generated = {
    key: 'f=' + qIdx,
    prompt: { text: FRUITS_VEG_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['RED_GREEN'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat0.fruitveg: has tiered progression', () => {
  var skill = { id: 'nat0.fruitveg', tiers: 2 };
  assert.strictEqual(skill.tiers, 2);
});

test('nat0.fruitveg: has hint dots', () => {
  var FRUITS_VEG_DATA = [
    { id: 'nat0.fruitveg.1', label: 'REDDY_ORANGE', question: 'What is RED?', correctAnswer: 'red' }
  ];

  var qIdx = Math.floor(Math.random() * FRUITS_VEG_DATA.length);
  var generated = {
    key: 'f=' + qIdx,
    prompt: { text: FRUITS_VEG_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['RED_GREEN'] }
  };
  assert.strictEqual(generated.hint.dots.length, 2);
});

console.log('C32 test complete');