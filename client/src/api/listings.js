import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, patch, post } from '../lib/api.js';

const listingKey = (id) => ['listings', id];
const myListingsKey = ['listings', 'mine'];

export function useMyListings() {
  return useQuery({
    queryKey: myListingsKey,
    queryFn: async () => (await apiRequest('/listings/mine')).listings,
  });
}

export function useListing(id) {
  return useQuery({
    queryKey: listingKey(id),
    queryFn: async () => (await apiRequest(`/listings/${id}`)).listing,
  });
}

function useListingMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => {
      if (data?.listing) queryClient.setQueryData(listingKey(data.listing.id), data.listing);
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
