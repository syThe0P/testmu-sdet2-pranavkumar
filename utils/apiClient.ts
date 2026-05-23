import { APIRequestContext, APIResponse } from '@playwright/test';
import { REQRES_API_KEY } from '../config/env.config';

/**
 * ApiClient — typed wrapper around Playwright's APIRequestContext.
 * Adds per-request timing, default headers (including reqres.in API key),
 * and a consistent { response, durationMs } return shape.
 */
export class ApiClient {
  private readonly request: APIRequestContext;
  private readonly baseUrl: string;

  constructor(request: APIRequestContext, baseUrl: string) {
    this.request = request;
    this.baseUrl = baseUrl;
  }

  private url(path: string): string {
    return path.startsWith('http') ? path : `${this.baseUrl}${path}`;
  }

  private defaultHeaders(token?: string): Record<string, string> {
    return {
      'Content-Type': 'application/json',
      'Accept':       'application/json',
      'x-api-key':    REQRES_API_KEY,
      ...(token ? { Authorization: `Bearer ${token}` } : {}),
    };
  }

  async get(
    path: string,
    options?: { token?: string; params?: Record<string, string> },
  ): Promise<{ response: APIResponse; durationMs: number }> {
    const start = Date.now();
    const response = await this.request.get(this.url(path), {
      headers: this.defaultHeaders(options?.token),
      params: options?.params,
    });
    return { response, durationMs: Date.now() - start };
  }

  async post(
    path: string,
    body: unknown,
    options?: { token?: string },
  ): Promise<{ response: APIResponse; durationMs: number }> {
    const start = Date.now();
    const response = await this.request.post(this.url(path), {
      headers: this.defaultHeaders(options?.token),
      data: body,
    });
    return { response, durationMs: Date.now() - start };
  }

  async put(
    path: string,
    body: unknown,
    options?: { token?: string },
  ): Promise<{ response: APIResponse; durationMs: number }> {
    const start = Date.now();
    const response = await this.request.put(this.url(path), {
      headers: this.defaultHeaders(options?.token),
      data: body,
    });
    return { response, durationMs: Date.now() - start };
  }

  async patch(
    path: string,
    body: unknown,
    options?: { token?: string },
  ): Promise<{ response: APIResponse; durationMs: number }> {
    const start = Date.now();
    const response = await this.request.patch(this.url(path), {
      headers: this.defaultHeaders(options?.token),
      data: body,
    });
    return { response, durationMs: Date.now() - start };
  }

  async delete(
    path: string,
    options?: { token?: string },
  ): Promise<{ response: APIResponse; durationMs: number }> {
    const start = Date.now();
    const response = await this.request.delete(this.url(path), {
      headers: this.defaultHeaders(options?.token),
    });
    return { response, durationMs: Date.now() - start };
  }
}
