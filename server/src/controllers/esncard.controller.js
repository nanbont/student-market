import {
  submitEsnCard,
  listPendingEsnCards,
  getPendingCardPath,
  approveEsnCard,
  rejectEsnCard,
} from '../services/esncard.service.js';

const toReviewItem = (user) => ({
  userId: user.id,
  name: user.name,
  email: user.email,
  university: user.university,
  submittedAt: user.verification.submittedAt,
  imageUrl: `/api/admin/verifications/${user.id}/esncard`,
});

export async function uploadEsnCard(req, res) {
  const user = await submitEsnCard(req.user, req.file.filename);
  res.status(202).json({ user: await user.populate('university') });
}

export async function listPending(req, res) {
  const users = await listPendingEsnCards();
  res.json({ verifications: users.map(toReviewItem) });
}

export async function showCardImage(req, res) {
  res.set('Cache-Control', 'no-store');
  res.sendFile(await getPendingCardPath(req.params.userId));
}

export async function approve(req, res) {
  const user = await approveEsnCard(req.params.userId);
  res.json({ user });
}

export async function reject(req, res) {
  const user = await rejectEsnCard(req.params.userId, req.body.reason);
  res.json({ user });
}
