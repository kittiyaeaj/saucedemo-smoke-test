import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Inventory', () => {
    let inventoryPage: InventoryPage;
    let loginPage: LoginPage;
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('standard_user', PASSWORD);
        inventoryPage = new InventoryPage(page);
    });

    test('TC-UI-INV-01: แสดงรายการสินค้าครบ @smoke', async ({ page }) => {
        await expect(inventoryPage.items).toHaveCount(6);
        await expect(inventoryPage.itemNames).toHaveCount(6);
        await expect(inventoryPage.itemPrices).toHaveCount(6);
        await expect(inventoryPage.addToCartButtons).toHaveCount(6);
    });

    test('TC-UI-INV-02: เรียงชื่อ Z → A @regression', async ({ page }) => {
        await inventoryPage.sortBy('za');
        await expect(inventoryPage.itemNames).toHaveCount(6);
        const productNames = await inventoryPage.itemNames.allTextContents();
        const sortedNames = [...productNames].sort((a, b) => b.localeCompare(a));
        expect(productNames).toEqual(sortedNames);
    });
    test('TC-UI-INV-03: เรียงราคาต่ำ → สูง @regression', async ({ page }) => {
        await inventoryPage.sortBy('lohi');
        await expect(inventoryPage.itemPrices).toHaveCount(6);
        const productPrices = await inventoryPage.itemPrices.allTextContents();
        const sortedPrices = [...productPrices].sort((a, b) => parseFloat(a.replace('$', '')) - parseFloat(b.replace('$', '')));
        expect(productPrices).toEqual(sortedPrices);
    });

    test('TC-UI-INV-04: เรียงราคาสูง → ต่ำ @regression', async ({ page }) => {
        await inventoryPage.sortBy('hilo');
        await expect(inventoryPage.itemPrices).toHaveCount(6);
        const productPrices = await inventoryPage.itemPrices.allTextContents();
        const sortedPrices = [...productPrices].sort((a, b) => parseFloat(b.replace('$', '')) - parseFloat(a.replace('$', '')));
        expect(productPrices).toEqual(sortedPrices);
    });
    test('TC-UI-INV-05: เปิดหน้ารายละเอียดสินค้า @regression', async ({ page }) => {
        // ① หาสินค้าตัวแรก แล้วเก็บชื่อกับราคาไว้
        const firstItem = inventoryPage.items.first();
        const name = await firstItem.getByTestId('inventory-item-name').innerText();
        const price = await firstItem.getByTestId('inventory-item-price').innerText();
        // ② คลิกชื่อสินค้าตัวแรก
        await firstItem.getByTestId('inventory-item-name').click();
        // ③ เช็กหน้ารายละเอียด
        await expect(page).toHaveURL(/inventory-item\.html/);
        await expect(page.getByTestId('back-to-products')).toBeVisible();
        await expect(page.getByTestId('inventory-item-name')).toHaveText(name);
        await expect(page.getByTestId('inventory-item-price')).toHaveText(price);
    });

});