import { University } from '../models/University.js';

export function listUniversities() {
  return University.find().sort({ name: 1 });
}
