import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import styles from './VerificationBanner.module.css';

export default function VerificationBanner({ user }) {
  const { t } = useTranslation();
  if (user.isVerified) return null;

  const inReview = user.verification.status === 'pending';

  return (
    <aside className={styles.banner}>
      {inReview ? (
        <p>{t('browseOnly.inReview')}</p>
      ) : (
        <p>
          {t('browseOnly.banner')} <Link to="/verify">{t('browseOnly.verifyNow')}</Link>
        </p>
      )}
    </aside>
  );
}
