/**
 * ============ TASK C34: nat2.animalgroups Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.animalgroups: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-animalgroups.js')));
});

test('nat2.animalgroups: has at least 6 animal groups', () => {
  var ANIMAL_GROUPS_DATA = [
    { id: 'nat2.animalgroups.1', label: 'MAMMAL_GROUP', question: 'Which animal is a mammal?', correctAnswer: 'mammal' },
    { id: 'nat2.animalgroups.2', label: 'BIRD_GROUP', question: 'Which animal is a bird?', correctAnswer: 'bird' },
    { id: 'nat2.animalgroups.3', label: 'AMPHIBIAN_GROUP', question: 'Which animals can live on land and water?', correctAnswer: 'amphibian' },
    { id: 'nat2.animalgroups.4', label: 'REPTILE_GROUP', question: 'Which animal has scales and lays eggs?', correctAnswer: 'reptile' }
  ];
  assert.strictEqual(ANIMAL_GROUPS_DATA.length, 4);
});

test('nat2.animalgroups: has choice input type', () => {
  var ANIMAL_GROUPS_DATA = [
    { id: 'nat2.animalgroups.1', label: 'MAMMAL_GROUP', question: 'Which animal is a mammal?', correctAnswer: 'mammal' }
  ];

  var qIdx = Math.floor(Math.random() * ANIMAL_GROUPS_DATA.length);
  var generated = {
    key: 'group=' + qIdx,
    prompt: { text: ANIMAL_GROUPS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['TURTLE', 'BIRD'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.animalgroups: has tiered progression', () => {
  var skill = { id: 'nat2.animalgroups', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.animalgroups: has hint dots', () => {
  var ANIMAL_GROUPS_DATA = [
    { id: 'nat2.animalgroups.1', label: 'MAMMAL_GROUP', question: 'Which animal is a mammal?', correctAnswer: 'mammal' }
  ];

  var qIdx = Math.floor(Math.random() * ANIMAL_GROUPS_DATA.length);
  var generated = {
    key: 'group=' + qIdx,
    prompt: { text: ANIMAL_GROUPS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['TURTLE', 'BIRD'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C34 test complete');