import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Cart', () => {
let loginPage: LoginPage; 
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('standard_user', PASSWORD);
    });
    test('TC-UI-CART-01: เพิ่มสินค้า 1 ชิ้นลงในตะกร้า @smoke', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await expect(page.getByTestId('remove-sauce-labs-backpack')).toBeVisible();
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    });
    test('TC-UI-CART-02: เพิ่มสินค้าหลายชิ้นลงในตะกร้า @regression', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await page.getByTestId('add-to-cart-sauce-labs-bike-light').click();
        await page.getByTestId('add-to-cart-sauce-labs-fleece-jacket').click();
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('3');
        await page.getByTestId('shopping-cart-link').click();
        await expect(page.getByTestId('inventory-item')).toHaveCount(3);
    });
    test('TC-UI-CART-03: ลบสินค้าออกจากตะกร้า @regression', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await page.getByTestId('shopping-cart-link').click();
        await page.getByTestId('remove-sauce-labs-backpack').click();
        await expect(page.getByTestId('shopping-cart-badge')).toBeHidden();
        await expect(page.getByTestId('inventory-item')).toHaveCount(0);
    });
    test('TC-UI-CART-04: เพิ่มสินค้า 1 ชิ้นลงในตะกร้าแล้ว reload @regression', async ({ page }) => {
        await page.getByTestId('add-to-cart-sauce-labs-backpack').click();
        await page.reload();
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
    });
});