import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';
import { LoginPage } from '../pages/LoginPage';
import { InventoryPage } from '../pages/InventoryPage';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Authentication', () => {

  let loginPage: LoginPage;
  let inventoryPage: InventoryPage;

  test.beforeEach(async ({ page }) => {
    loginPage = new LoginPage(page);
    await loginPage.goto();
    inventoryPage = new InventoryPage(page);
  });

  test('TC-UI-AUTH-01: ล็อกอินสำเร็จด้วย standard_user @smoke', async ({ page }) => {
    await loginPage.login('standard_user', PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 10_000 });
    await expect(inventoryPage.title).toHaveText('Products', { timeout: 10_000 });
  });

  test('TC-UI-AUTH-02: ล็อกอินด้วย user ที่ถูกล็อก @smoke', async ({ page }) => {
    await loginPage.login('locked_out_user', PASSWORD);
    await expect(loginPage.error).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.'
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-03: รหัสผ่านผิด @regression', async ({ page }) => {
    await loginPage.login('standard_user', 'wrong_password');
    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username and password do not match any user in this service'
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-04: ไม่กรอก Username @regression', async ({ page }) => {
    await loginPage.login('', PASSWORD);
    await expect(loginPage.error).toHaveText(
      'Epic sadface: Username is required'
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-05: ไม่กรอก Password @regression', async ({ page }) => {
    await loginPage.login('standard_user', '');
    await expect(loginPage.error).toHaveText(
      'Epic sadface: Password is required'
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-06: ออกจากระบบ @smoke', async ({ page }) => {
    await loginPage.login('standard_user', PASSWORD);
    await inventoryPage.logout();
    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-07: เข้าหน้าสินค้าโดยไม่ล็อกอิน @regression', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(loginPage.error).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in."
    );
    await expect(loginPage.loginButton).toBeVisible();
  });

  test('TC-UI-AUTH-08: ล็อกอินด้วย user ที่ช้า @regression', async ({ page }) => {
    await loginPage.login('performance_glitch_user', PASSWORD);
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 10_000 });
    await expect(inventoryPage.title).toHaveText('Products', { timeout: 10_000 });
  });
});