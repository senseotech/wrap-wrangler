import { expect, test } from '@playwright/test';
import { expectClipboardText } from './clipboard.js';

const cuttingNote = 'Theoretical minimums, rounded up to a tenth. No tape or overlap allowance.';

for (const { unit, alternateUnit, alternateSide, alternateDiagonal } of [
  { unit: 'in', alternateUnit: 'cm', alternateSide: '43.2', alternateDiagonal: 61 },
  { unit: 'cm', alternateUnit: 'in', alternateSide: '6.7', alternateDiagonal: 9.5 },
]) {
  test(`shows the same ${unit} recommendation on screen, on the clipboard, and in print`, async ({ page, browserName }) => {
    await page.goto('/');
    await page.getByRole('button', { name: 'Begin' }).click();
    if (unit === 'cm') {
      await page.getByRole('button', { name: 'in', exact: true }).click();
      await page.getByRole('button', { name: /Centimeters/ }).click();
    }

    await page.getByRole('textbox', { name: 'width' }).fill('10');
    await page.getByRole('textbox', { name: 'depth' }).fill('10');
    await page.getByRole('textbox', { name: 'height' }).fill('2');
    await page.getByRole('button', { name: 'Toggle Expert Mode' }).click();

    const result = page.getByText('Required Square Side', { exact: true }).locator('../..');
    const row = (card, label) => card.getByText(label, { exact: true }).locator('..');
    await expect(row(result, 'Required Square Side')).toHaveText(`Required Square Side17.0${unit}`);
    await expect(row(result, 'Paper Diagonal')).toHaveText(`Paper Diagonal24${unit}`);
    await expect(page.getByText(cuttingNote, { exact: true })).toBeVisible();

    const fieldRecord = page.getByText('Field Record', { exact: true }).locator('..');
    await expect(row(fieldRecord, 'Square Side')).toHaveText(`Square Side17.0${unit}`);
    await expect(row(fieldRecord, 'Paper Diagonal')).toHaveText(`Paper Diagonal24${unit}`);
    await expect(fieldRecord.getByText('(w + d + 2h) ÷ √2', { exact: true })).toBeVisible();

    await expect(page.getByText('Derivation · raw values')).toBeVisible();
    await expect(page.getByText(`≈ 16.9706 ${unit}`)).toBeVisible();
    await expect(page.getByText('paper_diagonal', { exact: true }).locator('..')).toContainText(`24 ${unit}`);
    const alternate = page.getByText(`Cutting recommendation · ${alternateUnit}`, { exact: true }).locator('..');
    await expect(row(alternate, 'Required Side')).toHaveText(`Required Side${alternateSide} ${alternateUnit}`);
    await expect(row(alternate, 'Paper Diagonal')).toHaveText(`Paper Diagonal${alternateDiagonal} ${alternateUnit}`);

    await page.getByRole('button', { name: 'Copy results' }).click();
    await expect(page.getByText('Copied to clipboard', { exact: true })).toBeVisible();
    await expectClipboardText(page, browserName, `Required Square Side: 17.0 ${unit}\nPaper Diagonal: 24 ${unit}\n${cuttingNote}`);

    // Keep the popup available for inspection without opening the OS print dialog.
    await page.evaluate(() => {
      const open = window.open.bind(window);
      window.open = (...args) => {
        const popup = open(...args);
        popup.print = () => { popup.document.documentElement.dataset.printRequested = 'true'; };
        return popup;
      };
    });
    const [printPreview] = await Promise.all([
      page.waitForEvent('popup'),
      page.getByRole('button', { name: 'Print', exact: true }).click(),
    ]);
    await expect(printPreview).toHaveTitle('Field Record · Wrap Wrangler');
    await expect(printPreview.locator('.value')).toHaveText(['17.0', '24']);
    await expect(printPreview.locator('.unit')).toHaveText([unit, unit]);
    await expect(printPreview.locator('.formula')).toHaveText('(w + d + 2h) ÷ √2');
    await expect(printPreview.locator('.cutting-note')).toHaveText(cuttingNote);
    const liveDiagram = page.locator('svg[viewBox="0 0 120 120"]').first();
    await expect(printPreview.locator('svg polygon')).toHaveAttribute('points', await liveDiagram.locator('polygon').getAttribute('points'));
    await expect(printPreview.locator('svg rect')).toHaveAttribute('width', await liveDiagram.locator('rect').getAttribute('width'));
    await expect(printPreview.locator('svg rect')).toHaveAttribute('height', await liveDiagram.locator('rect').getAttribute('height'));
    await expect(printPreview.locator('html')).toHaveAttribute('data-print-requested', 'true');
  });

  test(`keeps the chosen base for rectangular and tall boxes in ${unit}`, async ({ page }) => {
    await page.addInitScript(unit => localStorage.setItem('preferredUnit', unit), unit === 'in' ? 'inches' : 'cm');
    await page.goto('/');
    await page.getByRole('button', { name: 'Begin' }).click();
    const result = page.getByText('Required Square Side', { exact: true }).locator('..');
    const diagonalRow = result.locator('..').getByText('Paper Diagonal', { exact: true }).locator('..');
    const box = page.locator('svg[viewBox="0 0 120 120"] rect').first();

    for (const [width, depth, height, side, diagonal] of [
      [20, 15, 5, 31.9, 45],
      [15, 20, 5, 31.9, 45],
      [5, 7, 12, 25.5, 36],
    ]) {
      await page.getByRole('textbox', { name: 'width' }).fill(String(width));
      await page.getByRole('textbox', { name: 'depth' }).fill(String(depth));
      await page.getByRole('textbox', { name: 'height' }).fill(String(height));

      await expect(result).toHaveText(`Required Square Side${side}${unit}`);
      await expect(diagonalRow).toHaveText(`Paper Diagonal${diagonal}${unit}`);
      expect(Number(await box.getAttribute('width')) / 108).toBeCloseTo(width / diagonal);
      expect(Number(await box.getAttribute('height')) / 108).toBeCloseTo(depth / diagonal);
    }
  });
}
