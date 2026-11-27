// Snippet: logout antes de login
async function ensureLogin(page, email) {
  await page.goto('http://localhost:5174/');
  await page.waitForTimeout(1500);
  const cerrar = page.getByRole('button', { name: 'Cerrar sesión' });
  if (await cerrar.count()) await cerrar.click();
  await page.waitForURL('**/login', { timeout: 15000 }).catch(() => page.goto('http://localhost:5174/login'));
  await page.locator('input[name="email"]').waitFor({ state: 'visible', timeout: 15000 });
  await page.locator('input[name="email"]').fill(email);
  await page.locator('input[type="password"]').fill('demo123');
  await page.getByRole('button', { name: 'Entrar con clave' }).click();
  await page.waitForURL((u) => !u.pathname.includes('/login'), { timeout: 30000 });
}