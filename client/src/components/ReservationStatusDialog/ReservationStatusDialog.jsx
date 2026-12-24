import { useTranslation } from 'react-i18next';
import Dialog from '../Dialog/Dialog.jsx';
import Button from '../Button/Button.jsx';
import ButtonLink from '../ButtonLink/ButtonLink.jsx';
import styles from './ReservationStatusDialog.module.css';

export default function ReservationStatusDialog({ reservation, onClose }) {
  const { t } = useTranslation();
  const confirmed = reservation.status === 'confirmed';

  return (
    <Dialog
      title={t(confirmed ? 'reservation.confirmedTitle' : 'reservation.pendingTitle')}
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('reservation.close')}
          </Button>
          <ButtonLink to="/reservations" onClick={onClose}>
            {t('reservation.viewMine')}
          </ButtonLink>
        </>
      }
    >
      {confirmed ? (
        <p className={styles.code}>
          {t('reservation.confirmedText', { code: reservation.pickupCode })}
        </p>
      ) : (
        <p>{t('reservation.pendingText')}</p>
      )}
    </Dialog>
  );
}
