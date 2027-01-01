import { useTranslation } from 'react-i18next';
import styles from './VerifiedBadge.module.css';

export function VerifiedIcon({ size = 16, label }) {
  return (
    <svg
      className={styles.icon}
      width={size}
      height={size}
      viewBox="0 0 24 24"
      role={label ? 'img' : undefined}
      aria-label={label}
      aria-hidden={label ? undefined : true}
    >
      <path
        d="M12 2.5 14.4 4l2.8-.2 1.2 2.6 2.5 1.3-.2 2.8L22 12.9l-1.5 2.3.2 2.8-2.6 1.2-1.3 2.5-2.8-.2L12 23l-2.3-1.5-2.8.2-1.2-2.6-2.5-1.3.2-2.8L2 12.9l1.5-2.3-.2-2.8 2.6-1.2L7.2 4.1l2.8.2z"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinejoin="round"
      />
      <path
        d="m8 12.7 2.7 2.6L16 9.8"
        fill="none"
        stroke="currentColor"
        strokeWidth="2.2"
        strokeLinecap="round"
        strokeLinejoin="round"
      />
    </svg>
  );
}

export default function VerifiedBadge({ overlay = false }) {
  const { t } = useTranslation();
  return (
    <span className={`${styles.badge} ${overlay ? styles.overlay : ''}`}>
      <VerifiedIcon size={14} />
      {t('verification.badge')}
    </span>
  );
}
