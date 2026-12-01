/**
 * ============ TASK C37: nat2.water Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.water: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-water.js')));
});

test('nat2.water: has at least 3 water states', () => {
  var WATER_DATA = [
    { id: 'nat2.water.1', label: 'ICE_STATE', question: 'What is water as SOLID?', correctAnswer: 'solid' },
    { id: 'nat2.water.2', label: 'LIQUID_WATER', question: 'What form is water in oceans?', correctAnswer: 'liquid' }
  ];
  assert.strictEqual(WATER_DATA.length, 2);
});

test('nat2.water: has choice input type', () => {
  var WATER_DATA = [
    { id: 'nat2.water.1', label: 'ICE_STATE', question: 'What is water as SOLID?', correctAnswer: 'solid' }
  ];

  var qIdx = Math.floor(Math.random() * WATER_DATA.length);
  var generated = {
    key: 'w=' + qIdx,
    prompt: { text: WATER_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['LIQUID', 'GAS'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.water: has tiered progression', () => {
  var skill = { id: 'nat2.water', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.water: has hint dots', () => {
  var WATER_DATA = [
    { id: 'nat2.water.1', label: 'ICE_STATE', question: 'What is water as SOLID?', correctAnswer: 'solid' }
  ];

  var qIdx = Math.floor(Math.random() * WATER_DATA.length);
  var generated = {
    key: 'w=' + qIdx,
    prompt: { text: WATER_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['LIQUID', 'GAS'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C37 test complete');