import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';

const PASSWORD = requireEnv('SAUCE_PASSWORD');

test.describe('Authentication', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-UI-AUTH-01: ล็อกอินสำเร็จด้วย standard_user @smoke', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/inventory\.html/, { timeout: 10_000 });
    await expect(page.getByTestId('title')).toHaveText('Products', { timeout: 10_000 });
  });

  test('TC-UI-AUTH-02: ล็อกอินด้วย user ที่ถูกล็อก @smoke', async ({ page }) => {
    await page.getByTestId('username').fill('locked_out_user');
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Sorry, this user has been locked out.'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-03: รหัสผ่านผิด @regression', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('wrong_password');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Username and password do not match any user in this service'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-04: ไม่กรอก Username @regression', async ({ page }) => {
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Username is required'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-05: ไม่กรอก Password @regression', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Password is required'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-06: ออกจากระบบ @smoke', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();
    await page.getByRole('button', { name: 'Open Menu' }).click();
    await page.getByTestId('logout-sidebar-link').click();
    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-07: เข้าหน้าสินค้าโดยไม่ล็อกอิน @regression', async ({ page }) => {
    await page.goto('/inventory.html');
    await expect(page).toHaveURL(/saucedemo\.com\/$/);
    await expect(page.getByTestId('error')).toHaveText(
      "Epic sadface: You can only access '/inventory.html' when you are logged in."
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

  test('TC-UI-AUTH-08: ล็อกอินด้วย user ที่ช้า @regression', async ({ page }) => {
    await page.getByTestId('username').fill('performance_glitch_user');
    await page.getByTestId('password').fill(PASSWORD);
    await page.getByTestId('login-button').click();
    await expect(page).toHaveURL(/inventory\.html/, { timeout: 10_000 });
    await expect(page.getByTestId('title')).toHaveText('Products', { timeout: 10_000 });
  });
});