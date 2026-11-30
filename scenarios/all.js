import { sleep } from 'k6';
import { config } from '../lib/config.js';
import { setup } from '../lib/setup.js';
import { listProducts, searchProducts, getCart, registerUser } from '../lib/shop.js';

export const options = {
  scenarios: {
    closed_load: {
      executor: 'ramping-vus', startVUs: 0, stages: [
        { duration: __ENV.RAMP_UP || '10s', target: Number(__ENV.MAX_VUS || 20) },
        { duration: __ENV.HOLD || '30s', target: Number(__ENV.MAX_VUS || 20) },
        { duration: __ENV.RAMP_DOWN || '10s', target: 0 },
      ], exec: 'closedWorkflow',
    },
    open_load: {
      executor: 'ramping-arrival-rate', startRate: Number(__ENV.START_RATE || 1), timeUnit: __ENV.RATE_TIME_UNIT || '1s',
      preAllocatedVUs: Number(__ENV.PRE_ALLOCATED_VUS || 20), maxVUs: Number(__ENV.MAX_VUS || 150),
      stages: [
        { duration: __ENV.RAMP_UP || '10s', target: Number(__ENV.TARGET_RATE || 2) },
        { duration: __ENV.HOLD || '30s', target: Number(__ENV.TARGET_RATE || 2) },
        { duration: __ENV.RAMP_DOWN || '10s', target: 0 },
      ], exec: 'openWorkflow', startTime: __ENV.OPEN_START_TIME || '0s',
    },
  },
  thresholds: { http_req_failed: ['rate<0.05'], http_req_duration: ['p(95)<2000'], api_errors: ['rate<0.05'], dropped_iterations: ['count==0'] },
};

export { setup };
export function closedWorkflow(data) { listProducts(); sleep(config.thinkTime); searchProducts(); sleep(config.thinkTime); getCart(data.token); registerUser(); }
export function openWorkflow(data) { listProducts(); sleep(config.thinkTime); searchProducts(); getCart(data.token); registerUser(); }
