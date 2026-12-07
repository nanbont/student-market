import { useMutation } from '@tanstack/react-query';
import { post } from '../lib/api.js';
import { useUserMutation } from './auth.js';

export const useSendCode = () =>
  useMutation({
    mutationFn: (universityEmail) => post('/verification/email', { universityEmail }),
  });

export const useConfirmCode = () =>
  useUserMutation((code) => post('/verification/email/confirm', { code }));

export function useUploadEsnCard() {
  return useUserMutation((photo) => {
    const form = new FormData();
    form.append('photo', photo);
    return post('/verification/esncard', form);
  });
}
