/**
 * testHelpers.ts — shared utilities for generating test data,
 * building unique identifiers, and other cross-cutting helpers.
 */

/** Generate a unique email address safe for test runs. */
export function uniqueEmail(prefix = 'testuser'): string {
  return `${prefix}+${Date.now()}@testmu-test.com`;
}

/** Generate a random string of given length. */
export function randomString(length = 8): string {
  return Math.random().toString(36).substring(2, 2 + length);
}

/** Generate a random 10-digit telephone number. */
export function randomPhone(): string {
  return `07${Math.floor(Math.random() * 9_000_000_000 + 1_000_000_000)}`;
}

/** Generate a random UK-style postcode. */
export function randomPostcode(): string {
  const letters = 'ABCDEFGHIJKLMNOPRSTUVWXY';
  const l1 = letters[Math.floor(Math.random() * letters.length)];
  const l2 = letters[Math.floor(Math.random() * letters.length)];
  const n1 = Math.floor(Math.random() * 9) + 1;
  const n2 = Math.floor(Math.random() * 9);
  const l3 = letters[Math.floor(Math.random() * letters.length)];
  const l4 = letters[Math.floor(Math.random() * letters.length)];
  return `${l1}${l2}${n1} ${n2}${l3}${l4}`;
}

/** Sleep for a given number of milliseconds (use sparingly). */
export function sleep(ms: number): Promise<void> {
  return new Promise(resolve => setTimeout(resolve, ms));
}

/** Deep clone an object to avoid mutation between parameterised test runs. */
export function clone<T>(obj: T): T {
  return JSON.parse(JSON.stringify(obj));
}

/** Format a timestamp for use in artifact names. */
export function timestamp(): string {
  return new Date().toISOString().replace(/[:.]/g, '-');
}
