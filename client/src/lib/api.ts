const API_BASE = import.meta.env.VITE_API_URL
  ? `${String(import.meta.env.VITE_API_URL).replace(/\/$/, '')}/api`
  : '/api';

export interface ApiResponse<T> {
  success: boolean;
  message?: string;
  data: T;
  errors?: { path: string; message: string }[];
}

export function getAccessToken(): string | null {
  return localStorage.getItem('careerai_access_token');
}

export function setTokens(accessToken: string, refreshToken?: string): void {
  localStorage.setItem('careerai_access_token', accessToken);
  if (refreshToken) {
    localStorage.setItem('careerai_refresh_token', refreshToken);
  }
}

export function clearTokens(): void {
  localStorage.removeItem('careerai_access_token');
  localStorage.removeItem('careerai_refresh_token');
}

async function tryRefreshToken(): Promise<string | null> {
  const refreshToken = localStorage.getItem('careerai_refresh_token');
  if (!refreshToken) return null;

  try {
    const res = await fetch(`${API_BASE}/auth/refresh`, {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify({ refreshToken }),
    });
    if (!res.ok) return null;
    const json = (await res.json()) as ApiResponse<{ accessToken: string }>;
    if (json.data?.accessToken) {
      setTokens(json.data.accessToken);
      return json.data.accessToken;
    }
    return null;
  } catch {
    return null;
  }
}

export async function apiRequest<T>(
  path: string,
  options: RequestInit = {},
  retry = true
): Promise<ApiResponse<T>> {
  const token = getAccessToken();
  const headers = new Headers(options.headers || {});

  if (!(options.body instanceof FormData) && !headers.has('Content-Type')) {
    headers.set('Content-Type', 'application/json');
  }
  if (token) {
    headers.set('Authorization', `Bearer ${token}`);
  }

  const res = await fetch(`${API_BASE}${path}`, {
    ...options,
    headers,
  });

  if (res.status === 401 && retry) {
    const newToken = await tryRefreshToken();
    if (newToken) {
      return apiRequest<T>(path, options, false);
    }
    clearTokens();
  }

  const json = await res.json().catch(() => ({ success: false, message: 'Invalid server response' }));
  if (!res.ok) {
    throw new Error(json.message || `Request failed with status ${res.status}`);
  }

  return json as ApiResponse<T>;
}

export async function downloadPdf(path: string, filename: string): Promise<void> {
  const token = getAccessToken();
  const res = await fetch(`${API_BASE}${path}`, {
    headers: token ? { Authorization: `Bearer ${token}` } : {},
  });
  if (!res.ok) throw new Error('Failed to download PDF report.');
  const blob = await res.blob();
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = filename;
  document.body.appendChild(a);
  a.click();
  a.remove();
  URL.revokeObjectURL(url);
}
