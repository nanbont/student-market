import { listUniversities } from '../services/university.service.js';

export async function getUniversities(req, res) {
  const universities = await listUniversities();
  res.json({ universities });
}
