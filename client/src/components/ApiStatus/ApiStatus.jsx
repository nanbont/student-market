import { useQuery } from '@tanstack/react-query';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../../lib/api.js';
import styles from './ApiStatus.module.css';

export default function ApiStatus() {
  const { t } = useTranslation();
  const { data: health, isError } = useQuery({
    queryKey: ['health'],
    queryFn: () => apiRequest('/health'),
  });

  if (isError) return <p className={styles.error}>{t('apiStatus.unreachable')}</p>;
  if (!health) return <p className={styles.status}>{t('apiStatus.checking')}</p>;

  return (
    <p className={styles.status}>
      {t('apiStatus.ok', { status: health.status, database: health.database })}
    </p>
  );
}
