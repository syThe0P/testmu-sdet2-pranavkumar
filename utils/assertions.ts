import { expect, APIResponse } from '@playwright/test';

/**
 * Custom assertions extending Playwright's expect.
 * Import and call these in tests for richer, semantic assertions.
 */

/** Assert an API response has a status code within the 2xx range. */
export async function assertSuccessResponse(response: APIResponse): Promise<void> {
  expect(response.status(), `Expected 2xx but got ${response.status()}`).toBeGreaterThanOrEqual(200);
  expect(response.status(), `Expected 2xx but got ${response.status()}`).toBeLessThan(300);
}

/** Assert an API response has a specific status code. */
export async function assertStatusCode(response: APIResponse, expected: number): Promise<void> {
  expect(response.status(), `Expected status ${expected} but got ${response.status()}`).toBe(expected);
}

/** Assert response time is within a threshold (milliseconds). */
export function assertResponseTime(durationMs: number, thresholdMs: number): void {
  expect(durationMs, `Response took ${durationMs}ms, expected < ${thresholdMs}ms`).toBeLessThan(thresholdMs);
}

/** Assert a JSON body contains all required keys. */
export function assertHasKeys(obj: Record<string, unknown>, keys: string[]): void {
  for (const key of keys) {
    expect(obj, `Expected key "${key}" to exist in response`).toHaveProperty(key);
  }
}

/** Assert a string is a valid ISO 8601 date. */
export function assertIsIsoDate(value: string): void {
  const iso = /^\d{4}-\d{2}-\d{2}T\d{2}:\d{2}:\d{2}/.test(value);
  expect(iso, `"${value}" is not a valid ISO date string`).toBe(true);
}

/** Assert an array is non-empty. */
export function assertNonEmptyArray(arr: unknown[]): void {
  expect(arr.length, 'Expected a non-empty array').toBeGreaterThan(0);
}

/** Assert a value is a positive integer. */
export function assertPositiveInt(value: unknown, label = 'value'): void {
  expect(typeof value, `${label} should be a number`).toBe('number');
  expect(value as number, `${label} should be a positive integer`).toBeGreaterThan(0);
  expect(Number.isInteger(value), `${label} should be an integer`).toBe(true);
}
