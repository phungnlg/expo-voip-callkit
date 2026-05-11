import { Router } from 'express';
import { v4 as uuid } from 'uuid';
import { store, Call } from '../db/store.js';
import { sendVoipPush } from '../push/apns.js';
import { sendCallPush } from '../push/fcm.js';

export const callsRouter = Router();

// Initiate an outgoing call. Server picks transport per callee device.
callsRouter.post('/initiate', async (req, res) => {
  const { calleeId, peerName, hasVideo } = req.body ?? {};
  if (!calleeId || !peerName) return res.status(400).json({ error: 'calleeId + peerName required' });

  const device = store.getDevice(calleeId);
  if (!device?.voipToken && !device?.fcmToken) {
    return res.status(409).json({ error: 'callee has no push token' });
  }

  const id = uuid();
  const call: Call = {
    id,
    callerId: req.userId!,
    calleeId,
    peer: peerName,
    status: 'ringing',
    startedAt: Date.now(),
  };
  store.saveCall(call);

  try {
    if (device.voipToken) {
      await sendVoipPush({ voipToken: device.voipToken, uuid: id, peer: peerName, hasVideo });
    } else if (device.fcmToken) {
      await sendCallPush({ fcmToken: device.fcmToken, uuid: id, peer: peerName, hasVideo });
    }
  } catch (e) {
    store.updateCall(id, { status: 'ended', endedAt: Date.now() });
    return res.status(502).json({ error: 'push failed' });
  }

  res.json({ callId: id });
});

callsRouter.post('/:id/accept', (req, res) => {
  const call = store.getCall(req.params.id);
  if (!call) return res.status(404).json({ error: 'not found' });
  if (call.calleeId !== req.userId) return res.status(403).json({ error: 'forbidden' });

  store.updateCall(call.id, { status: 'accepted' });
  // Server-side hand-off URL the app opens after CallKit accept.
  const deepLink = `voipcompanion://session?callId=${call.id}`;
  res.json({ deepLink });
});

callsRouter.post('/:id/decline', (req, res) => {
  const call = store.getCall(req.params.id);
  if (!call) return res.status(404).json({ error: 'not found' });
  if (call.calleeId !== req.userId) return res.status(403).json({ error: 'forbidden' });
  store.updateCall(call.id, { status: 'declined', endedAt: Date.now() });
  res.json({ ok: true });
});

callsRouter.get('/history', (req, res) => {
  const items = store.historyFor(req.userId!).map((c) => ({
    id: c.id,
    peer: c.peer,
    direction: c.callerId === req.userId ? 'out' : 'in',
    status: c.status,
    at: new Date(c.startedAt).toISOString(),
  }));
  res.json(items);
});
