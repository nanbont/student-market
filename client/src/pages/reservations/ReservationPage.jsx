import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import {
  useCancelReservation,
  useConfirmPickup,
  useConfirmPickupByCode,
  useConfirmReservation,
  useMyReservations,
  useReportBuyerNoShow,
  useReportSellerNoShow,
} from '../../api/reservations.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import { calendarFile, whenLabel } from '../../lib/pickupTimes.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import CodeInput from '../../components/CodeInput/CodeInput.jsx';
import PickupQr from '../../components/Flow/PickupQr.jsx';
import { Actions, InfoCard, ItemSummary, Note, StatusHero } from '../../components/Flow/Flow.jsx';
import styles from './ReservationPage.module.css';

const REFUNDED = ['canceled', 'expired', 'seller_no_show'];

function CancelDialog({ reservation, onClose, total, sellerName }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const cancel = useCancelReservation(reservation.id);
  return (
    <Dialog
      title={t('reservationFlow.cancelTitle')}
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('reservationFlow.keep')}
          </Button>
          <Button
            onClick={() => cancel.mutate(undefined, { onSuccess: onClose })}
            loading={cancel.isPending}
          >
            {t('reservationFlow.cancel')}
          </Button>
        </>
      }
    >
      <p>{t('reservationFlow.cancelText', { total, seller: sellerName })}</p>
      {cancel.isError && <Alert>{errorMessage(cancel.error)}</Alert>}
    </Dialog>
  );
}

