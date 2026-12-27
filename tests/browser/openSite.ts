import { expect } from '@playwright/test';
import type { Page } from '@playwright/test';

/** Sábado 26 de diciembre de 2026, 13:00 en Neiva. */
const SATURDAY_1PM = new Date('2026-12-26T18:00:00Z');

export async function openSite(page: Page, path = '/') {
  await page.clock.setFixedTime(SATURDAY_1PM);
  await page.goto(path);
  await expect(page.getByRole('slider')).toBeEnabled();
  await expect(
    page.locator('#reservar').getByRole('radio', { name: '4', exact: true })
  ).toBeAttached();
}

export const goTo = (page: Page, selector: string) =>
  page.locator(selector).evaluate(element => {
    element.scrollIntoView({ behavior: 'instant' });
  });

export const overflow = (page: Page) =>
  page.evaluate(() => document.documentElement.scrollWidth - window.innerWidth);

export const reserveInCover = (page: Page) =>
  page.locator('#inicio').getByRole('link', { name: /Reservar mesa|Su mesa/ });
