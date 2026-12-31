const BASE = 'http://localhost:4000/api/auth';
let accessToken = null; // memory only, never localStorage

function send(path, { method = 'GET', body } = {}) {
  return fetch(BASE + path, {
    method,
    credentials: 'include', // send and receive the refresh cookie
    headers: {
      ...(body && { 'Content-Type': 'application/json' }),
      ...(accessToken && { Authorization: `Bearer ${accessToken}` }),
    },
    body: body && JSON.stringify(body),
  });
}

let refreshing = null;
export function refresh() {
  // one refresh at a time, also across tabs: reusing a token ends the session
  const run = async () => {
    const res = await send('/refresh', { method: 'POST' });
    accessToken = res.ok ? (await res.json()).accessToken : null;
    return res.ok;
  };
  refreshing ??= navigator.locks.request('refresh', run).finally(() => (refreshing = null));
  return refreshing;
}

export async function api(path, options) {
  let res = await send(path, options);
  // access token expired: refresh once and retry
  if (res.status === 401 && accessToken && (await refresh())) res = await send(path, options);
  const data = res.status === 204 ? null : await res.json().catch(() => null);
  if (!res.ok) throw new Error(data?.message ?? 'Something went wrong');
  return data;
}

export const setAccessToken = (token) => (accessToken = token);
