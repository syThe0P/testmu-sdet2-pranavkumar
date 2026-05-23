/**
 * Centralised environment configuration.
 * Switch environments via ENV variable: ENV=staging npx playwright test
 *
 * UI Tests  → saucedemo.com (purpose-built automation demo, stable selectors)
 * API Tests → reqres.in (stable REST API sandbox)
 */

type Environment = 'dev' | 'staging' | 'production';
const ENV = (process.env.ENV as Environment) || 'dev';

const config: Record<Environment, { baseUrl: string; apiBaseUrl: string }> = {
  dev:        { baseUrl: 'https://www.saucedemo.com', apiBaseUrl: 'https://reqres.in/api' },
  staging:    { baseUrl: 'https://www.saucedemo.com', apiBaseUrl: 'https://reqres.in/api' },
  production: { baseUrl: 'https://www.saucedemo.com', apiBaseUrl: 'https://reqres.in/api' },
};

export const BASE_URL     = process.env.BASE_URL     || config[ENV].baseUrl;
export const API_BASE_URL = process.env.API_BASE_URL || config[ENV].apiBaseUrl;
export const CURRENT_ENV  = ENV;

export const AUTH = {
  // saucedemo.com standard test credentials
  username:       process.env.TEST_USERNAME || 'standard_user',
  password:       process.env.TEST_PASSWORD || 'secret_sauce',
  lockedUsername: 'locked_out_user',
  problemUsername:'problem_user',
};

export const TIMEOUTS = {
  short:    5_000,
  medium:  10_000,
  long:    30_000,
  pageLoad:15_000,
};

// reqres.in free-tier API key (required since 2024)
export const REQRES_API_KEY = process.env.REQRES_API_KEY || 'reqres-free-v1';
