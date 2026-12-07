import { patch } from '../lib/api.js';
import { useUserMutation } from './auth.js';

export const useUpdateProfile = () => useUserMutation((body) => patch('/users/me/profile', body));
