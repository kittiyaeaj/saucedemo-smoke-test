import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Cart', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();
  });
test('TC-UI-CART-01: เพิ่มสินค้า 1 ชิ้นลงในตะกร้า @smoke', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeVisible();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    });
test('TC-UI-CART-02: เพิ่มสินค้า 3 ชิ้นลงในตะกร้า @regression', async ({ page }) => {
    await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
    await page.getByTestId('add-to-cart-sauce-labs-bike-light').click();
    await page.getByTestId('add-to-cart-sauce-labs-fleece-jacket').click();
    await expect(page.getByTestId('shopping-cart-badge')).toHaveText('3');
    await page.getByTestId('shopping-cart-link').click();
   // await page.locator('[data-test="cart-list"]').click();
    await expect(page.getByTestId('inventory-item')).toHaveCount(3);
    });
  });