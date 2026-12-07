import { Navigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import Screen from '../../components/Screen/Screen.jsx';
import StatusIcon from '../../components/StatusIcon/StatusIcon.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import VerifiedBadge from '../../components/VerifiedBadge/VerifiedBadge.jsx';
import styles from './verify.module.css';

export default function VerifiedPage() {
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();

  if (!user.isVerified) return <Navigate to="/verify" replace />;

  return (
    <Screen backTo={false}>
      <div className={styles.center}>
        <StatusIcon type="success" />
        <h1 className={styles.heading}>{t('verified.title')}</h1>
        <p className={styles.muted}>{t('verified.text')}</p>
        <VerifiedBadge />
        <div className={styles.actions}>
          <ButtonLink to="/profile/setup">{t('verified.setUpProfile')}</ButtonLink>
        </div>
      </div>
    </Screen>
  );
}
