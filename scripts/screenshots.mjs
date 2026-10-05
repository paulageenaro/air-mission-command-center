import puppeteer from 'puppeteer';
import path from 'path';
import { fileURLToPath } from 'url';

const __dirname = path.dirname(fileURLToPath(import.meta.url));
const screenshotsDir = path.resolve(__dirname, '..', 'screenshots');

async function takeScreenshots() {
  const browser = await puppeteer.launch({
    headless: true,
    args: ['--no-sandbox', '--disable-setuid-sandbox'],
    defaultViewport: { width: 1440, height: 900 },
  });

  const page = await browser.newPage();

  console.log('Navigating to http://localhost:5173/...');
  await page.goto('http://localhost:5173/', { waitUntil: 'networkidle0', timeout: 30000 });
  await page.waitForSelector('#hero', { timeout: 10000 });
  await new Promise(r => setTimeout(r, 2000));

  // 1. Hero
  console.log('Capturing: Hero section');
  await page.screenshot({ path: path.join(screenshotsDir, '01_hero.png'), fullPage: false });

  // 2. Summary
  console.log('Capturing: Summary section');
  await page.evaluate(() => document.getElementById('summary')?.scrollIntoView({ behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(screenshotsDir, '02_summary.png'), fullPage: false });

  // 3. Assets
  console.log('Capturing: Assets section');
  await page.evaluate(() => document.getElementById('assets')?.scrollIntoView({ behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(screenshotsDir, '03_assets.png'), fullPage: false });

  // 4. Threats
  console.log('Capturing: Threats section');
  await page.evaluate(() => document.getElementById('threats')?.scrollIntoView({ behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(screenshotsDir, '04_threats.png'), fullPage: false });

  // 5. Relations
  console.log('Capturing: Relations section');
  await page.evaluate(() => document.getElementById('relations')?.scrollIntoView({ behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 2000));
  await page.screenshot({ path: path.join(screenshotsDir, '05_relations.png'), fullPage: false });

  // 6. Closing
  console.log('Capturing: Closing section');
  await page.evaluate(() => document.getElementById('closing')?.scrollIntoView({ behavior: 'instant' }));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(screenshotsDir, '06_closing.png'), fullPage: false });

  // 7. Mobile view
  console.log('Capturing: Mobile view');
  await page.setViewport({ width: 390, height: 844 });
  await page.evaluate(() => window.scrollTo(0, 0));
  await new Promise(r => setTimeout(r, 1500));
  await page.screenshot({ path: path.join(screenshotsDir, '07_mobile.png'), fullPage: false });

  await browser.close();
  console.log('All screenshots saved to:', screenshotsDir);
}

takeScreenshots().catch(console.error);
