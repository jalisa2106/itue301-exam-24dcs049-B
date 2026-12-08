// Single fetch wrapper: base URL, JSON, auth header, errors, timeout.
export const USE_MOCKS = import.meta.env.VITE_USE_MOCKS !== 'false';
const BASE = `${import.meta.env.VITE_API_URL ?? ''}/api/v1`;
const TIMEOUT_MS = 10000;
const KEY = 'medislot.auth';
export const session = {
  read() { try { return JSON.parse(localStorage.getItem(KEY)); } catch { return null; } },
  write(v) { if (v) localStorage.setItem(KEY, JSON.stringify(v)); else localStorage.removeItem(KEY); },
};
export const mock = (data) => new Promise((resolve) => setTimeout(() => resolve(structuredClone(data)), 400));
export async function request(path, { method = 'GET', body } = {}) {
  const token = session.read()?.token;
  let res;
  try {
    res = await fetch(BASE + path, {
      method,
      headers: { 'Content-Type': 'application/json', ...(token && { Authorization: `Bearer ${token}` }) },
      body: body && JSON.stringify(body),
      signal: AbortSignal.timeout(TIMEOUT_MS),
    });
  } catch { throw { status: 0, message: 'Cannot reach the server. Try again.' }; }
  const data = await res.json().catch(() => ({}));
  if (!res.ok) throw { status: res.status, message: [data.message].flat().filter(Boolean).join(', ') || 'Request failed' };
  return data;
}
