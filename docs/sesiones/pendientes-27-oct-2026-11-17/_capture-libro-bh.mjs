import { chromium } from 'playwright';
import path from 'path';
import { fileURLToPath } from 'url';

const dir = path.dirname(fileURLToPath(import.meta.url));
const out = path.join(dir, 'despues-libro-bh.png');

const browser = await chromium.launch({ headless: true });
const page = await browser.newPage({ viewport: { width: 1536, height: 960 } });
await page.goto('http://localhost:5174/', { waitUntil: 'networkidle' });
if (await page.locator('input[type="email"], input[name="email"]').count()) {
  await page.fill('input[type="email"], input[name="email"]', 'admin@almahue.local');
  await page.fill('input[type="password"], input[name="password"]', 'Admin123!');
  await page.click('button[type="submit"]');
  await page.waitForURL(/dashboard|inicio|compras|contabilidad/i, { timeout: 15000 }).catch(() => {});
  await page.waitForTimeout(800);
}
await page.goto('http://localhost:5174/compras/registro', { waitUntil: 'networkidle' });
await page.waitForTimeout(1500);
await page.screenshot({ path: out });
await browser.close();
console.log('wrote', out);
