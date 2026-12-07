import { useEffect, useState } from 'react';
import { useTranslation } from 'react-i18next';
import { apiRequest } from '../../lib/api.js';
import styles from './ApiStatus.module.css';

export default function ApiStatus() {
  const { t } = useTranslation();
  const [health, setHealth] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiRequest('/health')
      .then(setHealth)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className={styles.error}>{t('apiStatus.unreachable')}</p>;
  if (!health) return <p className={styles.status}>{t('apiStatus.checking')}</p>;

  return (
    <p className={styles.status}>
      {t('apiStatus.ok', { status: health.status, database: health.database })}
    </p>
  );
}
