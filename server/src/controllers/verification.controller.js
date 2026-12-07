import { sendEmailCode, confirmEmailCode } from '../services/verification.service.js';

export async function sendCode(req, res) {
  const timing = await sendEmailCode(req.user, req.body.universityEmail);
  res.status(202).json(timing);
}

export async function confirmCode(req, res) {
  const user = await confirmEmailCode(req.user, req.body.code);
  res.json({ user: await user.populate('university') });
}
