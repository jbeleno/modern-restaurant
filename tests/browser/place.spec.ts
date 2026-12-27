import { expect, test } from '@playwright/test';
import { goTo, openSite } from './openSite';

test('las flechas del lugar se apagan en la primera y en la última foto', async ({ page }) => {
  await openSite(page);
  await goTo(page, '#lugar');
  const back = page.getByRole('button', { name: 'Fotos anteriores' });
  const next = page.getByRole('button', { name: 'Fotos siguientes' });
  test.skip(!(await next.isVisible()), 'en el móvil se desliza con el dedo');

  await expect(back).toHaveAttribute('aria-disabled', 'true');
  await expect(next).toHaveAttribute('aria-disabled', 'false');
  await expect(async () => {
    await next.click();
    await expect(next).toHaveAttribute('aria-disabled', 'true', { timeout: 700 });
  }).toPass();
  await expect(back).toHaveAttribute('aria-disabled', 'false');
});
