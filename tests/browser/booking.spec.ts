import { expect, test } from '@playwright/test';
import { goTo, openSite, overflow, reserveInCover } from './openSite';

test('de la portada a la mesa guardada, y sigue ahí al volver', async ({ page }) => {
  await openSite(page);
  await reserveInCover(page).click();
  const sheet = page.getByRole('dialog');
  await sheet.locator('label', { hasText: /^4$/ }).click();
  await sheet.locator('label', { hasText: '8:00' }).click();
  await expect(sheet.getByText('Mesa para 4, hoy a las 8:00')).toBeVisible();
  await sheet.getByLabel('¿A nombre de quién?').fill('Ana Ruiz');
  await sheet.getByRole('button', { name: 'Guardar mesa' }).click();

  await expect(sheet.getByText('4 personas, a nombre de Ana Ruiz')).toBeVisible();
  const download = page.waitForEvent('download');
  await sheet.getByRole('button', { name: 'Añadir al calendario' }).click();
  expect((await download).suggestedFilename()).toMatch(/\.ics$/);

  await page.reload();
  await expect(reserveInCover(page)).toHaveText('Su mesa');
  await goTo(page, '#reservar');
  await expect(page.getByRole('heading', { name: 'Mesa guardada' })).toBeVisible();
});

test('desde cualquier tramo hay un botón de reservar a la vista', async ({ page }) => {
  await openSite(page);
  const height = await page.evaluate(() => document.documentElement.scrollHeight);
  const screen = page.viewportSize()!.height;
  const buttons = page.locator('a[href="#reservar"], #reservar button[type="submit"]');
  const form = page.locator('#reservar form');
  for (let y = 0; y < height - screen; y += screen / 2) {
    await page.evaluate(top => {
      window.scrollTo({ top, behavior: 'instant' });
    }, y);
    await expect
      .poll(
        async () => {
          const boxes = await Promise.all(
            (await buttons.all()).map(button => button.boundingBox())
          );
          const isSeen = boxes.some(box => box && box.y >= 0 && box.y + box.height <= screen);
          const paper = await form.boundingBox();
          return isSeen || (paper !== null && paper.y < screen && paper.y + paper.height > 0);
        },
        { message: `a ${Math.round(y)} px` }
      )
      .toBe(true);
    if (y > (await page.locator('#reservar').evaluate(node => (node as HTMLElement).offsetTop)))
      break;
  }
});

test('con una hoja abierta la página de detrás no se mueve ni se desborda', async ({ page }) => {
  await openSite(page);
  await reserveInCover(page).click();
  await page.mouse.wheel(0, 900);
  await page.waitForTimeout(300);
  await page.keyboard.press('Escape');
  expect(await page.evaluate(() => window.scrollY)).toBe(0);
  expect(await overflow(page)).toBe(0);
});

for (const [width, height] of [
  [390, 844],
  [390, 664],
  [360, 640],
] as const) {
  test(`en ${width}×${height} lo que falta se ve entero, con su error`, async ({ page }) => {
    await page.setViewportSize({ width, height });
    await openSite(page);
    await reserveInCover(page).click();
    const sheet = page.getByRole('dialog');
    const save = sheet.getByRole('button', { name: 'Guardar mesa' });
    const summary = sheet.getByText('Mesa para 2, hoy');

    await save.click();
    await expect(sheet.getByText('Elija una hora.')).toBeInViewport({ ratio: 1 });
    await sheet.locator('label', { hasText: '7:30' }).click();
    await save.click();

    const error = sheet.getByText('Escriba un nombre de al menos 2 letras.');
    await expect(sheet.getByLabel('¿A nombre de quién?')).toBeFocused();
    await expect
      .poll(async () => {
        const [missing, footer] = await Promise.all([error.boundingBox(), summary.boundingBox()]);
        return missing!.y + missing!.height <= footer!.y;
      })
      .toBe(true);
  });
}

test('al final de la página, lo que falta también se ve con su error', async ({ page }) => {
  await page.setViewportSize({ width: 390, height: 664 });
  await openSite(page);
  const desk = page.locator('#reservar');
  // Con la primera hora cortada por arriba, el navegador cree que ya se ve.
  await desk.getByRole('radio', { name: /^2:00/ }).evaluate(radio => {
    const top = radio.getBoundingClientRect().top + window.scrollY + 20;
    window.scrollTo({ top, behavior: 'instant' });
  });
  await desk.getByRole('button', { name: 'Guardar mesa' }).dispatchEvent('click');
  await expect(desk.getByText('Elija una hora.')).toBeInViewport({ ratio: 1 });
  const header = await page.getByRole('banner').boundingBox();
  const error = await desk.getByText('Elija una hora.').boundingBox();
  expect(error!.y).toBeGreaterThan(header!.y + header!.height);
});

test('al guardar, cambiar y cancelar al final, el papel se ve entero', async ({ page }) => {
  test.skip(page.viewportSize()!.width < 832, 'en el móvil el papel es más alto que la pantalla');
  await openSite(page);
  const desk = page.locator('#reservar');
  const isFramed = () =>
    desk.getByRole('heading', { level: 2 }).evaluate(title => {
      const { top, bottom } = title.parentElement!.getBoundingClientRect();
      return top >= 64 && bottom <= innerHeight;
    });
  await desk.locator('label', { hasText: '8:00' }).click();
  await desk.getByLabel('¿A nombre de quién?').fill('Ana Ruiz');
  await desk.getByRole('button', { name: 'Guardar mesa' }).click();
  await expect.poll(isFramed).toBe(true);
  await desk.getByRole('button', { name: 'Cambiar' }).click();
  await expect.poll(isFramed).toBe(true);
  await desk.getByRole('button', { name: 'Dejarla igual' }).click();
  await desk.getByRole('button', { name: 'Cancelar' }).click();
  await expect(desk.getByRole('button', { name: 'Deshacer' })).toBeInViewport({ ratio: 1 });
});

test('con ratón se llega hasta el último día', async ({ page }) => {
  await openSite(page);
  await goTo(page, '#reservar');
  const desk = page.locator('#reservar');
  const next = desk.getByRole('button', { name: 'Días siguientes' });
  test.skip(!(await next.isVisible()), 'en el móvil se deslizan con el dedo');

  const last = desk.getByRole('radio', { name: /15 de ene/ });
  await expect(last).not.toBeInViewport();
  await expect(async () => {
    await next.click();
    await expect(next).toHaveAttribute('aria-disabled', 'true', { timeout: 700 });
  }).toPass();
  await expect(last).toBeInViewport({ ratio: 1 });
  await desk.locator('label', { hasText: '15 de ene' }).click();
  await expect(last).toBeChecked();
});