export default function ReservationPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, isPending, error } = useMyReservations();
  const [step, setStep] = useState(null);
  const [code, setCode] = useState('');
  const [cancelling, setCancelling] = useState(false);

  const confirm = useConfirmReservation(id);
  const pickup = useConfirmPickup(id);
  const byCode = useConfirmPickupByCode(id);
  const sellerNoShow = useReportSellerNoShow(id);
  const buyerNoShow = useReportBuyerNoShow(id);
  const lastError =
    confirm.error || pickup.error || byCode.error || sellerNoShow.error || buyerNoShow.error;

  const language = i18n.resolvedLanguage;
  const money = (cents) => formatMoney(cents, language);

  const asBuyer = data?.asBuyer.find((item) => item.id === id);
  const reservation = asBuyer ?? data?.asSeller.find((item) => item.id === id);
  const role = asBuyer ? 'buyer' : 'seller';

  if (isPending || error || !reservation) {
    return (
      <Screen title={t('myReservations.title')}>
        {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
        {error && <Alert>{errorMessage(error)}</Alert>}
        {data && !reservation && <Alert>{t('reservationFlow.notFound')}</Alert>}
      </Screen>
    );
  }

  const spot = user.university.campuses
    .flatMap((campus) => campus.pickupSpots)
    .find((item) => item.id === reservation.pickupSpotId);
  const listing = reservation.listing ?? {};
  const buyerName = reservation.buyer?.name ?? '';
  const sellerName = reservation.seller?.name ?? '';
  const when = whenLabel(reservation.pickupAt, t, language);
  const pickupRows = [
    [t('reservationFlow.pickup'), when],
    ...(spot ? [[t('reservationFlow.where'), spot.name]] : []),
  ];
  const errorAlert = lastError && <Alert>{errorMessage(lastError)}</Alert>;
  const home = (
    <ButtonLink to="/" variant="secondary">
      {t('reservationFlow.home')}
    </ButtonLink>
  );

  if (role === 'buyer' && reservation.status === 'pending_seller') {
    return (
      <Screen title={t('myReservations.title')} backTo="/reservations">
        <StatusHero tone="pending" title={t('reservationFlow.waitingTitle')}>
          {t('reservationFlow.waitingText', { seller: sellerName })}
        </StatusHero>
        <InfoCard rows={[...pickupRows, [t('reservationFlow.seller'), sellerName]]} />
        <Note tone="success">
          {t('reservationFlow.heldNote', { total: money(reservation.totalCents) })}
        </Note>
        <Actions>
          <Button variant="ghost" onClick={() => setCancelling(true)}>
            {t('reservationFlow.cancel')}
          </Button>
        </Actions>
        {cancelling && (
          <CancelDialog
            reservation={reservation}
            total={money(reservation.totalCents)}
            sellerName={sellerName}
            onClose={() => setCancelling(false)}
          />
        )}
      </Screen>
    );
  }

  if (role === 'buyer' && reservation.status === 'confirmed' && step === 'pickup') {
    return (
      <Screen title={t('reservationFlow.pickupTitle')}>
        <ItemSummary
          photo={listing.photos?.[0]}
          title={listing.title}
          meta={`${when}${spot ? ` · ${spot.name}` : ''}`}
        />
        <h2 className={styles.question}>{t('reservationFlow.question')}</h2>
        <Actions>
          <Button
            onClick={() => pickup.mutate(undefined, { onSuccess: () => setStep(null) })}
            loading={pickup.isPending}
          >
            {t('reservationFlow.yesPickup')}
          </Button>
          <Button
            variant="secondary"
            onClick={() => sellerNoShow.mutate(undefined, { onSuccess: () => setStep(null) })}
            loading={sellerNoShow.isPending}
          >
            {t('reservationFlow.sellerNoShow')}
          </Button>
        </Actions>
        {errorAlert}
        <Note tone="success">{t('reservationFlow.noShowRefund')}</Note>
      </Screen>
    );
  }

  if (role === 'buyer' && reservation.status === 'confirmed') {
    return (
      <Screen title={t('myReservations.title')} backTo="/reservations">
        <StatusHero title={t('reservationFlow.reservedTitle')} />
        <InfoCard rows={[...pickupRows, [t('reservationFlow.seller'), sellerName]]} />
        <PickupQr
          code={reservation.pickupCode}
          label={t('reservationFlow.qrLabel', { code: reservation.pickupCode })}
        />
        <p className={styles.center}>
          {t('reservationFlow.showCode', { code: reservation.pickupCode })}
        </p>
        <Actions>
          <Button onClick={() => setStep('pickup')}>{t('reservationFlow.atPickup')}</Button>
          <Button
            variant="secondary"
            onClick={() =>
              calendarFile({
                title: t('reservationFlow.calendarTitle', { item: listing.title }),
                start: reservation.pickupAt,
                location: spot?.name,
              })
            }
          >
            {t('reservationFlow.addToCalendar')}
          </Button>
          <Button variant="ghost" onClick={() => setCancelling(true)}>
            {t('reservationFlow.cancel')}
          </Button>
        </Actions>
        {cancelling && (
          <CancelDialog
            reservation={reservation}
            total={money(reservation.totalCents)}
            sellerName={sellerName}
            onClose={() => setCancelling(false)}
          />
        )}
      </Screen>
    );
  }

  if (role === 'seller' && reservation.status === 'pending_seller') {
    return (
      <Screen title={t('reservationFlow.newTitle')} backTo="/reservations">
        <ItemSummary
          photo={listing.photos?.[0]}
          title={listing.title}
          meta={t('reservationFlow.paidHeld', { price: money(reservation.priceCents) })}
        />
        <InfoCard rows={[[t('reservationFlow.buyer'), buyerName], ...pickupRows]} />
        <Note>{t('reservationFlow.confirmWindow', { buyer: buyerName })}</Note>
        {errorAlert}
        <Actions>
          <Button onClick={() => confirm.mutate()} loading={confirm.isPending}>
            {t('reservationFlow.confirmTime')}
          </Button>
          <Button variant="ghost" onClick={() => setCancelling(true)}>
            {t('reservationFlow.decline')}
          </Button>
        </Actions>
        {cancelling && (
          <CancelDialog
            reservation={reservation}
            total={money(reservation.totalCents)}
            sellerName={buyerName}
            onClose={() => setCancelling(false)}
          />
        )}
      </Screen>
    );
  }

  if (role === 'seller' && reservation.status === 'confirmed') {
    return (
      <Screen title={t('reservationFlow.codeTitle')} backTo="/reservations">
        <h2 className={styles.question}>{t('reservationFlow.enterCode', { buyer: buyerName })}</h2>
        <p className={styles.muted}>
          {t('reservationFlow.codeText', { buyer: buyerName, item: listing.title })}
        </p>
        <InfoCard rows={[[t('reservationFlow.buyer'), buyerName], ...pickupRows]} />
        <CodeInput
          value={code}
          onChange={setCode}
          length={4}
          label={t('reservationFlow.codeLabel')}
          invalid={Boolean(byCode.error)}
        />
        {errorAlert}
        <Actions>
          <Button
            onClick={() => byCode.mutate(code)}
            loading={byCode.isPending}
            disabled={code.length !== 4}
          >
            {t('reservationFlow.confirmCode')}
          </Button>
          <Button
            variant="ghost"
            onClick={() => buyerNoShow.mutate()}
            loading={buyerNoShow.isPending}
          >
            {t('reservationFlow.buyerNoShow')}
          </Button>
        </Actions>
      </Screen>
    );
  }

  if (reservation.status === 'picked_up') {
    return (
      <Screen title={t('myReservations.title')} backTo="/reservations">
        <StatusHero title={t('reservationFlow.pickedUpTitle')}>
          {role === 'buyer'
            ? t('reservationFlow.sentTo', {
                price: money(reservation.priceCents),
                seller: sellerName,
              })
            : t('reservationFlow.onItsWay', { price: money(reservation.priceCents) })}
        </StatusHero>
        <Actions>{home}</Actions>
      </Screen>
    );
  }

  if (role === 'buyer' && REFUNDED.includes(reservation.status)) {
    return (
      <Screen title={t('myReservations.title')} backTo="/reservations">
        <StatusHero tone="money" title={t('reservationFlow.refundTitle')}>
          {t(`reservationFlow.refundText.${reservation.status}`, {
            total: money(reservation.totalCents),
          })}
        </StatusHero>
        <InfoCard rows={[[t('reservationFlow.refund'), money(reservation.totalCents)]]} />
        {reservation.status === 'seller_no_show' && (
          <Note>{t('reservationFlow.sellerWarned')}</Note>
        )}
        <Actions>
          <Button onClick={() => navigate(`/search?type=${listing.type ?? ''}`)}>
            {t('reservationFlow.similar')}
          </Button>
          {home}
        </Actions>
      </Screen>
    );
  }

  if (reservation.status === 'buyer_no_show') {
    return (
      <Screen title={t('myReservations.title')} backTo="/reservations">
        <StatusHero tone="warning" title={t(`reservationFlow.buyerNoShowTitle.${role}`)}>
          {t(`reservationFlow.buyerNoShowText.${role}`, { buyer: buyerName })}
        </StatusHero>
        <Note tone="warning">{t('reservationFlow.buyerWarned')}</Note>
        <Actions>
          {role === 'seller' && (
            <ButtonLink to={`/listings/${listing.id}`}>
              {t('reservationFlow.seeListing')}
            </ButtonLink>
          )}
          {home}
        </Actions>
      </Screen>
    );
  }

  return (
    <Screen title={t('myReservations.title')} backTo="/reservations">
      <StatusHero tone="error" title={t('reservationFlow.cancelledTitle')}>
        {t('reservationFlow.cancelledText', { buyer: buyerName })}
      </StatusHero>
      <Actions>{home}</Actions>
    </Screen>
  );
}
