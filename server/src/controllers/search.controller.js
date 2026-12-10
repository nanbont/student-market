import { searchListings } from '../services/search.service.js';
import {
  listSavedSearches,
  saveSearch,
  deleteSavedSearch,
} from '../services/savedSearch.service.js';

export async function search(req, res) {
  res.json(await searchListings(req.user, req.filters));
}

export async function listSaved(req, res) {
  res.json({ savedSearches: await listSavedSearches(req.user) });
}

export async function createSaved(req, res) {
  res.status(201).json({ savedSearch: await saveSearch(req.user, req.body) });
}

export async function removeSaved(req, res) {
  await deleteSavedSearch(req.user, req.params.id);
  res.status(204).end();
}
