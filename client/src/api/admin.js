import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';

const pendingKey = ['admin', 'verifications'];

export function usePendingVerifications() {
  return useQuery({
    queryKey: pendingKey,
    queryFn: async () => (await apiRequest('/admin/verifications')).verifications,
  });
}

function useReviewMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: () => queryClient.invalidateQueries({ queryKey: pendingKey }),
  });
}

export const useApproveEsnCard = () =>
  useReviewMutation((userId) => post(`/admin/verifications/${userId}/approve`));

export const useRejectEsnCard = () =>
  useReviewMutation(({ userId, reason }) =>
    post(`/admin/verifications/${userId}/reject`, { reason }),
  );
