import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { openSite, reserveInCover } from './openSite';

const SIZES = [
  [390, 844],
  [390, 664],
  [360, 640],
  [320, 568],
  [768, 1024],
  [844, 390],
  [1440, 900],
] as const;

/** Qué parte del letrero queda detrás de lo opaco de la mesa. */
const coveredBySign = (page: Page) =>
  page.evaluate(() => {
    const table = document.querySelector<HTMLImageElement>('#inicio picture img[src*="mesa"]')!;
    const box = table.getBoundingClientRect();
    const canvas = document.createElement('canvas');
    canvas.width = Math.round(box.width);
    canvas.height = Math.round(box.height);
    const context = canvas.getContext('2d')!;
    context.drawImage(table, 0, 0, canvas.width, canvas.height);
    const { data } = context.getImageData(0, 0, canvas.width, canvas.height);
    let covered = 0;
    let total = 0;
    for (const word of document.querySelectorAll('#inicio h1 span')) {
      const sign = word.getBoundingClientRect();
      for (let y = sign.top; y < sign.bottom; y += 2) {
        for (let x = sign.left; x < sign.right; x += 2) {
          total += 1;
          const [i, j] = [Math.round(x - box.left), Math.round(y - box.top)];
          if (i < 0 || j < 0 || i >= canvas.width || j >= canvas.height) continue;
          if (data[(j * canvas.width + i) * 4 + 3]! > 128) covered += 1;
        }
      }
    }
    return covered / total;
  });

for (const [width, height] of SIZES) {
  test(`en ${width}×${height} el letrero y el botón se ven sin bajar`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    await expect(page.getByRole('heading', { level: 1 })).toBeInViewport({ ratio: 1 });
    await expect(reserveInCover(page)).toBeInViewport({ ratio: 1 });
    await expect
      .poll(() =>
        page.evaluate(() =>
          [...document.images].every(image => image.loading === 'lazy' || image.complete)
        )
      )
      .toBe(true);
    expect(await coveredBySign(page)).toBeLessThan(0.1);
  });
}

test('la hora que se deja en el patio llega a la reserva y al final de la página', async ({
  page,
}) => {
  await openSite(page);
  await page.getByRole('slider').fill('1185');
  await expect(page.getByText(/^El patio a las 7:45/)).toBeVisible();
  await reserveInCover(page).click();
  await expect(page.getByRole('dialog').getByRole('radio', { name: /^7:30/ })).toBeChecked();
  await page.keyboard.press('Escape');
  await expect(page.locator('#reservar').getByRole('radio', { name: /^7:30/ })).toBeChecked();
});

test('con movimiento reducido no hay nada animándose', async ({ page }) => {
  await page.emulateMedia({ reducedMotion: 'reduce' });
  await openSite(page);
  await page.mouse.wheel(0, 1200);
  await page.waitForTimeout(600);
  const running = await page.evaluate(() =>
    document.getAnimations().map(animation => (animation as CSSAnimation).animationName)
  );
  expect(running).toEqual([]);
});
