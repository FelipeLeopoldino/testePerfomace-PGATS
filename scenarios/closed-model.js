import { sleep } from 'k6';
import { config } from '../lib/config.js';
import { setup } from '../lib/setup.js';
import { listProducts, searchProducts, getCart, registerUser } from '../lib/shop.js';

export const options = {
  stages: [
    { duration: __ENV.RAMP_UP || '10s', target: Number(__ENV.MAX_VUS || 20) },
    { duration: __ENV.HOLD || '30s', target: Number(__ENV.MAX_VUS || 20) },
    { duration: __ENV.RAMP_DOWN || '10s', target: 0 },
  ],
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
    api_errors: ['rate<0.05'],
  },
};

export { setup };
export default function (data) {
  const token = data.token;
  listProducts();
  sleep(config.thinkTime);
  searchProducts();
  sleep(config.thinkTime);
  getCart(token);
  registerUser();
}
