import { test, expect } from '@playwright/test';
import { requireEnv } from '../utils/env';

const USERNAME = requireEnv('DUMMYJSON_USERNAME');
const PASSWORD = requireEnv('DUMMYJSON_PASSWORD');

test.describe('API - Auth (dummyjson)', () => {
  test('TC-API-AUTH-01 ล็อกอินสำเร็จ ได้ token กลับมา @smoke', async ({ request }) => {
    const response = await request.post('/auth/login', {
      data: { username: USERNAME, password: PASSWORD },
    });

    expect(response.status()).toBe(200);

    const body = await response.json();
    expect(body.username).toBe(USERNAME);
    expect(body.accessToken).toEqual(expect.any(String));
    expect(body.accessToken.length).toBeGreaterThan(0);
    expect(body.refreshToken).toEqual(expect.any(String));
  });

  test('TC-API-AUTH-02 รหัสผ่านผิด ได้ 400 @smoke', async ({ request }) => {
    const response = await request.post('/auth/login', {
      data: { username: USERNAME, password: 'wrong_password' },
    });

    expect(response.status()).toBe(400);

    const body = await response.json();
    expect(body.message).toBe('Invalid credentials');
    expect(body.accessToken).toBeUndefined();
  });
});