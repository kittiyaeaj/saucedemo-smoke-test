import http from 'k6/http';
import { check, sleep } from 'k6';
const P95_MS = __ENV.P95_MS || 1000;  

export const options = {
  vus: 5,
  duration: '15s',
  thresholds: {
    http_req_failed: ['rate==0'],
    http_req_duration: [`p(95)<${P95_MS}`],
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