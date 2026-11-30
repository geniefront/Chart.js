import { expect, test } from '../../.workshop/host/node_modules/@playwright/test/index.mjs';

test('reviews breaches and highlights a point from the keyboard', async ({ page }) => {
    await page.goto('/');
    await expect(page.getByRole('img', { name: 'Response time in milliseconds' })).toBeVisible();
    await expect(page.locator('#breach-status')).toHaveText('Showing 4 of 4 breaches.');
    await page.getByLabel('Direction').selectOption('Above');
    await expect(page.locator('#breach-status')).toHaveText('Showing 3 of 4 breaches.');
    const button = page.getByRole('button', { name: 'Highlight 09:15' });
    await button.focus();
    await page.keyboard.press('Enter');
    await expect(page.locator('#sample-status')).toHaveText('Selected 09:15, 185 ms.');
    expect(await page.locator('canvas').evaluate(
        (canvas) => window.Chart.getChart(canvas).getActiveElements()[0].index,
    )).toBe(3);
});

test('keeps the previous table when target input is invalid', async ({ page }) => {
    await page.goto('/');
    await page.getByLabel('Upper target (ms)').fill('60');
    await page.getByRole('button', { name: 'Apply targets' }).click();
    await expect(page.locator('#range-status')).toHaveText(
        'Enter a lower target that is below the upper target.',
    );
    await expect(page.locator('#breach-status')).toHaveText('Showing 4 of 4 breaches.');
    await page.getByLabel('Upper target (ms)').fill('200');
    await page.getByRole('button', { name: 'Apply targets' }).click();
    await expect(page.locator('#breach-status')).toHaveText('Showing 2 of 2 breaches.');
});