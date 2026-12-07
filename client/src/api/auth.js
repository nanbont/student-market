import { useMutation, useQuery, useQueryClient } from '@tanstack/react-query';
import { apiRequest, post } from '../lib/api.js';

export const currentUserKey = ['currentUser'];

async function fetchCurrentUser() {
  try {
    const { user } = await apiRequest('/auth/me');
    return user;
  } catch (error) {
    if (error.status === 401) return null;
    throw error;
  }
}

export function useCurrentUser() {
  return useQuery({
    queryKey: currentUserKey,
    queryFn: fetchCurrentUser,
    staleTime: 5 * 60 * 1000,
  });
}

export function useUserMutation(mutationFn) {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn,
    onSuccess: (data) => queryClient.setQueryData(currentUserKey, data.user),
  });
}

export const useRegister = () => useUserMutation((body) => post('/auth/register', body));

export const useLogin = () => useUserMutation((body) => post('/auth/login', body));

export function useLogout() {
  const queryClient = useQueryClient();
  return useMutation({
    mutationFn: () => post('/auth/logout'),
    onSuccess: () => {
      queryClient.clear();
      queryClient.setQueryData(currentUserKey, null);
    },
  });
}

export const useForgotPassword = () =>
  useMutation({ mutationFn: (body) => post('/auth/forgot-password', body) });

export const useResetPassword = () =>
  useMutation({ mutationFn: (body) => post('/auth/reset-password', body) });
