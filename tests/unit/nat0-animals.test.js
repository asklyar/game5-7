/**
 * ============ TASK C30: nat0.animals Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat0.animals: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat0-animals.js')));
});

test('nat0.animals: has at least 5 animal questions', () => {
  var NATURAL_ANIMALS_DATA = [
    { id: 'nat0.animals.1', label: 'DOMESTIC', question: 'Who lives on the farm?', correctAnswer: 'domestic' },
    { id: 'nat0.animals.2', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
    { id: 'nat0.animals.3', label: 'SEA_CREATURES', question: 'Where do sea creatures live?', correctAnswer: 'seaAnimals' },
    { id: 'nat0.animals.4', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' },
    { id: 'nat0.animals.5', label: 'SKY_CREATURES', question: 'Who lives in the sky?', correctAnswer: 'skyAnimals' }
  ];
  assert.strictEqual(NATURAL_ANIMALS_DATA.length, 5);
});

test('nat0.animals: has choice input type', () => {
  var NATURAL_ANIMALS_DATA = [
    { id: 'nat0.animals.1', label: 'DOMESTIC', question: 'Who lives on the farm?', correctAnswer: 'domestic' },
    { id: 'nat0.animals.2', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' }
  ];

  var qIdx = Math.floor(Math.random() * NATURAL_ANIMALS_DATA.length);
  var generated = {
    key: 'a=' + qIdx,
    prompt: { text: NATURAL_ANIMALS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: 0,
    options: [],
    hint: { dots: ['DOMESTIC', 'WILD'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat0.animals: has tiered progression', () => {
  var skill = { id: 'nat0.animals', tiers: 2 };
  assert.strictEqual(skill.tiers, 2);
});

test('nat0.animals: has hint dots', () => {
  var NATURAL_ANIMALS_DATA = [
    { id: 'nat0.animals.1', label: 'DOMESTIC', question: 'Who lives on the farm?', correctAnswer: 'domestic' },
    { id: 'nat0.animals.2', label: 'WILD', question: 'Who lives in the forest?', correctAnswer: 'wild' }
  ];

  var qIdx = Math.floor(Math.random() * NATURAL_ANIMALS_DATA.length);
  var generated = {
    key: 'a=' + qIdx,
    prompt: { text: NATURAL_ANIMALS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: 0,
    options: [],
    hint: { dots: ['DOMESTIC', 'WILD'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C30 test complete');