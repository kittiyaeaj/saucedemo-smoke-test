import http from 'k6/http';
import { check, sleep } from 'k6';

export const options = {
  vus: 5,
  duration: '15s',
  thresholds: {
    http_req_failed: ['rate==0'],
    http_req_duration: ['p(95)<1000'], // ไม่มี SLA ของ dummyjson → ใช้ baseline จากกรุงเทพฯ (p95 ≈ 630–710ms) + เผื่อ > 1000ms = เกณฑ์ที่ผู้ใช้ยังรู้สึกลื่น · ทบทวนใหม่เมื่อรันบน GitHub Actions
    checks: ['rate==1'],
  },
};

const BASE_URL = 'https://dummyjson.com';

export default function () {
  const payload = JSON.stringify({ username: 'emilys', password: 'emilyspass' });
  const params = { headers: { 'Content-Type': 'application/json' } };

  const res = http.post(`${BASE_URL}/auth/login`, payload, params);

  check(res, {
    'status is 200': (r) => r.status === 200,
    'has accessToken': (r) => r.json('accessToken') !== undefined,
  });

  sleep(1);
}