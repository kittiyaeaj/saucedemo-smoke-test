import { test, expect } from '@playwright/test';

test.describe('Authentication', () => {

  test.beforeEach(async ({ page }) => {
    await page.goto('/');
  });

  test('TC-UI-AUTH-01: ล็อกอินสำเร็จด้วย standard_user @smoke', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page).toHaveURL(/inventory\.html/);
    await expect(page.getByTestId('title')).toHaveText('Products');
  });

  test('TC-UI-AUTH-02: ล็อกอินด้วย user ที่ถูกล็อก @smoke', async ({ page }) => {
    await page.getByTestId('username').fill('locked_out_user');
    await page.getByTestId('password').fill('secret_sauce');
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
    await page.getByTestId('password').fill('secret_sauce');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Username is required'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });
  test('TC-UI_AUTH-05: ไม่กรอก Password @regression', async ({ page }) => {
    await page.getByTestId('username').fill('standard_user');
    await page.getByTestId('login-button').click();

    await expect(page.getByTestId('error')).toHaveText(
      'Epic sadface: Password is required'
    );
    await expect(page.getByTestId('login-button')).toBeVisible();
  });

});