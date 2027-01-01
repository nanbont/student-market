import { Navigate, useLocation, useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useListing } from '../../api/listings.js';
import { useReserveListing } from '../../api/reservations.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney, serviceFeeCents, SERVICE_FEE_PERCENT } from '../../lib/money.js';
import { whenLabel } from '../../lib/pickupTimes.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { Actions, InfoCard, Label, Note, RadioCard } from '../../components/Flow/Flow.jsx';

export default function PaymentPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { state } = useLocation();
  const { data: listing } = useListing(id);
  const reserve = useReserveListing(id);
  const language = i18n.resolvedLanguage;
  const money = (cents) => formatMoney(cents, language);

  if (!state?.pickupAt) return <Navigate to={`/listings/${id}/reserve`} replace />;

  const price = listing?.type === 'giveaway' ? 0 : (listing?.priceCents ?? 0);
  const fee = serviceFeeCents(price);
  const total = price + fee;

  const pay = () =>
    reserve.mutate(state.pickupAt, {
      onSuccess: ({ reservation }) =>
        navigate(`/reservations/${reservation.id}`, { replace: true }),
    });

  return (
    <Screen title={total > 0 ? t('payment.title') : t('payment.confirmTitle')}>
      {listing && (
        <InfoCard
          rows={[
            [listing.title, money(price)],
            [t('payment.fee', { percent: SERVICE_FEE_PERCENT }), money(fee)],
            [t('payment.pickup'), whenLabel(state.pickupAt, t, language)],
          ]}
          total={[t('payment.total'), money(total)]}
        />
      )}

      {total > 0 && (
        <>
          <Label>{t('payment.payWith')}</Label>
          <RadioCard
            name="method"
            checked
            onChange={() => {}}
            title={t('payment.testCard')}
            text={t('payment.testCardText')}
          />
        </>
      )}

      <Note tone="success">{t('payment.feeNote', { percent: SERVICE_FEE_PERCENT })}</Note>
      {reserve.isError && <Alert>{errorMessage(reserve.error)}</Alert>}

      <Actions>
        <Button onClick={pay} loading={reserve.isPending} disabled={!listing}>
          {total > 0 ? t('payment.pay', { amount: money(total) }) : t('payment.reserveFree')}
        </Button>
      </Actions>
    </Screen>
  );
}
