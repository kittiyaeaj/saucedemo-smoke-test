import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';
import { CartPage } from '../pages/CartPage';
import { CheckoutPage } from '../pages/CheckoutPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Checkout', () => {
    let itemPrice: string;
    let itemName: string;
    let inventoryPage: InventoryPage;
    let cartPage: CartPage;
    let checkoutPage: CheckoutPage;

    test.beforeEach(async ({ page }) => {
        inventoryPage = new InventoryPage(page);
        cartPage = new CartPage(page);
        checkoutPage = new CheckoutPage(page);
        const loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('standard_user', PASSWORD);
        // ① หาสินค้าตัวแรก แล้วเก็บชื่อกับราคาไว้
        const firstItem = inventoryPage.items.first();
        itemPrice = await firstItem.getByTestId('inventory-item-price').innerText();   // ← ใส่ค่า (ไม่มี const)
        itemName = await firstItem.getByTestId('inventory-item-name').innerText();   // ← ใส่ค่า (ไม่มี const)
        await firstItem.getByRole('button', { name: 'Add to cart' }).click(); // สินค้าตัวแรก Add to cart
        await inventoryPage.openCart();
        await cartPage.checkout();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
    });
    test('TC-UI-CHK-01: สั่งซื้อสำเร็จ (E2E) @smoke', async ({ page }) => {
        await checkoutPage.fillInfo('John', 'Doe', '12345');
        await expect(checkoutPage.firstName).toHaveValue('John');
        await checkoutPage.clickContinue();
        await checkoutPage.finish();

        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
        await expect(checkoutPage.completeHeader).toHaveText('Thank you for your order!');
    });
    test('TC-UI-CHK-02: ราคารวมถูกต้อง @regression', async ({ page }) => {
        await checkoutPage.fillInfo('John', 'Doe', '12345');
        await expect(checkoutPage.firstName).toHaveValue('John');
        await checkoutPage.clickContinue();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');

        await expect(checkoutPage.itemName).toHaveText(itemName);
        //คำนวณราคา
        const price = parseFloat(itemPrice.replace('$', ''));      // "$29.99" → 29.99
        const tax = (price * 0.08).toFixed(2);                      // 29.99 × 0.08 = 2.3992 → "2.40"
        const total = (price + parseFloat(tax)).toFixed(2);   // 29.99 + 2.40 = 32.39 → "32.39"
        await expect(checkoutPage.subtotal).toHaveText(`Item total: ${itemPrice}`); //ราคาไม่รวม Tax
        await expect(checkoutPage.tax).toHaveText(`Tax: $${tax}`); //TAX
        await expect(checkoutPage.total).toHaveText(`Total: $${total}`); //ราคารวม Tax + Price
    });
    test('TC-UI-CHK-03: ไม่กรอก First Name @regression', async () => {
        await checkoutPage.fillInfo('', 'Doe', '12345');
        await checkoutPage.clickContinue();
        await expect(checkoutPage.error).toHaveText('Error: First Name is required');
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
    test('TC-UI-CHK-04: ไม่กรอก Last Name @regression', async () => {
        await checkoutPage.fillInfo('John', '', '12345');
        await expect(checkoutPage.firstName).toHaveValue('John');
        await checkoutPage.clickContinue();
        await expect(checkoutPage.error).toHaveText('Error: Last Name is required');
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
    test('TC-UI-CHK-05: ไม่กรอก Postal Code @regression', async () => {
        await checkoutPage.fillInfo('John', 'Doe', '');
        await expect(checkoutPage.firstName).toHaveValue('John');
        await checkoutPage.clickContinue();
        await expect(checkoutPage.error).toHaveText('Error: Postal Code is required');
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
    test('TC-UI-CHK-06: กด Cancel ระหว่าง Checkout @regression', async ({ page }) => {
        await checkoutPage.cancel();
        await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');
        await expect(inventoryPage.cartBadge).toHaveText('1');
        await expect(cartPage.items).toHaveCount(1);
    });
    test('TC-UI-CHK-07: ไม่กรอกข้อมูลทุกช่อง @regression', async () => {
        await checkoutPage.clickContinue();
        await expect(checkoutPage.error).toHaveText('Error: First Name is required');
        await expect(checkoutPage.title).toHaveText('Checkout: Your Information');
    });
});