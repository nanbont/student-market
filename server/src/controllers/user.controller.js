import { updateProfile, getPublicProfile } from '../services/user.service.js';

export async function updateMyProfile(req, res) {
  const user = await updateProfile(req.user, req.body);
  res.json({ user: await user.populate('university') });
}

export async function showProfile(req, res) {
  res.json({ profile: await getPublicProfile(req.params.id) });
}
