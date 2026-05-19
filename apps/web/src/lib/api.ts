const BASE_URL = process.env['NEXT_PUBLIC_API_URL'] ?? 'http://localhost:3001/api/v1'

async function request<T = Record<string, unknown>>(
  method: string,
  path: string,
  token?: string,
  body?: unknown,
): Promise<T | { error: string }> {
  const headers: Record<string, string> = { 'Content-Type': 'application/json' }
  if (token) headers['Authorization'] = `Bearer ${token}`

  const res = await fetch(`${BASE_URL}${path}`, {
    method,
    headers,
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
  get: <T = Record<string, unknown>>(path: string, token?: string) => request<T>('GET', path, token),
  post: <T = Record<string, unknown>>(path: string, body?: unknown, token?: string) =>
    request<T>('POST', path, token, body),
  patch: <T = Record<string, unknown>>(path: string, body?: unknown, token?: string) =>
    request<T>('PATCH', path, token, body),
  delete: <T = Record<string, unknown>>(path: string, token?: string) => request<T>('DELETE', path, token),
}
