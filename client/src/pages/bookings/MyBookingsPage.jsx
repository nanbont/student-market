import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { Link } from 'react-router';
import {
  useMyBookings,
  useAcceptBooking,
  useDeclineBooking,
  usePayBooking,
  useMoveOutCheck,
} from '../../api/bookings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import Button from '../../components/Button/Button.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './MyBookingsPage.module.css';

function MoveOutForm({ booking, onDone }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const [ok, setOk] = useState(true);
  const [note, setNote] = useState('');
  const [keep, setKeep] = useState('');
  const moveOut = useMoveOutCheck(booking.id);

  const submit = (event) => {
    event.preventDefault();
    moveOut.mutate(
      {
        ok,
        note: note || undefined,
        depositKeptCents: ok ? 0 : Math.round(Number(keep || 0) * 100),
      },
      { onSuccess: onDone },
    );
  };

  return (
    <form className={styles.moveOutForm} onSubmit={submit}>
      <p className={styles.sectionTitle}>{t('booking.moveOutTitle')}</p>
      <label className={styles.radioRow}>
        <input type="radio" checked={ok} onChange={() => setOk(true)} />
        {t('booking.moveOutOk')}
      </label>
      <label className={styles.radioRow}>
        <input type="radio" checked={!ok} onChange={() => setOk(false)} />
        {t('booking.moveOutProblem')}
      </label>
      {!ok && (
        <TextField
          type="number"
          min="0"
          step="0.01"
          label={t('booking.depositKeptLabel')}
          value={keep}
          onChange={(event) => setKeep(event.target.value)}
        />
      )}
      <TextField
        label={t('booking.moveOutNote')}
        value={note}
        onChange={(event) => setNote(event.target.value)}
      />
      <Button type="submit" loading={moveOut.isPending}>
        {t('booking.submitCheck')}
      </Button>
      {moveOut.isError && <Alert>{errorMessage(moveOut.error)}</Alert>}
    </form>
  );
}

function BookingRow({ booking, role }) {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const [checking, setChecking] = useState(false);
  const accept = useAcceptBooking(booking.id);
  const decline = useDeclineBooking(booking.id);
  const pay = usePayBooking(booking.id);

  const lastError = accept.error || decline.error || pay.error;
  const date = (value) =>
    new Date(value).toLocaleDateString(i18n.resolvedLanguage, { dateStyle: 'medium' });

  return (
    <li className={styles.row}>
      <Link to={`/listings/${booking.listing.id}`} className={styles.title}>
        {booking.listing.title}
      </Link>
      <p className={styles.meta}>
        {t(`booking.status.${booking.status}`)} · {date(booking.startDate)} –{' '}
        {date(booking.endDate)}
      </p>
      <p className={styles.meta}>
        {formatMoney(booking.rentCents + booking.feeCents, i18n.resolvedLanguage)}
        {booking.depositCents > 0 &&
          ` + ${formatMoney(booking.depositCents, i18n.resolvedLanguage)} deposit`}
      </p>

      {role === 'owner' && booking.status === 'pending_owner' && (
        <div className={styles.actions}>
          <Button onClick={() => accept.mutate()} loading={accept.isPending}>
            {t('booking.acceptAction')}
          </Button>
          <Button variant="secondary" onClick={() => decline.mutate()} loading={decline.isPending}>
            {t('booking.declineAction')}
          </Button>
        </div>
      )}

      {role === 'student' && booking.status === 'accepted' && (
        <Button onClick={() => pay.mutate()} loading={pay.isPending}>
          {t('booking.payAction')}
        </Button>
      )}

      {role === 'owner' && booking.status === 'active' && !checking && (
        <Button variant="secondary" onClick={() => setChecking(true)}>
          {t('booking.moveOutTitle')}
        </Button>
      )}
      {role === 'owner' && booking.status === 'active' && checking && (
        <MoveOutForm booking={booking} onDone={() => setChecking(false)} />
      )}

      {booking.status === 'completed' && (
        <p className={styles.meta}>
          {booking.moveOut.ok || booking.moveOut.depositKeptCents === 0
            ? t('booking.depositReturned')
            : t('booking.depositKept', {
                amount: formatMoney(booking.moveOut.depositKeptCents, i18n.resolvedLanguage),
                note: booking.moveOut.note,
              })}
        </p>
      )}

      {lastError && <Alert>{errorMessage(lastError)}</Alert>}
    </li>
  );
}

function Section({ title, bookings, role }) {
  if (bookings.length === 0) return null;
  return (
    <section>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <ul className={styles.list}>
        {bookings.map((booking) => (
          <BookingRow key={booking.id} booking={booking} role={role} />
        ))}
      </ul>
    </section>
  );
}

export default function MyBookingsPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data, isPending, error } = useMyBookings();

  const empty = data && data.asStudent.length === 0 && data.asOwner.length === 0;

  return (
    <>
      <PageHeader title={t('booking.viewMine')} />
      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {empty && <p className={styles.muted}>{t('myBookings.empty')}</p>}
      {data && (
        <>
          <Section title={t('myBookings.buying')} bookings={data.asStudent} role="student" />
          <Section title={t('myBookings.selling')} bookings={data.asOwner} role="owner" />
        </>
      )}
    </>
  );
}
