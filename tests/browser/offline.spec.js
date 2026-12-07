import { expect, test } from '@playwright/test';
import { expectClipboardText } from './clipboard.js';

test('reopens offline and calculates a new Field Record with local fonts', async ({ browserName, context, page }) => {
  await page.goto('/');
  await expect.poll(() => page.evaluate(
    () => navigator.serviceWorker?.controller?.state
  )).toBe('activated');
  await page.close();
  await context.setOffline(true);

  const offlinePage = await context.newPage();
  await offlinePage.goto('/Settings');
  await expect(offlinePage.getByRole('heading', { name: 'Settings' })).toBeVisible();
  await offlinePage.goto('/');
  await offlinePage.getByRole('button', { name: 'Begin' }).click();

  const appFontsLoaded = await offlinePage.evaluate(async () => {
    const faces = await Promise.all([
      document.fonts.load('16px "DM Serif Display"'),
      document.fonts.load('300 16px "Crimson Pro"'),
      document.fonts.load('16px "Space Mono"'),
    ]);
    return faces.every(family => family.some(face => face.status === 'loaded'));
  });
  expect(appFontsLoaded).toBe(true);

  await offlinePage.getByRole('button', { name: 'in', exact: true }).click();
  await offlinePage.getByRole('button', { name: /Centimeters/ }).click();
  await offlinePage.reload();
  await expect(offlinePage.getByRole('button', { name: 'cm', exact: true })).toBeVisible();
  await offlinePage.getByRole('textbox', { name: 'width' }).fill('10');
  await offlinePage.getByRole('textbox', { name: 'depth' }).fill('10');
  await offlinePage.getByRole('textbox', { name: 'height' }).fill('2');
  await offlinePage.getByRole('button', { name: 'Toggle Expert Mode' }).click();
  await expect(offlinePage.getByText('Required Square Side', { exact: true }).locator('..'))
    .toHaveText('Required Square Side17.0cm');
  await expect(offlinePage.getByText('Derivation · raw values')).toBeVisible();
  await expect(offlinePage.getByText('≈ 16.9706 cm')).toBeVisible();
  await expect(offlinePage.locator('svg[viewBox="0 0 120 120"] polygon').first()).toBeVisible();
  await offlinePage.getByRole('button', { name: 'Copy results' }).click();
  await expectClipboardText(offlinePage, browserName, 'Required Square Side: 17.0 cm\nPaper Diagonal: 24 cm\nTheoretical minimums, rounded up to a tenth. No tape or overlap allowance.');

  await offlinePage.evaluate(() => {
    const open = window.open.bind(window);
    window.open = (...args) => {
      const popup = open(...args);
      popup.print = () => { popup.document.documentElement.dataset.printRequested = 'true'; };
      return popup;
    };
  });
  const [printPreview] = await Promise.all([
    offlinePage.waitForEvent('popup'),
    offlinePage.getByRole('button', { name: 'Print', exact: true }).click(),
  ]);
  await expect(printPreview).toHaveTitle('Field Record · Wrap Wrangler');
  await expect(printPreview.locator('.value')).toHaveText(['17.0', '24']);
  await expect(printPreview.locator('html')).toHaveAttribute('data-print-requested', 'true');
  const printFontsLoaded = await printPreview.evaluate(async () => {
    const faces = await Promise.all([
      document.fonts.load('16px "Space Mono"'),
      document.fonts.load('700 16px "Space Mono"'),
      document.fonts.load('italic 300 16px "Crimson Pro"'),
    ]);
    return faces.every(family => family.some(face => face.status === 'loaded'));
  });
  expect(printFontsLoaded).toBe(true);
});
