import Ajv from 'ajv';
import addFormats from 'ajv-formats';
import { expect } from '@playwright/test';

const ajv = new Ajv({ allErrors: true });
addFormats(ajv);

/**
 * Validates a JSON body against a JSON Schema definition.
 * Throws a Playwright assertion error with detailed messages on failure.
 */
export function validateSchema(body: unknown, schema: object, label = 'response body'): void {
  const validate = ajv.compile(schema);
  const valid = validate(body);

  if (!valid) {
    const errors = validate.errors
      ?.map(e => `  • ${e.instancePath || '(root)'}: ${e.message}`)
      .join('\n');
    expect(
      valid,
      `Schema validation failed for ${label}:\n${errors}`,
    ).toBe(true);
  }
}
