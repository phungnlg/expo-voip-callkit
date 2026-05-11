// In-memory store for POC. Swap for Postgres/Prisma in production.

type Device = { voipToken?: string; fcmToken?: string };
type Presence = { online: boolean; lastSeen: number };
export type Call = {
  id: string;
  callerId: string;
  calleeId: string;
  peer: string;
  status: 'ringing' | 'accepted' | 'declined' | 'missed' | 'ended';
  startedAt: number;
  endedAt?: number;
};

const devices = new Map<string, Device>();
const presence = new Map<string, Presence>();
const calls = new Map<string, Call>();
const callsByUser = new Map<string, string[]>();

export const store = {
  setDevice(userId: string, d: Partial<Device>) {
    devices.set(userId, { ...devices.get(userId), ...d });
  },
  getDevice(userId: string): Device | undefined {
    return devices.get(userId);
  },
  setPresence(userId: string, online: boolean) {
    presence.set(userId, { online, lastSeen: Date.now() });
  },
  isOnline(userId: string): boolean {
    return presence.get(userId)?.online === true;
  },
  saveCall(c: Call) {
    calls.set(c.id, c);
    for (const u of [c.callerId, c.calleeId]) {
      const ids = callsByUser.get(u) ?? [];
      callsByUser.set(u, [c.id, ...ids].slice(0, 50));
    }
  },
  updateCall(id: string, patch: Partial<Call>): Call | undefined {
    const c = calls.get(id);
    if (!c) return undefined;
    const next = { ...c, ...patch };
    calls.set(id, next);
    return next;
  },
  getCall(id: string): Call | undefined {
    return calls.get(id);
  },
  historyFor(userId: string): Call[] {
    return (callsByUser.get(userId) ?? []).map((id) => calls.get(id)!).filter(Boolean);
  },
};
