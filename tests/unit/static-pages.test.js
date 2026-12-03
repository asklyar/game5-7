// R06: 404 page is correct and static; the page shells request nothing from third parties.
const test = require('node:test');
const assert = require('node:assert');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');
const read = (f) => fs.readFileSync(path.join(root, f), 'utf8');

test('R06 404: Ukrainian page with lang and a relative link back to the game', () => {
  const html = read('404.html');
  assert.match(html, /<html lang="uk">/);
  assert.match(html, /<a [^>]*href="index\.html"/, 'link is relative (works under /game5-7/)');
  assert.doesNotMatch(html, /href="\//, 'no root-absolute links');
  assert.doesNotMatch(html, /Моливо|Доку/, 'known typos are gone');
  assert.doesNotMatch(html, /data-i18n/, 'static page does not depend on the strings module');
});

test('R06/privacy: 404 page, index page and main stylesheet have no external URLs', () => {
  for (const f of ['404.html', 'index.html', 'css/main.css']) {
    const src = read(f);
    assert.doesNotMatch(src, /https?:\/\//, `${f} has no http(s) URL`);
    assert.doesNotMatch(src, /googleapis|gstatic/, `${f} has no Google fonts/CDN`);
  }
});
