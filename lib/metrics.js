import { Counter, Rate, Trend } from 'k6/metrics';

export const apiErrors = new Rate('api_errors');
export const createdUsers = new Counter('created_users');
export const requestDuration = new Trend('business_request_duration', true);
