// Regenerates the README screenshots. Start the dev server first (npm run dev).
// usage: node scripts/screenshots.mjs [url]
import puppeteer from 'puppeteer';
import path from 'path';
import { mkdirSync } from 'fs';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.resolve(__dirname, '..', 'screenshots');
mkdirSync(screenshotsDir, { recursive: true });
const url = process.argv[2] || 'http://localhost:5173/';
const wait = (ms) => new Promise((r) => setTimeout(r, ms));

/** Scroll so the story's reading line sits `frac` of the way through a chapter. */
async function toChapter(page, id, frac = 0.75) {
  await page.evaluate(
    (id, frac) => {
      const el = document.getElementById(id);
      const line = innerHeight * (innerWidth < 1024 ? 0.78 : 0.5);
      const r = el.getBoundingClientRect();
      scrollTo(0, scrollY + r.top + r.height * frac - line);
    },
    id,
    frac,
  );
  await wait(800);
}

async function takeScreenshots() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });
  const page = await browser.newPage();
  const shot = (name) => page.screenshot({ path: path.join(screenshotsDir, name) });

  console.log(`Navigating to ${url}...`);
  await page.goto(url, { waitUntil: 'networkidle0', timeout: 30000 });
  await page.evaluate(() => document.fonts.ready);
  await wait(2000);

  await shot('01_cover.png');
  await toChapter(page, 'ch-takeoff');
  await shot('02_takeoff.png');
  await toChapter(page, 'ch-ops');
  await shot('03_threats.png');
  await toChapter(page, 'ch-links');
  await shot('04_links.png');

  const unit = await page.$('svg [aria-label^="Espectro"]');
  await unit.click();
  await wait(600);
  await shot('05_card.png');
  await page.keyboard.press('Escape');

  await page.evaluate(() => document.getElementById('debrief').scrollIntoView({ behavior: 'instant' }));
  await wait(800);
  await shot('06_debrief.png');

  await page.setViewport({ width: 390, height: 844 });
  await wait(500);
  await toChapter(page, 'ch-links');
  await shot('07_mobile.png');

  await browser.close();
  console.log('All screenshots saved to:', screenshotsDir);
}

takeScreenshots().catch((e) => {
  console.error(e);
  process.exit(1);
});
