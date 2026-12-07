import { state, setToken } from './state.js';

const writeListeners = [];

/** Registers a callback that runs after every successful write (POST/PUT/DELETE). */
export const onWrite = (listener) => writeListeners.push(listener);

/**
 * Calls the JSON API. Throws an Error with an Arabic message on failure.
 * A 401 for a signed-in user ends the session and sends them to the login screen.
 */
export async function api(method, path, body) {
  let response;
  try {
    response = await fetch(`/api${path}`, {
      method,
      headers: {
        'content-type': 'application/json',
        ...(state.token ? { authorization: `Bearer ${state.token}` } : {})
      },
      body: body ? JSON.stringify(body) : undefined
    });
  } catch {
    throw new Error('تعذّر الاتصال بالخادم');
  }

  const data = await response.json().catch(() => ({}));
  if (response.status === 401 && state.token) {
    setToken('');
    location.hash = '#/login';
    throw new Error('انتهت الجلسة، سجّل الدخول من جديد');
  }
  if (!response.ok) throw new Error(data.error || 'حدث خطأ');
  if (method !== 'GET') writeListeners.forEach((listener) => listener());
  return data;
}

/** Loads the field list once. */
export async function ensureFields() {
  if (!state.fields) state.fields = await api('GET', '/fields');
}

export const fieldName = (key) => (state.fields || []).find((field) => field.key === key)?.name || '';
