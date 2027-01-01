import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import {
  useAcceptBooking,
  useDeclineBooking,
  useMoveOutCheck,
  useMyBookings,
  usePayBooking,
} from '../../api/bookings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney, parseEuros, SERVICE_FEE_PERCENT } from '../../lib/money.js';
import { calendarFile } from '../../lib/pickupTimes.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import RangeCalendar from '../../components/RangeCalendar/RangeCalendar.jsx';
import {
  Actions,
  InfoCard,
  ItemSummary,
  Label,
  Note,
  RadioCard,
  StatusHero,
} from '../../components/Flow/Flow.jsx';
import styles from '../reservations/ReservationPage.module.css';

function MoveOutCheck({ booking, studentName, date }) {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const moveOut = useMoveOutCheck(booking.id);
  const [ok, setOk] = useState(true);
  const [kept, setKept] = useState('');
  const [note, setNote] = useState('');
  const keptCents = parseEuros(kept);
  const invalid = !ok && (!keptCents || keptCents > booking.depositCents || !note.trim());

  return (
    <Screen title={t('bookingFlow.moveOutTitle')} backTo="/bookings">
      <InfoCard
        rows={[
          [t('bookingFlow.student'), studentName],
          [t('bookingFlow.moveOut'), date(booking.endDate)],
        ]}
      />
      <h2 className={styles.question}>{t('bookingFlow.moveOutQuestion')}</h2>
      <RadioCard
        name="move-out"
        checked={ok}
        onChange={() => setOk(true)}
        title={t('bookingFlow.allFine')}
        text={t('bookingFlow.allFineText', { student: studentName })}
      />
      <RadioCard
        name="move-out"
        checked={!ok}
        onChange={() => setOk(false)}
        title={t('bookingFlow.problem')}
        text={t('bookingFlow.problemText')}
      />
      {!ok && (
        <>
          <TextField
            label={t('bookingFlow.keptLabel', {
              max: formatMoney(booking.depositCents, i18n.resolvedLanguage),
            })}
            value={kept}
            onChange={(event) => setKept(event.target.value)}
            inputMode="decimal"
          />
          <TextField
            label={t('bookingFlow.noteLabel')}
            value={note}
            onChange={(event) => setNote(event.target.value)}
          />
        </>
      )}
      {moveOut.isError && <Alert>{errorMessage(moveOut.error)}</Alert>}
      <Actions>
        <Button
          disabled={invalid}
          loading={moveOut.isPending}
          onClick={() =>
            moveOut.mutate({
              ok,
              note: ok ? undefined : note.trim(),
              depositKeptCents: ok ? 0 : keptCents,
            })
          }
        >
          {t('bookingFlow.confirm')}
        </Button>
      </Actions>
    </Screen>
  );
}

