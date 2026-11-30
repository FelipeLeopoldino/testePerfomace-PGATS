import { sleep } from 'k6';
import { config } from '../lib/config.js';
import { setup } from '../lib/setup.js';
import { listProducts, searchProducts, getCart, registerUser } from '../lib/shop.js';

export const options = {
  scenarios: {
    user_workflow_by_rate: {
      executor: 'ramping-arrival-rate',
      startRate: Number(__ENV.START_RATE || 1),
      timeUnit: __ENV.RATE_TIME_UNIT || '1s',
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 20),
      maxVUs: Number(__ENV.MAX_VUS || 150),
      stages: [
        { duration: __ENV.RAMP_UP || '10s', target: Number(__ENV.TARGET_RATE || 2) },
        { duration: __ENV.HOLD || '30s', target: Number(__ENV.TARGET_RATE || 2) },
        { duration: __ENV.RAMP_DOWN || '10s', target: 0 },
      ],
    },
  },
  thresholds: {
    http_req_failed: ['rate<0.05'],
    http_req_duration: ['p(95)<2000'],
    dropped_iterations: ['count==0'],
  },
};

export { setup };
export default function (data) {
  listProducts();
  sleep(config.thinkTime);
  searchProducts();
  getCart(data.token);
  registerUser();
}
