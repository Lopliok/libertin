const BASE_URL = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost/api/v1'

async function request<T = Record<string, unknown>>(
  method: string,
  path: string,
  body?: unknown,
): Promise<T | { error: string }> {
  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    credentials: 'include',
    headers: body ? { 'Content-Type': 'application/json' } : undefined,
    body: body ? JSON.stringify(body) : undefined,
  })

  if (!res.ok) {
    const err = await res.json().catch(() => ({ message: 'Unknown error' }))
    return { error: (err as { message?: string }).message ?? 'Request failed' }
  }

  if (res.status === 204) return {} as T
  return res.json() as Promise<T>
}

export const api = {
  get: <T = Record<string, unknown>>(path: string) => request<T>('GET', path),
  post: <T = Record<string, unknown>>(path: string, body?: unknown) => request<T>('POST', path, body),
  patch: <T = Record<string, unknown>>(path: string, body?: unknown) => request<T>('PATCH', path, body),
  delete: <T = Record<string, unknown>>(path: string) => request<T>('DELETE', path),
}
