import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Inventory', () => {

    test.beforeEach(async ({ page }) => {
        await page.goto('/');
        await page.getByTestId('username').fill('standard_user');
        await page.getByTestId('password').fill(PASSWORD);
        await page.getByTestId('login-button').click();
    });

    test('TC-UI-INV-01: แสดงรายการสอนค้าครบ @smoke', async ({ page }) => {
        await expect(page.getByTestId('inventory-item')).toHaveCount(6);
        await expect(page.getByTestId('inventory-item-name')).toHaveCount(6);
        await expect(page.getByTestId('inventory-item-price')).toHaveCount(6);
        await expect(page.getByRole('button', { name: 'Add to cart' })).toHaveCount(6);
    });

    test('TC-UI-INV-02: เรียงชื่อ Z → A @regression', async ({ page }) => {
        await page.getByTestId('product-sort-container').selectOption('za');
        await expect(page.getByTestId('inventory-item-name')).toHaveCount(6);
        const productNames = await page.getByTestId('inventory-item-name').allTextContents();
        const sortedNames = [...productNames].sort((a, b) => b.localeCompare(a));
        expect(productNames).toEqual(sortedNames);
    });
    test('TC-UI-INV-03: เรียงราคาต่ำ → สูง @regression', async ({ page }) => {
        await page.getByTestId('product-sort-container').selectOption('lohi');
        await expect(page.getByTestId('inventory-item-price')).toHaveCount(6);
        const productPrices = await page.getByTestId('inventory-item-price').allTextContents();
        const sortedPrices = [...productPrices].sort((a, b) => parseFloat(a.replace('$', '')) - parseFloat(b.replace('$', '')));
        expect(productPrices).toEqual(sortedPrices);
    });

    test('TC-UI-INV-04: เรียงราคาสูง → ต่ำ @regression', async ({ page }) => {
        await page.getByTestId('product-sort-container').selectOption('hilo');
        await expect(page.getByTestId('inventory-item-price')).toHaveCount(6);
        const productPrices = await page.getByTestId('inventory-item-price').allTextContents();
        const sortedPrices = [...productPrices].sort((a, b) => parseFloat(b.replace('$', '')) - parseFloat(a.replace('$', '')));
        expect(productPrices).toEqual(sortedPrices);
    });
    test('TC-UI-INV-05: เปิดหน้ารายละเอียดสินค้า @regression', async ({ page }) => {
        // ① หาสินค้าตัวแรก แล้วเก็บชื่อกับราคาไว้
        const firstItem = page.getByTestId('inventory-item').first();
        const name = await firstItem.getByTestId('inventory-item-name').innerText();
        const price = await firstItem.getByTestId('inventory-item-price').innerText();
        // ② คลิกชื่อสินค้าตัวแรก
        await firstItem.getByTestId('inventory-item-name').click();
        // ③ เช็กหน้ารายละเอียด
        await expect(page).toHaveURL(/inventory-item\.html/);
        await expect(page.getByTestId('inventory-item-name')).toHaveText(name);
        await expect(page.getByTestId('inventory-item-price')).toHaveText(price);
        await expect(page.getByTestId('back-to-products')).toBeVisible();
    });

});