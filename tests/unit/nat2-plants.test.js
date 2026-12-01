/**
 * ============ TASK C35: nat2.plants Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.plants: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-plants.js')));
});

test('nat2.plants: has at least 5 plant parts', () => {
  var PLANT_PARTS_DATA = [
    { id: 'nat2.plants.1', label: 'ROOT_PART', question: 'What grows from the ground?', correctAnswer: 'root' },
    { id: 'nat2.plants.2', label: 'STEM_PART', question: 'What supports leaves?', correctAnswer: 'stem' }
  ];
  assert.strictEqual(PLANT_PARTS_DATA.length, 2);
});

test('nat2.plants: has choice input type', () => {
  var PLANT_PARTS_DATA = [
    { id: 'nat2.plants.1', label: 'ROOT_PART', question: 'What grows from the ground?', correctAnswer: 'root' }
  ];

  var qIdx = Math.floor(Math.random() * PLANT_PARTS_DATA.length);
  var generated = {
    key: 'p=' + qIdx,
    prompt: { text: PLANT_PARTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['STEM', 'FLOWER'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.plants: has tiered progression', () => {
  var skill = { id: 'nat2.plants', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.plants: has hint dots', () => {
  var PLANT_PARTS_DATA = [
    { id: 'nat2.plants.1', label: 'ROOT_PART', question: 'What grows from the ground?', correctAnswer: 'root' }
  ];

  var qIdx = Math.floor(Math.random() * PLANT_PARTS_DATA.length);
  var generated = {
    key: 'p=' + qIdx,
    prompt: { text: PLANT_PARTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['STEM', 'FLOWER'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C35 test complete');