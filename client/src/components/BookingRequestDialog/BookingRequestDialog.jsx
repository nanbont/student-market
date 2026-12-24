import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useRequestBooking } from '../../api/bookings.js';
import { useErrorMessage } from '../../lib/errors.js';
import Dialog from '../Dialog/Dialog.jsx';
import Button from '../Button/Button.jsx';
import Alert from '../Alert/Alert.jsx';
import TextField from '../TextField/TextField.jsx';

function defaultStart() {
  const inAWeek = new Date(Date.now() + 7 * 24 * 60 * 60 * 1000);
  return inAWeek.toISOString().slice(0, 10);
}

function defaultEnd() {
  const inAMonth = new Date(Date.now() + 37 * 24 * 60 * 60 * 1000);
  return inAMonth.toISOString().slice(0, 10);
}

function minStart() {
  return new Date(Date.now() + 24 * 60 * 60 * 1000).toISOString().slice(0, 10);
}

export default function BookingRequestDialog({ listingId, onClose, onRequested }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const [startDate, setStartDate] = useState(defaultStart());
  const [endDate, setEndDate] = useState(defaultEnd());
  const [message, setMessage] = useState('');
  const request = useRequestBooking(listingId);

  const submit = (event) => {
    event.preventDefault();
    request.mutate(
      {
        startDate: new Date(startDate).toISOString(),
        endDate: new Date(endDate).toISOString(),
        message: message || undefined,
      },
      { onSuccess: ({ booking }) => onRequested(booking) },
    );
  };

  return (
    <Dialog
      title={t('booking.requestTitle')}
      onClose={onClose}
      actions={
        <>
          <Button type="button" variant="secondary" onClick={onClose}>
            {t('common.cancel')}
          </Button>
          <Button type="submit" form="booking-form" loading={request.isPending}>
            {t('booking.sendRequest')}
          </Button>
        </>
      }
    >
      <form id="booking-form" onSubmit={submit}>
        <TextField
          type="date"
          label={t('booking.startDate')}
          value={startDate}
          min={minStart()}
          onChange={(event) => setStartDate(event.target.value)}
          required
        />
        <TextField
          type="date"
          label={t('booking.endDate')}
          value={endDate}
          min={startDate}
          onChange={(event) => setEndDate(event.target.value)}
          required
        />
        <TextField
          label={t('booking.messageLabel')}
          value={message}
          onChange={(event) => setMessage(event.target.value)}
        />
        {request.isError && <Alert>{errorMessage(request.error)}</Alert>}
      </form>
    </Dialog>
  );
}
