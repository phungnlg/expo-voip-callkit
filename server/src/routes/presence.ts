import { Router } from 'express';
import { store } from '../db/store.js';

export const presenceRouter = Router();

presenceRouter.post('/', (req, res) => {
  const { online } = req.body ?? {};
  store.setPresence(req.userId!, Boolean(online));
  res.json({ ok: true });
});

presenceRouter.post('/heartbeat', (req, res) => {
  store.setPresence(req.userId!, true);
  res.json({ ok: true });
});
