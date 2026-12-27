import { expect, test } from '@playwright/test';
import type { Page } from '@playwright/test';
import { goTo, openSite } from './openSite';

const scrollY = (page: Page) => page.evaluate(() => Math.round(window.scrollY));

/** Hasta que la página deja de moverse. */
async function settled(page: Page) {
  let last = -1;
  await expect
    .poll(
      async () => {
        const now = await scrollY(page);
        const isStill = now === last;
        last = now;
        return isStill;
      },
      { intervals: [150] }
    )
    .toBe(true);
}

test('al añadir el primer plato aparece la cuenta, aunque se vea otro botón de reservar', async ({
  page,
}) => {
  await openSite(page);
  await page.locator('#carta').evaluate(element => {
    window.scrollTo({ top: element.getBoundingClientRect().top + window.scrollY - 60 });
  });
  await settled(page);
  await expect(page.locator('[data-cta]').last()).toBeInViewport();
  await page.getByRole('button', { name: 'Añadir a la cuenta: Sancocho de Gallina' }).click();
  await expect(
    page.getByRole('button', { name: /^La cuenta/ }).filter({ visible: true })
  ).toBeInViewport({ ratio: 1 });
});

/** El «+» del primer plato a `gap` px del borde de abajo, y dos toques en el mismo sitio. */
async function tapFirstDishTwice(page: Page, gap: number) {
  const add = page.getByRole('button', { name: 'Añadir a la cuenta: Sancocho de Gallina' });
  const spot = await add.evaluate((button, below) => {
    const box = button.getBoundingClientRect();
    const top = Math.round(window.scrollY + box.bottom - innerHeight + below);
    window.scrollTo({ top, behavior: 'instant' });
    return { x: box.left + box.width / 2, y: innerHeight - below - box.height / 2 };
  }, gap);
  await settled(page);
  for (let tap = 0; tap < 2; tap++) {
    await page.waitForTimeout(400);
    await page.mouse.click(spot.x, spot.y);
  }
}

for (const gap of [60, 100, 160]) {
  test(`dos toques seguidos en el primer plato, a ${gap} px del borde, son dos`, async ({
    page,
  }) => {
    await openSite(page);
    await tapFirstDishTwice(page, gap);
    await expect(page.getByRole('button', { name: /^La cuenta \(2\)/ }).first()).toBeAttached();
    await expect(page.locator('[data-added="true"]')).toHaveCount(1);
    await expect(page.getByRole('dialog')).toBeHidden();
  });
}

test('lo que tapa la barra de abajo no se añade a ciegas', async ({ page }) => {
  test.skip(page.viewportSize()!.width > 832, 'en escritorio no hay barra de abajo');
  await openSite(page);
  await page.getByRole('button', { name: 'Añadir a la cuenta: Pescado Frito' }).evaluate(button => {
    const { bottom } = button.getBoundingClientRect();
    window.scrollTo({ top: window.scrollY + bottom - innerHeight, behavior: 'instant' });
  });
  await settled(page);
  await page.waitForTimeout(400);
  const { width, height } = page.viewportSize()!;
  await page.mouse.click(width - 44, height - 5);
  await expect(page.locator('[data-added="true"]')).toHaveCount(0);
});

test('los enlaces a la carta y a sus secciones dejan el título a la vista', async ({ page }) => {
  await openSite(page);
  await goTo(page, '#lugar');
  await page.mouse.wheel(0, -200);
  await page.getByRole('navigation', { name: 'Principal' }).getByText('Carta').click();
  await settled(page);
  for (const [link, title] of [
    [null, 'La carta'],
    ['Huilenses', 'Especialidades huilenses'],
    ['Bebidas y postres', 'Bebidas y postres'],
    ['Principales', 'Platos principales'],
  ] as const) {
    if (link) {
      await page.getByRole('navigation', { name: 'Secciones de la carta' }).getByText(link).click();
      await settled(page);
    }
    const heading = page.getByRole('heading', { name: title, exact: true });
    const isCovered = await heading.evaluate(element => {
      const { left, top } = element.getBoundingClientRect();
      const lineHeight = parseFloat(getComputedStyle(element).lineHeight);
      const paddingTop = parseFloat(getComputedStyle(element).paddingTop);
      const seen = document.elementsFromPoint(left + 24, top + paddingTop + lineHeight / 4);
      return seen.some(other => other.closest('header, nav')) || !seen.includes(element);
    });
    expect(isCovered, title).toBe(false);
  }
});

test('añadir un plato no mueve la página ni el texto', async ({ page }) => {
  await openSite(page);
  await goTo(page, '#especialidades');
  const add = page.getByRole('button', { name: 'Añadir a la cuenta: Arepa de Choclo' });
  await add.scrollIntoViewIfNeeded();
  await settled(page);
  const before = await scrollY(page);
  const text = page.getByText('De maíz tierno, con queso fresco');
  const box = await text.boundingBox();
  await add.click();
  await expect(page.getByRole('group', { name: 'Arepa de Choclo' })).toBeVisible();
  await page.waitForTimeout(500);
  expect(await scrollY(page)).toBe(before);
  expect(await text.boundingBox()).toEqual(box);
});

test('«Qué lleva» se abre debajo del dedo', async ({ page }) => {
  await openSite(page);
  await goTo(page, '#platos-principales');
  const summary = page.locator('summary').first();
  const box = await summary.boundingBox();
  await summary.click();
  await expect(page.getByText('Gallina criolla, yuca fresca, plátano verde')).toBeVisible();
  expect(await summary.boundingBox()).toEqual(box);
});
