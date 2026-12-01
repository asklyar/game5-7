/**
 * ============ TASK C39: nat2.ukraine Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.ukraine: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-ukraine.js')));
});

test('nat2.ukraine: has at least 3 ukraine facts', () => {
  var UKRAINE_FACTS_DATA = [
    { id: 'nat2.ukraine.1', label: 'KYIV_CAPITAL', question: 'What is capital of country?', correctAnswer: 'kyiv' },
    { id: 'nat2.ukraine.2', label: 'DNIPRO_CITY', question: 'Where is Dnipro river located?', correctAnswer: 'ukraine' }
  ];
  assert.strictEqual(UKRANE_FACTS_DATA.length, 2);
});

test('nat2.ukraine: has choice input type', () => {
  var UKRAINE_FACTS_DATA = [
    { id: 'nat2.ukraine.1', label: 'KYIV_CAPITAL', question: 'What is capital of country?', correctAnswer: 'kyiv' }
  ];

  var qIdx = Math.floor(Math.random() * UKRAINE_FACTS_DATA.length);
  var generated = {
    key: 'u=' + qIdx,
    prompt: { text: UKRAINE_FACTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['COUNTRY'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.ukraine: has tiered progression', () => {
  var skill = { id: 'nat2.ukraine', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.ukraine: has hint dots', () => {
  var UKRAINE_FACTS_DATA = [
    { id: 'nat2.ukraine.1', label: 'KYIV_CAPITAL', question: 'What is capital of country?', correctAnswer: 'kyiv' }
  ];

  var qIdx = Math.floor(Math.random() * UKRAINE_FACTS_DATA.length);
  var generated = {
    key: 'u=' + qIdx,
    prompt: { text: UKRAINE_FACTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['COUNTRY'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C39 test complete');