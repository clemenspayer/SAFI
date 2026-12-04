// Rauchtest: lädt die App, öffnet den Beispielbetrieb und alle Hauptbereiche und meldet JavaScript-Fehler.
import { chromium } from 'playwright';
const base = process.env.BASE || 'http://127.0.0.1:8080/';
const browser = await chromium.launch({executablePath: process.env.CHROME || undefined});
const errors = [];
for (const vp of [{ width: 1280, height: 900 }, { width: 390, height: 844, isMobile: true, hasTouch: true }]) {
  const ctx = await browser.newContext({ viewport: { width: vp.width, height: vp.height }, isMobile: !!vp.isMobile, hasTouch: !!vp.hasTouch });
  const page = await ctx.newPage();
  page.on('pageerror', e => errors.push(`${vp.width}px: ${e.message}`));
  await page.goto(base + 'index.html');
  await page.waitForTimeout(1500);
  await page.getByText('Beispielbetrieb laden').first().click();
  await page.waitForTimeout(1500);
  const views = ['dash', 'kunden', 'mass', 'fristen', 'zeit', 'rechner', 'stamm', 'einst', 'hilfe'];
  for (const v of views) { await page.evaluate(v => window.__sfk.go(v), v); await page.waitForTimeout(250); }
  const tabs = await page.evaluate(() => { const S = window.__sfk.S; window.__sfk.A.kunde({ id: S.kunden[0].id }); return [...document.querySelectorAll('[data-act="ktab"],[data-t]')].map(b => b.dataset.t).filter(Boolean); });
  for (const t of [...new Set(tabs)].slice(0, 30)) { await page.evaluate(t => { window.__sfk.S.tab.kunde = t; window.__sfk.render(); }, t); await page.waitForTimeout(150); }
  const empty = await page.evaluate(() => document.querySelector('#main').innerText.trim().length < 50);
  if (empty) errors.push(`${vp.width}px: Hauptbereich leer`);
  await ctx.close();
}
await browser.close();
if (errors.length) { console.error('FEHLER:\n' + errors.join('\n')); process.exit(1); }
console.log('Rauchtest bestanden');
