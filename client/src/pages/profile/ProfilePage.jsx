import { useState } from 'react';
import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser, useLogout } from '../../api/auth.js';
import VerifiedBadge from '../../components/VerifiedBadge/VerifiedBadge.jsx';
import LanguagePicker from '../../components/LanguagePicker/LanguagePicker.jsx';
import ThemeToggle from '../../components/ThemeToggle/ThemeToggle.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import Button from '../../components/Button/Button.jsx';
import styles from './ProfilePage.module.css';

function VerificationStatus({ user }) {
  const { t } = useTranslation();
  if (user.isVerified) return <VerifiedBadge />;
  if (user.verification.status === 'pending') {
    return <p className={styles.muted}>{t('profile.inReview')}</p>;
  }
  return <Link to="/verify">{t('profile.verify')}</Link>;
}

export default function ProfilePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const logout = useLogout();
  const [confirmLogout, setConfirmLogout] = useState(false);

  const campus = user.university.campuses.find((item) => item.id === user.campusId);

  const logOut = () =>
    logout.mutate(undefined, { onSuccess: () => navigate('/welcome', { replace: true }) });

  return (
    <>
      <section className={styles.header}>
        <div className={styles.avatar} aria-hidden="true">
          {user.name.charAt(0).toUpperCase()}
        </div>
        <h1 className={styles.name}>{user.name}</h1>
        <VerificationStatus user={user} />
        <p className={styles.muted}>
          {[user.university.name, campus?.name].filter(Boolean).join(' · ')}
        </p>
      </section>

      <section className={styles.list}>
        <LanguagePicker />
        <ThemeToggle />
        <Link to="/listings/mine" className={styles.row}>
          {t('profile.myListings')}
        </Link>
        <Link to="/bookings" className={styles.row}>
          {t('booking.viewMine')}
        </Link>
        <Link to="/reservations" className={styles.row}>
          {t('myReservations.title')}
        </Link>
        {user.isVerified && (
          <Link to="/profile/setup" className={styles.row}>
            {t('profile.editCampus')}
          </Link>
        )}
        {user.role === 'admin' && (
          <Link to="/admin/verifications" className={styles.row}>
            {t('profile.adminReviews')}
          </Link>
        )}
        <button type="button" className={styles.row} onClick={() => setConfirmLogout(true)}>
          {t('profile.logOut')}
        </button>
      </section>

      {confirmLogout && (
        <Dialog
          title={t('logout.title')}
          onClose={() => setConfirmLogout(false)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setConfirmLogout(false)}>
                {t('common.cancel')}
              </Button>
              <Button onClick={logOut} loading={logout.isPending}>
                {t('logout.confirm')}
              </Button>
            </>
          }
        >
          {t('logout.text')}
        </Dialog>
      )}
    </>
  );
}
