import { SharedArray } from 'k6/data';

export const config = {
  baseUrl: __ENV.BASE_URL || 'http://localhost:3000',
  loginPath: __ENV.LOGIN_PATH || '/auth/login',
  registerPath: __ENV.REGISTER_PATH || '/auth/register',
  productsPath: __ENV.PRODUCTS_PATH || '/products',
  searchPath: __ENV.SEARCH_PATH || '/search/products',
  healthPath: __ENV.HEALTH_PATH || '/status',
  username: __ENV.API_USERNAME || 'admin@ecommerce.local',
  password: __ENV.API_PASSWORD || '123456',
  thinkTime: Number(__ENV.THINK_TIME || 1),
};

export const searchMass = new SharedArray('search terms', () =>
  JSON.parse(open('../data/search-terms.json'))
);
