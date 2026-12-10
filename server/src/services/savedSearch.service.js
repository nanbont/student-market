import { SavedSearch } from '../models/SavedSearch.js';
import { AppError } from '../utils/AppError.js';

export const MAX_SAVED_SEARCHES = 20;

export function listSavedSearches(user) {
  return SavedSearch.find({ user: user._id }).sort({ createdAt: -1 });
}

export async function saveSearch(user, filters) {
  if ((await SavedSearch.countDocuments({ user: user._id })) >= MAX_SAVED_SEARCHES) {
    throw new AppError(400, 'TOO_MANY_SAVED_SEARCHES', 'Delete a saved search first', {
      max: MAX_SAVED_SEARCHES,
    });
  }
  return SavedSearch.create({ user: user._id, filters });
}

export async function deleteSavedSearch(user, id) {
  const { deletedCount } = await SavedSearch.deleteOne({ _id: id, user: user._id });
  if (!deletedCount) throw new AppError(404, 'SAVED_SEARCH_NOT_FOUND', 'Saved search not found');
}
