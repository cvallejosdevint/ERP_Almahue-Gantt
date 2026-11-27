import { chromium } from 'playwright-core';

const CHROME = 'C:/Users/c/AppData/Local/ms-playwright/chromium-1248/chrome-win64/chrome.exe';
const BASE = 'http://localhost:5174';

const browser = await chromium.launch({ executablePath: CHROME, headless: true, args: ['--no-sandbox'] });
const ctx = await browser.newContext({ viewport: { width: 1536, height: 960 } });
const page = await ctx.newPage();
page.setDefaultTimeout(30000);

// Login
console.log('Navigating to login...');
await page.goto(`${BASE}/login`, { waitUntil: 'networkidle' });
console.log('Filling form...');
await page.locator('input[type="email"]').fill('admin@almahue.local');
await page.locator('input[type="password"]').fill('Admin123!');
await page.getByRole('button', { name: 'Entrar con clave' }).click();
await page.waitForURL(u => !u.pathname.includes('/login'), { timeout: 30000 });
await page.waitForTimeout(2000);
console.log('Post-login URL:', page.url());

// Verificar localStorage
const session = await page.evaluate(() => {
  const s = localStorage.getItem('erp.session');
  return s ? s.substring(0, 100) : 'NULL';
});
console.log('erp.session:', session);

// Intentar navegar a una pagina protegida
console.log('Navegando a /contabilidad/asientos...');
await page.goto(`${BASE}/contabilidad/asientos`, { waitUntil: 'networkidle', timeout: 30000 });
console.log('URL post-nav:', page.url());

// Verificar localStorage de nuevo
const session2 = await page.evaluate(() => {
  const s = localStorage.getItem('erp.session');
  return s ? s.substring(0, 100) : 'NULL';
});
console.log('erp.session post-nav:', session2);

await browser.close();
