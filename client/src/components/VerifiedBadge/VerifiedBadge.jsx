import { useTranslation } from 'react-i18next';
import styles from './VerifiedBadge.module.css';

export default function VerifiedBadge() {
  const { t } = useTranslation();
  return (
    <span className={styles.badge}>
      <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
        <path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" strokeWidth="3" />
      </svg>
      {t('verification.badge')}
    </span>
  );
}
