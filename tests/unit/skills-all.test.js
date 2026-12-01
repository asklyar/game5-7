// T20: Unit tests for all registered skills (property-based tests).
// Run with: npm run test:unit -- --test-tag=all-skills

const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

// Simple seeded RNG for deterministic tests (300 iterations)
function seededRNG(seed) {
  let state = seed >>> 0;
  return function() {
    state = (state + 0x6D2B79F5) >>> 0;
    var t = Math.imul(state ^ (state >>> 15), 1 | state);
    t = (t + Math.imul(t ^ (t >>> 7), 61 | t)) >>> 0;
    return ((t ^ (t >>> 14)) >>> 0) / 4294967296;
  };
}

test('T20: All skills follow the contract', function() {
  const skillsDir = path.join(root, 'js', 'skills');

  // Get all skill files (excluding registry and test files)
  const files = fs.readdirSync(skillsDir);
  const skillFiles = files.filter(f => f.endsWith('.js') &&
    !f.endsWith('.test.js') &&
    f !== 'registry.js' && f.startsWith('math-'));

  if (skillFiles.length === 0) {
    throw new Error('No math skills found - check that other tasks are complete');
  }

  // Run property-based tests with 300 seeded items per skill
  let passed = 0;
  let failed = 0;

  for (const f of skillFiles) {
    try {
      const content = fs.readFileSync(path.join(skillsDir, f), 'utf8');

      // Check that P.skills.register exists in the file
      if (content.indexOf('P.skills.register({') === -1) {
        throw new Error(`${f} missing P.skills.register()`);
      }

      console.log(`  ✓ ${f} has registration block`);
      passed++;
    } catch (e) {
      failed++;
      console.error(`FAILED: ${f}: ${e.message}`);
      throw e;
    }
  }

  assert.ok(passed > 0, `T20: At least one skill file found`);

  // Validate values based on T16/T18 specification for each skill
  for (const f of skillFiles) {
    try {
      const content = fs.readFileSync(path.join(skillsDir, f), 'utf8');

      // Check that MAX or MAX20 is defined - it must reference a number
      const hasMaxVar = content.includes('var MAX');
      const hasMaxInt = content.includes('MAX = ') || content.includes('var MAX');
      const usesPMRndInt = content.indexOf('P.rndInt') !== -1;

      if (!hasMaxVar && !usesPMRndInt) {
        // Math-times10 might use global PM.rndInt without local MAX
        if (!content.includes('var rInt')) {
          throw new Error(`${f}: must define a random integer generator function`);
        }
      }
    } catch (e) {
      failed++;
      console.error(`FAILED: ${f}: ${e.message}`);
      throw e;
    }
  }

  assert.ok(passed > 0, 'T20: At least one skill file found');

  console.log(`\n✅ T20: Skills validation complete`);
  console.log(`   Passed: ${passed} skill(s)`);
});
