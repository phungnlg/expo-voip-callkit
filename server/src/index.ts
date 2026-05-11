import express from 'express';
import { authRouter } from './routes/auth.js';
import { devicesRouter } from './routes/devices.js';
import { presenceRouter } from './routes/presence.js';
import { callsRouter } from './routes/calls.js';
import { authGuard } from './middleware/auth.js';

const app = express();
app.use(express.json());

app.use('/auth', authRouter);
app.use('/devices', authGuard, devicesRouter);
app.use('/presence', authGuard, presenceRouter);
app.use('/calls', authGuard, callsRouter);

app.get('/health', (_, res) => res.json({ ok: true }));

const port = Number(process.env.PORT ?? 4000);
app.listen(port, () => console.log(`api ready on :${port}`));
