import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';
import { paramsFromFilters } from '../lib/searchFilters.js';

export function useSearchListings(filters) {
  return useQuery({
    queryKey: ['search', filters],
    queryFn: () => apiRequest(`/listings?${paramsFromFilters(filters)}`),
    placeholderData: (previous) => previous,
  });
}

const savedSearchesKey = ['savedSearches'];

export function useSaveSearch() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: (filters) => post('/saved-searches', filters),
    onSuccess: () => queryClient.invalidateQueries({ queryKey: savedSearchesKey }),
  });
}
