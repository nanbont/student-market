import { useQuery } from '@tanstack/react-query';
import { apiRequest } from '../lib/api.js';

export function useUniversities() {
  return useQuery({
    queryKey: ['universities'],
    queryFn: async () => (await apiRequest('/universities')).universities,
    staleTime: 60 * 60 * 1000,
  });
}
