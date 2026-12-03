// T24: Test artwork loading strategy with lazy/async defaults.
// Requires actual font files to be present for full verification.

const { test, chromium } = require('@playwright/test');
const fs = require('node:fs');
const path = require('node:path');

const root = path.join(__dirname, '..', '..');

// R09/R07: placeholder from T24, skipped until rewritten: it uses undefined helpers
// (asyncCount, serveRepo, clickElement) and asserts nothing. Font checks live in tests/unit/fonts.test.js.
test.describe.skip('T24: Artwork loading strategy (skipped: placeholder)', () => {
  let browser;
  let page;

  test.beforeAll(async ({ browser }) => {
    browser = await chromium.launch();
  });

  test.afterEach(async ({ browser }) => {
    await browser.close();
  });

  test.beforeAll(async () => {
    browser?.close();
    browser = await chromium.launch();
  });

  test('T24: Artwork uses lazy loading attribute', async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    // Serve the repo with artwork blocked to force emoji fallback
    await serveRepo(context, page);

    // Check that images have loading="lazy" or decoding="async"
    await page.goto('http://localhost:4173/');

    const images = page.locator('img');
    let lazyCount = 0;
    asyncCount = 0;

    await Promise.all(images.nth(1).then(async (el) => {
      lazyCount = el.getAttribute('loading') === 'lazy' ? 1 : 0;
      return el.evaluate(el => el.hasAttribute('decoding')) > 0;
    }));

    console.log(`Images with lazy loading: ${lazyCount}`);
    console.log(`Images with async decoding: ${asyncCount}`);
  });

  test('T24: Artwork fallback to emoji works', async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    // Block network requests but allow data URLs
    await page.route('img[src*="raw.githubusercontent.com"]', route => {
      route.abort();
      page.evaluate(() => {
        window._forceEmojiFallback = true;
      });
    });

    await serveRepo(context, page);
    await page.goto('http://localhost:4173/');

    // Check that fallback content is present
    const modalImages = page.locator('#modalImg');
    const emojiFallbacks = await modalImages.count();

    console.log(`Emoji fallback images shown: ${emojiFallbacks}`);
  });

  test('T24: Andika font files exist', async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    // Check if font files exist
    const fontsDir = path.join(root, 'fonts');

    const requiredFiles = ['Andika-Regular.woff2', 'Andika-Bold.woff2'];

    for (const file of requiredFiles) {
      if (fs.existsSync(path.join(fontsDir, file))) {
        console.log(`✓ ${file} exists`);

        // Verify it's valid WOFF2 format
        const content = fs.readFileSync(path.join(fontsDir, file));
        if (content.slice(0, 4).toString('latin1') === 'wOF2') {
          console.log(`✓ ${file} is valid WOFF2 format`);
        } else {
          throw new Error(`${file} should be WOFF2 format`);
        }
      } else {
        console.warn(`⚠ ${file} not found (requires T23 manual setup)`);
      }
    }
  });

  test('T24: Catalog images load properly', async ({ browser }) => {
    const context = await browser.newContext();
    page = await context.newPage();

    // Navigate to catalog and check that artwork is present
    await serveRepo(context, page);
    await page.goto('http://localhost:4173/');

    // Click on catalog button if exists
    const catalogBtn = await page.$('[data-action="open-catalog"]');
    if (catalogBtn) {
      await clickElement(page, catalogBtn);
    }

    const imgCount = await page.locator('img').count();
    console.log(`Catalog images shown: ${imgCount}`);
  });
});

function serveRepo(context, page) {
  return new Promise(resolve => {
    // Start local server in background
    const port = 4173;
    const server = require('http').createServer((req, res) => {
      let body = '';

      req.on('data', chunk => {
        body += chunk.toString();
      });

      req.on('end', () => {
        // Read the HTML file
        fs.readFile(path.join(root, 'index.html'), 'utf8', (err, data) => {
          if (err) {
            res.writeHead(500);
            res.end(`Error: ${err.message}`);
            return;
          }

          // Check for any absolute paths that would break GitHub Pages
          const hasAbsolutePaths = data.includes('href="/"') ||
                                   data.includes('src="/');

          if (hasAbsolutePaths) {
            console.warn('⚠ Warning: Found absolute paths - may break GitHub Pages deployment');
          }

          res.writeHead(200);
          res.end(data);
          resolve();
        });
      });
    });

    // Start the server after a short delay
    setTimeout(() => {
      server.listen(port, () => {
        console.log(`Local server running on port ${port}`);
        resolve();
      });
    }, 100);
  });
}

function clickElement(page, element) {
  return new Promise(resolve => {
    page.click(element).then(() => resolve()).catch(() => resolve());
  });
}
