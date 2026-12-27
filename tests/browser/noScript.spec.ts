import { expect, test } from '@playwright/test';

test.use({ javaScriptEnabled: false });

test('sin JavaScript se lee la carta con sus precios y no hay botones que no hacen nada', async ({
  page,
}) => {
  await page.goto('/');
  await expect(page.getByRole('heading', { name: 'Sancocho de Gallina' })).toBeVisible();
  await expect(page.getByText('$ 18.000')).toBeVisible();
  await expect(page.getByRole('button', { name: /^Añadir/ })).toHaveCount(0);
  await expect(page.getByRole('navigation', { name: 'Principal' })).toBeVisible();
  await expect(page.getByRole('slider')).toBeHidden();
  await expect(page.getByRole('heading', { name: 'Horario' })).toBeVisible();
});

test('sin JavaScript el botón de reservar baja hasta el motivo', async ({ page }) => {
  await page.goto('/');
  await page.locator('#inicio').getByRole('link', { name: 'Reservar mesa' }).click();
  await expect(page.getByText('Para elegir día y hora hace falta JavaScript.')).toBeInViewport();
});

test('sin JavaScript la portada llega entera', async ({ page }) => {
  await page.goto('/');
  const cover = page.locator('#inicio');
  await expect(cover.getByRole('heading', { name: 'Falta usted' })).toBeInViewport({ ratio: 1 });
  await expect(cover.getByRole('link', { name: 'Reservar mesa' })).toBeInViewport({ ratio: 1 });
});

test('la 404 ofrece volver', async ({ page }) => {
  await page.goto('/404.html');
  await page.getByRole('link', { name: 'Volver a Burdo' }).click();
  await expect(page).toHaveURL(/\/$/);
});
