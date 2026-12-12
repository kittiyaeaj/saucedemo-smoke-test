import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Checkout', () => {
    let loginPage: LoginPage;
    let itemPrice: string;
    let itemName: string;
    
    test.beforeEach(async ({ page }) => {
        loginPage = new LoginPage(page);
        await loginPage.goto();
        await loginPage.login('standard_user', PASSWORD);
        
        // ① หาสินค้าตัวแรก แล้วเก็บชื่อกับราคาไว้
        const firstItem = page.getByTestId('inventory-item').first();
        itemPrice = await firstItem.getByTestId('inventory-item-price').innerText();   // ← ใส่ค่า (ไม่มี const)
        itemName = await firstItem.getByTestId('inventory-item-name').innerText();   // ← ใส่ค่า (ไม่มี const)
        await firstItem.getByRole('button', { name: 'Add to cart' }).click(); // สินค้าตัวแรก Add to cart
        await page.getByTestId('shopping-cart-link').click();
        await page.getByTestId('checkout').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-one.html');
    });
    test('TC-UI-CHK-01: สั่งซื้อสำเร็จ (E2E) @smoke', async ({ page }) => {
        await page.getByTestId('firstName').fill('John');
        await page.getByTestId('lastName').fill('Doe');
        await page.getByTestId('postalCode').fill('12345');
        await expect(page.getByTestId('firstName')).toHaveValue('John');
        await page.getByTestId('continue').click();
        await page.getByTestId('finish').click();

        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-complete.html');
        await expect(page.getByTestId('complete-header')).toHaveText('Thank you for your order!');
    });
    test('TC-UI-CHK-02: ราคารวมถูกต้อง @regression', async ({ page }) => {
        await page.getByTestId('firstName').fill('John');
        await page.getByTestId('lastName').fill('Doe');
        await page.getByTestId('postalCode').fill('12345');
        await expect(page.getByTestId('firstName')).toHaveValue('John');
        await page.getByTestId('continue').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/checkout-step-two.html');

        await expect(page.getByTestId('inventory-item-name')).toHaveText(itemName);
        //คำนวณราคา
        const price = parseFloat(itemPrice.replace('$', ''));      // "$29.99" → 29.99
        const tax = (price * 0.08).toFixed(2);                      // 29.99 × 0.08 = 2.3992 → "2.40"
        const total = (price + parseFloat(tax)).toFixed(2);   // 29.99 + 2.40 = 32.39 → "32.39"
        await expect(page.getByTestId('subtotal-label')).toHaveText(`Item total: ${itemPrice}`); //ราคาไม่รวม Tax
        await expect(page.getByTestId('tax-label')).toHaveText(`Tax: $${tax}`); //TAX
        await expect(page.getByTestId('total-label')).toHaveText(`Total: $${total}`); //ราคารวม Tax + Price
    });
    test('TC-UI-CHK-03: ไม่กรอก First Name @regression', async ({ page }) => {
        await page.getByTestId('lastName').fill('Doe');
        await page.getByTestId('postalCode').fill('12345');
        await page.getByTestId('continue').click();
        await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
        await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');

    });
    test('TC-UI-CHK-04: ไม่กรอก Last Name @regression', async ({ page }) => {
        await page.getByTestId('firstName').fill('John');
        await page.getByTestId('postalCode').fill('12345');
        await expect(page.getByTestId('firstName')).toHaveValue('John');
        await page.getByTestId('continue').click();
        await expect(page.getByTestId('error')).toHaveText('Error: Last Name is required');
        await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');

    });
    test('TC-UI-CHK-05: ไม่กรอก Postal Code @regression', async ({ page }) => {
        await page.getByTestId('firstName').fill('John');
        await page.getByTestId('lastName').fill('Doe');
        await expect(page.getByTestId('firstName')).toHaveValue('John');
        await page.getByTestId('continue').click();
        await expect(page.getByTestId('error')).toHaveText('Error: Postal Code is required');
        await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
    });
    test('TC-UI-CHK-06: กด Cancel ระหว่าง Checkout @regression', async ({ page }) => {
        await page.getByTestId('cancel').click();
        await expect(page).toHaveURL('https://www.saucedemo.com/cart.html');
        await expect(page.getByTestId('shopping-cart-badge')).toHaveText('1');
        await expect(page.getByTestId('inventory-item')).toHaveCount(1);
    });
    test('TC-UI-CHK-07: ไม่กรอกข้อมูลทุกช่อง @regression', async ({ page }) => {
        await page.getByTestId('continue').click();
        await expect(page.getByTestId('error')).toHaveText('Error: First Name is required');
        await expect(page.getByTestId('title')).toHaveText('Checkout: Your Information');
    });
});