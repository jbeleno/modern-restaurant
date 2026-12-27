import AxeBuilder from '@axe-core/playwright';
import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goTo, openSite, overflow, reserveInCover } from './openSite';

const RULES = ['wcag2a', 'wcag2aa', 'wcag21a', 'wcag21aa', 'wcag22aa', 'best-practice'];

async function violations(page: Page) {
  const { violations: found } = await new AxeBuilder({ page }).withTags(RULES).analyze();
  return found.map(({ id, nodes }) => ({ id, where: nodes.map(node => node.target.join(' ')) }));
}

test('la página no tiene faltas de accesibilidad en ningún tramo', async ({ page }) => {
  await openSite(page);
  for (const section of [
    '#inicio',
    '#carta',
    '#especialidades',
    '#lugar',
    '#reservar',
    '#horario',
  ]) {
    await goTo(page, section);
    await page.waitForTimeout(500);
    expect(await violations(page), section).toEqual([]);
  }
});

test('la 404 tampoco', async ({ page }) => {
  await page.goto('/404.html');
  await expect(page.getByRole('heading', { level: 1 })).toContainText('Aquí no hay nada');
  expect(await violations(page)).toEqual([]);
});

test('ni las hojas de reservar y de la cuenta', async ({ page }) => {
  await openSite(page);
  await reserveInCover(page).click();
  const sheet = page.getByRole('dialog');
  await sheet.getByRole('button', { name: 'Guardar mesa' }).click();
  await expect(sheet.getByText('Elija una hora.')).toBeVisible();
  await page.waitForTimeout(500);
  expect(await violations(page)).toEqual([]);
  await sheet.getByRole('button', { name: 'Cerrar' }).click();

  await page.getByRole('button', { name: 'Añadir a la cuenta: Lechón Asado' }).click();
  await goTo(page, '#especialidades');
  const order = page.getByRole('button', { name: /^La cuenta/ });
  await expect(order).toBeInViewport({ ratio: 1 });
  await order.click();
  await page.waitForTimeout(500);
  expect(await violations(page)).toEqual([]);
});

test('con el texto al 200 % nada se sale de lado', async ({ page }) => {
  await openSite(page);
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  expect(await overflow(page)).toBe(0);
  await expect(reserveInCover(page)).toBeInViewport({ ratio: 1 });
  await page.goto('/404.html');
  await page.addStyleTag({ content: 'html { font-size: 200% }' });
  expect(await overflow(page)).toBe(0);
});

test('con el teclado se llega a la carta de un salto', async ({ page }) => {
  await openSite(page);
  await page.keyboard.press('Tab');
  await expect(page.getByRole('link', { name: 'Ir a la carta' })).toBeInViewport();
  await page.keyboard.press('Enter');
  await expect(page.getByRole('heading', { name: 'La carta' })).toBeInViewport();
});
