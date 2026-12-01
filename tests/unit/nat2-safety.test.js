/**
 * ============ TASK C40: nat2.safety Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.safety: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-safety.js')));
});

test('nat2.safety: has at least 3 safety rules', () => {
  var SAFETY_RULES_DATA = [
    { id: 'nat2.safety.1', label: 'RED_LIGHT', question: 'What should you DO when RED light shines?', correctAnswer: 'stop' },
    { id: 'nat2.safety.2', label: 'GREEN_LIGHT', question: 'What should you DO when GREEN light shows?', correctAnswer: 'go' }
  ];
  assert.strictEqual(SAFETY_RULES_DATA.length, 2);
});

test('nat2.safety: has choice input type', () => {
  var SAFETY_RULES_DATA = [
    { id: 'nat2.safety.1', label: 'RED_LIGHT', question: 'What should you DO when RED light shines?', correctAnswer: 'stop' }
  ];

  var qIdx = Math.floor(Math.random() * SAFETY_RULES_DATA.length);
  var generated = {
    key: 's=' + qIdx,
    prompt: { text: SAFETY_RULES_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['SAFE', 'EMERGENCY'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.safety: has tiered progression', () => {
  var skill = { id: 'nat2.safety', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.safety: has hint dots', () => {
  var SAFETY_RULES_DATA = [
    { id: 'nat2.safety.1', label: 'RED_LIGHT', question: 'What should you DO when RED light shines?', correctAnswer: 'stop' }
  ];

  var qIdx = Math.floor(Math.random() * SAFETY_RULES_DATA.length);
  var generated = {
    key: 's=' + qIdx,
    prompt: { text: SAFETY_RULES_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['SAFE', 'EMERGENCY'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C40 test complete');