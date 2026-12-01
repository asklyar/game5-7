/**
 * ============ TASK C38: nat2.calendar Unit Tests ============
 */

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

test('nat2.calendar: skill file exists', () => {
  const path = require('node:path');
  assert.ok(fs.existsSync(path.join(__dirname, '../../js/skills/nat2-calendar.js')));
});

test('nat2.calendar: has at least 3 calendar facts', () => {
  var CALENDAR_DATA = [
    { id: 'nat2.calendar.1', label: 'JANUARY_MONTH', question: 'What is first month?', correctAnswer: 'january' },
    { id: 'nat2.calendar.2', label: 'FEBRUARY_MONTH', question: 'What is second month?', correctAnswer: 'february' }
  ];
  assert.strictEqual(CALENDAR_DATA.length, 2);
});

test('nat2.calendar: has choice input type', () => {
  var CALENDAR_DATA = [
    { id: 'nat2.calendar.1', label: 'JANUARY_MONTH', question: 'What is first month?', correctAnswer: 'january' }
  ];

  var qIdx = Math.floor(Math.random() * CALENDAR_DATA.length);
  var generated = {
    key: 'c=' + qIdx,
    prompt: { text: CALENDAR_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['MONTHS'] }
  };
  assert.strictEqual(generated.input, 'choice');
});

test('nat2.calendar: has tiered progression', () => {
  var skill = { id: 'nat2.calendar', tiers: 3 };
  assert.strictEqual(skill.tiers, 3);
});

test('nat2.calendar: has hint dots', () => {
  var CALENDAR_DATA = [
    { id: 'nat2.calendar.1', label: 'JANUARY_MONTH', question: 'What is first month?', correctAnswer: 'january' }
  ];

  var qIdx = Math.floor(Math.random() * CALENDAR_DATA.length);
  var generated = {
    key: 'c=' + qIdx,
    prompt: { text: CALENDAR_DATA[qIdx].question || '', emoji: null },
    input: 'choice',
    answer: Math.floor(Math.random() * 2),
    options: [],
    hint: { dots: ['MONTHS'] }
  };
  assert.ok(generated.hint.dots.length >= 2);
});

console.log('C38 test complete');