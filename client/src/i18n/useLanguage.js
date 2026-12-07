import { useEffect } from 'react';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../api/auth.js';
import { useUpdateProfile } from '../api/users.js';

export function useLanguage() {
  const { i18n } = useTranslation();
  const { data: user } = useCurrentUser();
  const updateProfile = useUpdateProfile();

  const changeLanguage = (code) => {
    i18n.changeLanguage(code);
    if (user) updateProfile.mutate({ language: code });
  };

  return { language: i18n.resolvedLanguage, changeLanguage };
}

export function useUserLanguageSync(user) {
  const { i18n } = useTranslation();
  const savedLanguage = user?.profile?.language;

  useEffect(() => {
    if (savedLanguage) i18n.changeLanguage(savedLanguage);
  }, [savedLanguage, i18n]);
}
