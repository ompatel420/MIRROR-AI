/**
 * Mirror AI — Typed API Client
 * Implements: Convention Registry §4 — all fetch calls go through this client.
 * Never call fetch directly from a component or hook.
 *
 * Pattern: returns {data, error} tuples — never throws raw errors.
 */

import type { ApiResponse } from '../../../shared/types';

const BASE_URL = import.meta.env.VITE_API_URL ?? 'http://localhost:3001/api';

// ─── Token management ─────────────────────────────────────────────────────────

export function getToken(): string | null {
  return localStorage.getItem('mirror_ai_token');
}

export function setToken(token: string): void {
  localStorage.setItem('mirror_ai_token', token);
}

export function clearToken(): void {
  localStorage.removeItem('mirror_ai_token');
}

// ─── Core request function ────────────────────────────────────────────────────

async function request<T>(
  path: string,
  options: RequestInit = {},
): Promise<ApiResponse<T>> {
  const token = getToken();

  const headers: HeadersInit = {
    'Content-Type': 'application/json',
    ...(token ? { Authorization: `Bearer ${token}` } : {}),
    ...(options.headers ?? {}),
  };

  try {
    const response = await fetch(`${BASE_URL}${path}`, {
      ...options,
      headers,
    });

    const json = await response.json();

    if (!response.ok) {
      return {
        data: null,
        error: json.error ?? {
          code: 'UNKNOWN_ERROR',
          message: 'An unknown error occurred.',
          statusCode: response.status,
        },
      };
    }

    return { data: json.data as T, error: null };
  } catch (err) {
    return {
      data: null,
      error: {
        code: 'NETWORK_ERROR',
        message: 'Unable to reach the server. Check your connection.',
        statusCode: 0,
      },
    };
  }
}

// ─── HTTP helpers ─────────────────────────────────────────────────────────────

export function get<T>(path: string): Promise<ApiResponse<T>> {
  return request<T>(path, { method: 'GET' });
}

export function post<T>(path: string, body?: unknown): Promise<ApiResponse<T>> {
  return request<T>(path, {
    method: 'POST',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function put<T>(path: string, body?: unknown): Promise<ApiResponse<T>> {
  return request<T>(path, {
    method: 'PUT',
    body: body ? JSON.stringify(body) : undefined,
  });
}

export function del<T>(path: string): Promise<ApiResponse<T>> {
  return request<T>(path, { method: 'DELETE' });
}

// ─── File upload (multipart) ──────────────────────────────────────────────────

export async function uploadFile<T>(
  path: string,
  formData: FormData,
  onProgress?: (percent: number) => void,
): Promise<ApiResponse<T>> {
  const token = getToken();

  return new Promise((resolve) => {
    const xhr = new XMLHttpRequest();
    xhr.open('POST', `${BASE_URL}${path}`);

    if (token) {
      xhr.setRequestHeader('Authorization', `Bearer ${token}`);
    }

    if (onProgress) {
      xhr.upload.addEventListener('progress', (e) => {
        if (e.lengthComputable) {
          onProgress(Math.round((e.loaded / e.total) * 100));
        }
      });
    }

    xhr.onload = () => {
      try {
        const json = JSON.parse(xhr.responseText);
        if (xhr.status >= 200 && xhr.status < 300) {
          resolve({ data: json.data as T, error: null });
        } else {
          resolve({ data: null, error: json.error ?? { code: 'UPLOAD_ERROR', message: 'Upload failed.', statusCode: xhr.status } });
        }
      } catch {
        resolve({ data: null, error: { code: 'PARSE_ERROR', message: 'Invalid server response.', statusCode: xhr.status } });
      }
    };

    xhr.onerror = () => {
      resolve({ data: null, error: { code: 'NETWORK_ERROR', message: 'Upload failed — network error.', statusCode: 0 } });
    };

    xhr.send(formData);
  });
}
