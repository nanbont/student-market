import { useInfiniteQuery, useMutation } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';
import { paramsFromFilters } from '../lib/searchFilters.js';

export function useSearchListings(filters) {
  return useInfiniteQuery({
    queryKey: ['search', filters],
    queryFn: ({ pageParam }) =>
      apiRequest(`/listings?${paramsFromFilters(filters)}&page=${pageParam}`),
    initialPageParam: 1,
    getNextPageParam: (lastPage, pages) => (lastPage.hasMore ? pages.length + 1 : undefined),
  });
}

export const useSaveSearch = () =>
  useMutation({ mutationFn: (filters) => post('/saved-searches', filters) });
