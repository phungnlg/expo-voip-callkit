import { Router } from 'express';
import jwt from 'jsonwebtoken';

export const authRouter = Router();

// Demo login. In production: verify SMS OTP, look up user, sign JWT.
authRouter.post('/login', (req, res) => {
  const { phone, code } = req.body ?? {};
  if (typeof phone !== 'string' || typeof code !== 'string') {
    return res.status(400).json({ error: 'phone and code required' });
  }
  if (code !== '0000' && code !== process.env.DEMO_OTP) {
    return res.status(401).json({ error: 'invalid otp' });
  }
  const userId = `user_${phone.replace(/\D/g, '')}`;
  const token = jwt.sign({ sub: userId }, process.env.JWT_SECRET ?? 'dev', { expiresIn: '30d' });
  res.json({ token, userId });
});
