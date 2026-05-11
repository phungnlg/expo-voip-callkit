const BASE = process.env.EXPO_PUBLIC_API_BASE ?? 'https://api.example.com';

type Headers = Record<string, string>;

async function req<T>(method: string, path: string, token: string | null, body?: unknown): Promise<T> {
  const headers: Headers = { 'Content-Type': 'application/json' };
  if (token) headers.Authorization = `Bearer ${token}`;
  const r = await fetch(`${BASE}${path}`, {
    method,
    headers,
    body: body ? JSON.stringify(body) : undefined,
  });
  if (!r.ok) throw new Error(`${method} ${path} -> ${r.status}`);
  return r.json() as Promise<T>;
}

export const api = {
  login: (phone: string, code: string) =>
    req<{ token: string; userId: string }>('POST', '/auth/login', null, { phone, code }),

  registerVoipToken: (token: string, voipToken: string) =>
    req<void>('POST', '/devices/voip-token', token, { voipToken }),

  registerFcmToken: (token: string, fcmToken: string) =>
    req<void>('POST', '/devices/fcm-token', token, { fcmToken }),

  setPresence: (token: string, online: boolean) =>
    req<void>('POST', '/presence', token, { online }),

  heartbeat: (token: string) =>
    req<void>('POST', '/presence/heartbeat', token),

  acceptCall: (token: string, callId: string) =>
    req<{ deepLink: string }>('POST', `/calls/${callId}/accept`, token),

  declineCall: (token: string, callId: string) =>
    req<void>('POST', `/calls/${callId}/decline`, token),

  callHistory: (token: string) =>
    req<Array<{ id: string; peer: string; direction: 'in' | 'out'; status: string; at: string }>>(
      'GET',
      '/calls/history',
      token,
    ),
};