export default function BookingPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data, isPending, error } = useMyBookings();
  const accept = useAcceptBooking(id);
  const decline = useDeclineBooking(id);
  const pay = usePayBooking(id);
  const language = i18n.resolvedLanguage;
  const money = (cents) => formatMoney(cents, language);
  const date = (value) => new Date(value).toLocaleDateString(language, { dateStyle: 'medium' });

  const asStudent = data?.asStudent.find((item) => item.id === id);
  const booking = asStudent ?? data?.asOwner.find((item) => item.id === id);
  const role = asStudent ? 'student' : 'owner';

  if (isPending || error || !booking) {
    return (
      <Screen title={t('bookingFlow.title')}>
        {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
        {error && <Alert>{errorMessage(error)}</Alert>}
        {data && !booking && <Alert>{t('bookingFlow.notFound')}</Alert>}
      </Screen>
    );
  }

  const listing = booking.listing ?? {};
  const studentName = booking.student?.name ?? '';
  const ownerName = booking.owner?.name ?? '';
  const dates = `${date(booking.startDate)} – ${date(booking.endDate)}`;
  const rentLabel =
    listing.type === 'rent' ? t('bookingFlow.rentTotal') : t('bookingFlow.firstMonth');
  const lastError = accept.error || decline.error || pay.error;
  const errorAlert = lastError && <Alert>{errorMessage(lastError)}</Alert>;
  const summary = (badge) => (
    <ItemSummary
      photo={listing.photos?.[0]}
      title={listing.title}
      meta={`${dates} · ${money(booking.rentCents)}`}
      badge={badge}
    />
  );
  const home = (
    <ButtonLink to="/" variant="secondary">
      {t('reservationFlow.home')}
    </ButtonLink>
  );

  if (role === 'student' && booking.status === 'pending_owner') {
    return (
      <Screen title={t('bookingFlow.title')} backTo="/bookings">
        <StatusHero tone="pending" title={t('bookingFlow.sentTitle')}>
          {t('bookingFlow.sentText', { owner: ownerName })}
        </StatusHero>
        {summary(t('bookingFlow.waiting'))}
        <Actions>{home}</Actions>
      </Screen>
    );
  }

  if (role === 'student' && booking.status === 'accepted') {
    const total = booking.rentCents + booking.feeCents + booking.depositCents;
    return (
      <Screen title={t('payment.title')} backTo="/bookings">
        <InfoCard
          rows={[
            [rentLabel, money(booking.rentCents)],
            ...(booking.depositCents > 0
              ? [[t('bookingFlow.depositHeld'), money(booking.depositCents)]]
              : []),
            [t('bookingFlow.fee', { percent: SERVICE_FEE_PERCENT }), money(booking.feeCents)],
          ]}
          total={[t('payment.total'), money(total)]}
        />
        <Label>{t('payment.payWith')}</Label>
        <RadioCard
          name="method"
          checked
          onChange={() => {}}
          title={t('payment.testCard')}
          text={t('payment.testCardText')}
        />
        <Note tone="success">{t('bookingFlow.depositNote')}</Note>
        {errorAlert}
        <Actions>
          <Button onClick={() => pay.mutate()} loading={pay.isPending}>
            {t('payment.pay', { amount: money(total) })}
          </Button>
        </Actions>
      </Screen>
    );
  }

  if (role === 'owner' && booking.status === 'pending_owner') {
    return (
      <Screen title={t('bookingFlow.newTitle')} backTo="/bookings">
        <InfoCard
          rows={[
            [t('bookingFlow.student'), studentName],
            [t('bookingFlow.room'), listing.title],
            [t('bookingFlow.dates'), dates],
            [rentLabel, money(booking.rentCents)],
          ]}
        />
        {booking.message && (
          <>
            <Label>{t('bookingFlow.messageFrom', { student: studentName })}</Label>
            <p className={styles.bubble}>{booking.message}</p>
          </>
        )}
        <Note tone="warning">{t('bookingFlow.answerWindow')}</Note>
        {errorAlert}
        <div className={styles.split}>
          <Button variant="secondary" onClick={() => decline.mutate()} loading={decline.isPending}>
            {t('bookingFlow.decline')}
          </Button>
          <Button onClick={() => accept.mutate()} loading={accept.isPending}>
            {t('bookingFlow.accept')}
          </Button>
        </div>
      </Screen>
    );
  }

  if (role === 'owner' && booking.status === 'accepted') {
    return (
      <Screen title={t('bookingFlow.title')} backTo="/bookings">
        <StatusHero tone="pending" title={t('bookingFlow.waitingPayTitle')}>
          {t('bookingFlow.waitingPayText', { student: studentName })}
        </StatusHero>
        {summary()}
        <Actions>{home}</Actions>
      </Screen>
    );
  }

  if (role === 'owner' && booking.status === 'active') {
    return <MoveOutCheck booking={booking} studentName={studentName} date={date} />;
  }

  if (booking.status === 'active') {
    return (
      <Screen title={t('bookingFlow.title')} backTo="/bookings">
        <StatusHero title={t('bookingFlow.confirmedTitle')} />
        <RangeCalendar
          start={new Date(booking.startDate)}
          end={new Date(booking.endDate)}
          onChange={() => {}}
          readOnly
        />
        <InfoCard
          rows={[
            [t('bookingFlow.moveIn'), date(booking.startDate)],
            [t('bookingFlow.moveOut'), date(booking.endDate)],
          ]}
        />
        <p className={styles.center}>{t('bookingFlow.blocked')}</p>
        <Actions>
          <Button
            variant="secondary"
            onClick={() =>
              calendarFile({
                title: t('bookingFlow.calendarTitle', { room: listing.title }),
                start: booking.startDate,
                minutes: 60,
              })
            }
          >
            {t('reservationFlow.addToCalendar')}
          </Button>
        </Actions>
      </Screen>
    );
  }

  if (booking.status === 'completed') {
    const keptCents = booking.moveOut?.depositKeptCents ?? 0;
    return (
      <Screen title={t('bookingFlow.title')} backTo="/bookings">
        {keptCents === 0 ? (
          <StatusHero title={t('bookingFlow.returnedTitle')}>
            {t(`bookingFlow.returnedText.${role}`, { amount: money(booking.depositCents) })}
          </StatusHero>
        ) : (
          <>
            <StatusHero tone="warning" title={t('bookingFlow.problemTitle')}>
              {booking.moveOut?.note}
            </StatusHero>
            <InfoCard
              rows={[
                [t('bookingFlow.depositHeld'), money(booking.depositCents)],
                [t('bookingFlow.used'), `– ${money(keptCents)}`],
              ]}
              total={[t(`bookingFlow.returnedTo.${role}`), money(booking.depositCents - keptCents)]}
            />
          </>
        )}
        <Actions>{home}</Actions>
      </Screen>
    );
  }

  return (
    <Screen title={t('bookingFlow.title')} backTo="/bookings">
      <StatusHero tone="error" title={t(`bookingFlow.notAcceptedTitle.${role}`)}>
        {t(`bookingFlow.notAcceptedText.${role}`, { owner: ownerName, student: studentName })}
      </StatusHero>
      <Actions>
        {role === 'student' && (
          <Button onClick={() => navigate(`/search?type=${listing.type ?? 'sublet'}`)}>
            {t('bookingFlow.similar')}
          </Button>
        )}
        {home}
      </Actions>
    </Screen>
  );
}
