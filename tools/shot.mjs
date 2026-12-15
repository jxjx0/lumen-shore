// Screenshot loop for Claude Code: `npm run shot`
// Requires `npm run dev` running on :5173 and `npx playwright install chromium` once.
import { chromium } from 'playwright';
import { mkdirSync } from 'node:fs';

const BASE = process.env.SHOT_URL || 'http://localhost:5173/';
const T = process.env.SHOT_T || '12.5';

const views = [
  { name: '01-hero',   pos: [0, 3.2, 14],  target: [0, 0.5, -20] },
  { name: '02-low',    pos: [2, 0.6, 4],   target: [-2, 0.2, -10] },
  { name: '03-wide',   pos: [-25, 12, 25], target: [0, 0, -10] },
  { name: '04-top',    pos: [0, 45, 0.1],  target: [0, 0, 0] },
];

mkdirSync('shots', { recursive: true });
const browser = await chromium.launch({ args: ['--use-gl=angle', '--enable-gpu'] });
const page = await browser.newPage({ viewport: { width: 1280, height: 720 } });

const errors = [];
page.on('console', (m) => m.type() === 'error' && errors.push(m.text()));
page.on('pageerror', (e) => errors.push(String(e)));

await page.goto(`${BASE}?capture&t=${T}`);
await page.waitForFunction(() => typeof window.__setCamera === 'function', null, { timeout: 15000 });

for (const v of views) {
  await page.evaluate((v) => window.__setCamera(v.pos, v.target), v);
  await page.waitForTimeout(400);
  await page.screenshot({ path: `shots/${v.name}.png` });
}

// Interaction test: ripples + splash seen from the hero view
await page.evaluate(() => {
  window.__setCamera([0, 3.2, 14], [0, 0.5, -20]);
  window.__ripple(-3, -4);
  window.__ripple(0, -6);
  window.__ripple(3, -4);
  if (window.__splash) window.__splash(0, -3);
});
await page.waitForTimeout(700);
await page.screenshot({ path: 'shots/05-interaction.png' });

const info = await page.evaluate(() => window.__renderInfo?.() ?? null);
console.log('render info:', JSON.stringify(info));
console.log(errors.length ? `CONSOLE ERRORS:\n${errors.join('\n')}` : 'no console errors');
await browser.close();
