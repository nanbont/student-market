import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useReserveListing } from '../../api/reservations.js';
import { useErrorMessage } from '../../lib/errors.js';
import Dialog from '../Dialog/Dialog.jsx';
import Button from '../Button/Button.jsx';
import Alert from '../Alert/Alert.jsx';
import TextField from '../TextField/TextField.jsx';

function defaultPickupAt() {
  const inThreeHours = new Date(Date.now() + 3 * 60 * 60 * 1000);
  inThreeHours.setMinutes(0, 0, 0);
  return inThreeHours.toISOString().slice(0, 16);
}

function minPickupAt() {
  return new Date(Date.now() + 30 * 60 * 1000).toISOString().slice(0, 16);
}

export default function ReserveDialog({ listingId, pickupSpotName, onClose, onReserved }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const [pickupAt, setPickupAt] = useState(defaultPickupAt());
  const reserve = useReserveListing(listingId);

  const submit = (event) => {
    event.preventDefault();
    reserve.mutate(new Date(pickupAt).toISOString(), {
      onSuccess: ({ reservation }) => onReserved(reservation),
    });
  };

  return (
    <Dialog
      title={t('reserve.title')}
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="reserve-form" loading={reserve.isPending}>
            {t('reserve.confirm')}
          </Button>
        </>
      }
    >
      <form id="reserve-form" onSubmit={submit}>
        {pickupSpotName && <p>{t('reserve.pickupSpot', { spot: pickupSpotName })}</p>}
        <TextField
          type="datetime-local"
          label={t('reserve.pickupTime')}
          value={pickupAt}
          min={minPickupAt()}
          onChange={(event) => setPickupAt(event.target.value)}
          required
        />
        {reserve.isError && <Alert>{errorMessage(reserve.error)}</Alert>}
      </form>
    </Dialog>
  );
}
