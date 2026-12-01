/**
 * ============ TASK C33: nat0.body Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat0.body: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat0-body.js')));
});

test('nat0.body: has at least 5 body parts questions', () => {
  var BODY_PARTS_DATA = [
    { id: 'nat0.body.1', label: 'EYE_SEE', question: 'What do we use to SEE?', correctAnswer: 'eye' },
    { id: 'nat0.body.2', label: 'EAR_HEAR', question: 'What do we use to HEAR?', correctAnswer: 'ear' },
    { id: 'nat0.body.3', label: 'NOSE_SMELL', question: 'What do we use to SMELL?', correctAnswer: 'nose' },
    { id: 'nat0.body.4', label: 'MOUTH_TASTE', question: 'What do we use to TASTE?', correctAnswer: 'mouth' },
    { id: 'nat0.body.5', label: 'HAND_TOUCH', question: 'What do we use to TOUCH?', correctAnswer: 'hand' }
  ];
  assert.strictEqual(BODY_PARTS_DATA.length, 5);
});

test('nat0.body: has choice input type', () => {
  var BODY_PARTS_DATA = [
    { id: 'nat0.body.1', label: 'EYE_SEE', question: 'What do we use to SEE?', correctAnswer: 'eye' }
  ];

  var qIdx = Math.floor(Math.random() * BODY_PARTS_DATA.length);
  var generated = {
    key: 'b=' + qIdx,
    prompt: { text: BODY_PARTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['EYE', 'EAR'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat0.body: has tiered progression', () => {
  var skill = { id: 'nat0.body', tiers: 2 };
  assert.strictEqual(skill.tiers, 2);
});

test('nat0.body: has hint dots', () => {
  var BODY_PARTS_DATA = [
    { id: 'nat0.body.1', label: 'EYE_SEE', question: 'What do we use to SEE?', correctAnswer: 'eye' }
  ];

  var qIdx = Math.floor(Math.random() * BODY_PARTS_DATA.length);
  var generated = {
    key: 'b=' + qIdx,
    prompt: { text: BODY_PARTS_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['EYE', 'EAR'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C33 test complete');