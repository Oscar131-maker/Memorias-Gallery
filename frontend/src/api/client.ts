const API_BASE = (import.meta.env.VITE_API_URL as string | undefined) ?? '';

const TOKEN_KEY = 'memorias-admin-token';

let token = localStorage.getItem(TOKEN_KEY);

export function setAuthToken(t: string) {
  token = t;
  localStorage.setItem(TOKEN_KEY, t);
}

export function getAuthToken() {
  return token;
}

export function clearAuthToken() {
  token = null;
  localStorage.removeItem(TOKEN_KEY);
}

export function isAuthenticated() {
  return !!token;
}

export async function request<T>(path: string, options: RequestInit = {}): Promise<T> {
  const headers: Record<string, string> = { Accept: 'application/json' };

  if (token) {
    headers['Authorization'] = `Bearer ${token}`;
  }

  if (options.body && !(options.body instanceof FormData) && !(options.body instanceof URLSearchParams)) {
    headers['Content-Type'] = 'application/json';
  }

  const res = await fetch(`${API_BASE}${path}`, { ...options, headers });

  if (!res.ok) {
    let mensaje = res.statusText || 'Error en la solicitud';
    try {
      const body = await res.json();
      mensaje = body.detail || body.message || mensaje;
    } catch {
      // ignorar
    }
    throw new Error(mensaje);
  }

  if (res.status === 204) {
    return undefined as T;
  }

  return res.json() as Promise<T>;
}
