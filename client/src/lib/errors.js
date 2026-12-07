import { useTranslation } from 'react-i18next';

export function useErrorMessage() {
  const { t } = useTranslation();
  return (error) => {
    if (!error) return null;
    const details = Array.isArray(error.details) ? {} : error.details;
    return t(`errors.${error.code}`, { ...details, defaultValue: t('errors.UNKNOWN_ERROR') });
  };
}

export function applyFieldErrors(error, setError) {
  if (error?.code !== 'VALIDATION_ERROR' || !Array.isArray(error.details)) return false;
  error.details.forEach(({ field, message }) => setError(field, { message }));
  return true;
}
