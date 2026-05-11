import { Router } from 'express';
import { store } from '../db/store.js';

export const devicesRouter = Router();

devicesRouter.post('/voip-token', (req, res) => {
  const { voipToken } = req.body ?? {};
  if (!voipToken) return res.status(400).json({ error: 'voipToken required' });
  store.setDevice(req.userId!, { voipToken });
  res.json({ ok: true });
});

devicesRouter.post('/fcm-token', (req, res) => {
  const { fcmToken } = req.body ?? {};
  if (!fcmToken) return res.status(400).json({ error: 'fcmToken required' });
  store.setDevice(req.userId!, { fcmToken });
  res.json({ ok: true });
});
