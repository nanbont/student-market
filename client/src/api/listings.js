import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, patch, post } from '../lib/api.js';

const listingKey = (id) => ['listings', id];
const draftListingKey = (id) => ['listings', 'draft', id];
const myListingsKey = ['listings', 'mine'];

export function useMyListings() {
  return useQuery({
    queryKey: myListingsKey,
    queryFn: async () => (await apiRequest('/listings/mine')).listings,
  });
}

// For the item page: always fetched fresh from the server, so owner is populated.
export function useListing(id) {
  return useQuery({
    queryKey: listingKey(id),
    queryFn: async () => (await apiRequest(`/listings/${id}`)).listing,
  });
}

// For the sell flow: the draft as returned by the mutation, with owner as an id.
// Kept separate from useListing so the item page never renders this unpopulated shape.
export function useDraftListing(id) {
  return useQuery({
    queryKey: draftListingKey(id),
    queryFn: async () => (await apiRequest(`/listings/${id}`)).listing,
  });
}

function useListingMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      if (data?.listing) {
        queryClient.setQueryData(draftListingKey(data.listing.id), data.listing);
        queryClient.invalidateQueries({ queryKey: listingKey(data.listing.id) });
      }
      queryClient.invalidateQueries({ queryKey: myListingsKey });
    },
  });
}

export const useCreateListing = () => useListingMutation((type) => post('/listings', { type }));

export const useUpdateListing = (id) =>
  useListingMutation((changes) => patch(`/listings/${id}`, changes));

export function useUploadPhotos(id) {
  return useListingMutation((files) => {
    const form = new FormData();
    files.forEach((file) => form.append('photos', file));
    return post(`/listings/${id}/photos`, form);
  });
}

export const useDeletePhoto = (id) =>
  useListingMutation((photoId) =>
    apiRequest(`/listings/${id}/photos/${photoId}`, { method: 'DELETE' }),
  );

export const usePublishListings = () =>
  useListingMutation((ids) => post('/listings/publish', { ids }));

export const useDeleteListing = () =>
  useListingMutation((id) => apiRequest(`/listings/${id}`, { method: 'DELETE' }));
