import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  useMyReservations,
  useConfirmReservation,
  useCancelReservation,
  useConfirmPickup,
  useConfirmPickupByCode,
  useReportSellerNoShow,
  useReportBuyerNoShow,
} from '../../api/reservations.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import Button from '../../components/Button/Button.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './MyReservationsPage.module.css';

function ReservationRow({ reservation, role }) {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const [code, setCode] = useState('');
  const confirm = useConfirmReservation(reservation.id);
  const cancel = useCancelReservation(reservation.id);
  const confirmPickup = useConfirmPickup(reservation.id);
  const confirmByCode = useConfirmPickupByCode(reservation.id);
  const sellerNoShow = useReportSellerNoShow(reservation.id);
  const buyerNoShow = useReportBuyerNoShow(reservation.id);

  const pending =
    confirm.isPending ||
    cancel.isPending ||
    confirmPickup.isPending ||
    confirmByCode.isPending ||
    sellerNoShow.isPending ||
    buyerNoShow.isPending;
  const lastError =
    confirm.error ||
    cancel.error ||
    confirmPickup.error ||
    confirmByCode.error ||
    sellerNoShow.error ||
    buyerNoShow.error;

  const pickupDate = new Date(reservation.pickupAt).toLocaleString(i18n.resolvedLanguage, {
    dateStyle: 'medium',
    timeStyle: 'short',
  });

  return (
    <li className={styles.row}>
      <Link to={`/listings/${reservation.listing.id}`} className={styles.title}>
        {reservation.listing.title}
      </Link>
      <p className={styles.meta}>
        {t(`reservation.status.${reservation.status}`)} ·{' '}
        {t('myReservations.pickupAt', { date: pickupDate })}
      </p>
      {reservation.priceCents > 0 && (
        <p className={styles.meta}>{formatMoney(reservation.totalCents, i18n.resolvedLanguage)}</p>
      )}

      {role === 'seller' && reservation.status === 'pending_seller' && (
        <Button onClick={() => confirm.mutate()} loading={confirm.isPending}>
          {t('reservation.confirmSellerAction')}
        </Button>
      )}

      {role === 'buyer' && reservation.status === 'confirmed' && (
        <p className={styles.code}>
          {t('reservation.confirmedText', { code: reservation.pickupCode })}
        </p>
      )}

      {reservation.status === 'confirmed' && (
        <div className={styles.actions}>
          {role === 'buyer' && (
            <>
              <Button onClick={() => confirmPickup.mutate()} loading={confirmPickup.isPending}>
                {t('reservation.confirmPickupAction')}
              </Button>
              <Button
                variant="secondary"
                onClick={() => sellerNoShow.mutate()}
                loading={sellerNoShow.isPending}
              >
                {t('reservation.sellerNoShowAction')}
              </Button>
            </>
          )}
          {role === 'seller' && (
            <>
              <form
                className={styles.codeForm}
                onSubmit={(event) => {
                  event.preventDefault();
                  confirmByCode.mutate(code);
                }}
              >
                <TextField
                  label={t('reservation.enterCode')}
                  value={code}
                  onChange={(event) => setCode(event.target.value)}
                  inputMode="numeric"
                  maxLength={4}
                />
                <Button type="submit" loading={confirmByCode.isPending}>
                  {t('reservation.confirmPickupAction')}
                </Button>
              </form>
              <Button
                variant="secondary"
                onClick={() => buyerNoShow.mutate()}
                loading={buyerNoShow.isPending}
              >
                {t('reservation.buyerNoShowAction')}
              </Button>
            </>
          )}
        </div>
      )}

      {['pending_seller', 'confirmed'].includes(reservation.status) && (
        <Button
          variant="ghost"
          disabled={pending}
          onClick={() => {
            if (window.confirm(t('reserve.cancelConfirm'))) cancel.mutate(undefined);
          }}
        >
          {t('reserve.cancelAction')}
        </Button>
      )}

      {lastError && <Alert>{errorMessage(lastError)}</Alert>}
    </li>
  );
}

function Section({ title, reservations, role }) {
  if (reservations.length === 0) return null;
  return (
    <section>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <ul className={styles.list}>
        {reservations.map((reservation) => (
          <ReservationRow key={reservation.id} reservation={reservation} role={role} />
        ))}
      </ul>
    </section>
  );
}

export default function MyReservationsPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data, isPending, error } = useMyReservations();

  const empty = data && data.asBuyer.length === 0 && data.asSeller.length === 0;

  return (
    <>
      <PageHeader title={t('myReservations.title')} />
      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {empty && <p className={styles.muted}>{t('myReservations.empty')}</p>}
      {data && (
        <>
          <Section title={t('myReservations.buying')} reservations={data.asBuyer} role="buyer" />
          <Section title={t('myReservations.selling')} reservations={data.asSeller} role="seller" />
        </>
      )}
    </>
  );
}
