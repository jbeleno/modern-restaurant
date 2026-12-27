import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goTo, openSite } from './openSite';

test.use({ launchOptions: { args: ['--use-angle=metal', '--ignore-gpu-blocklist'] } });
test.skip(process.platform !== 'darwin', 'La escena se prueba con la GPU de un Mac');

const evening = (page: Page) =>
  page
    .locator('#inicio > div')
    .evaluate(stage => Number((stage as HTMLElement).style.getPropertyValue('--evening')));

test('la escena anochece al entrar y obedece al dial', async ({ page }) => {
  await openSite(page);
  await expect.poll(() => evening(page), { timeout: 10_000 }).toBeGreaterThan(0.9);
  await page.getByRole('slider').fill('720');
  await expect.poll(() => evening(page)).toBeLessThan(0.1);
});

test('fuera de pantalla deja de pintar', async ({ page }) => {
  await openSite(page);
  await expect.poll(() => evening(page), { timeout: 10_000 }).toBeGreaterThan(0.9);
  await goTo(page, '#lugar');
  await page.waitForTimeout(500);
  const frames = await page.locator('#inicio > div').evaluate(async stage => {
    let count = 0;
    const observer = new MutationObserver(() => (count += 1));
    observer.observe(stage, { attributeFilter: ['style'] });
    await new Promise(resolve => setTimeout(resolve, 500));
    observer.disconnect();
    return count;
  });
  expect(frames).toBe(0);
});
