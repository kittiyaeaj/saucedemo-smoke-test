import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';
import { CartPage } from '../pages/CartPage';
import { InventoryPage } from '../pages/InventoryPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Cart', () => {
    let loginPage: LoginPage;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;

    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('standard_user', PASSWORD);
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);

    });
    test('TC-UI-CART-01: เพิ่มสินค้า 1 ชิ้นลงในตะกร้า @smoke', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await expect(inventoryPage.removeButton('sauce-labs-backpack')).toBeVisible();
        await expect(inventoryPage.cartBadge).toHaveText('1');
    });
    test('TC-UI-CART-02: เพิ่มสินค้าหลายชิ้นลงในตะกร้า @regression', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.addToCart('sauce-labs-bike-light');
        await inventoryPage.addToCart('sauce-labs-fleece-jacket');
        await expect(inventoryPage.cartBadge).toHaveText('3');
        await inventoryPage.openCart();
        await expect(cartPage.items).toHaveCount(3);
    });
    test('TC-UI-CART-03: ลบสินค้าออกจากตะกร้า @regression', async () => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await inventoryPage.openCart();
        await cartPage.removeItem('sauce-labs-backpack');
        // badge อยู่ที่แถบด้านบนของทุกหน้า เลยใช้ตัวเดียวกับหน้าสินค้า
        await expect(inventoryPage.cartBadge).toBeHidden();
        await expect(cartPage.items).toHaveCount(0);
    });
    test('TC-UI-CART-04: เพิ่มสินค้า 1 ชิ้นลงในตะกร้าแล้ว reload @regression', async ({ page }) => {
        await inventoryPage.addToCart('sauce-labs-backpack');
        await page.reload();
        await expect(inventoryPage.cartBadge).toHaveText('1');
    });
});