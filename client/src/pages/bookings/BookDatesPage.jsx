import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useListing } from '../../api/listings.js';
import { useRequestBooking } from '../../api/bookings.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import TextAreaField from '../../components/TextAreaField/TextAreaField.jsx';
import RangeCalendar from '../../components/RangeCalendar/RangeCalendar.jsx';
import { Actions, InfoCard, Note } from '../../components/Flow/Flow.jsx';

const toUtc = (date) =>
  new Date(Date.UTC(date.getFullYear(), date.getMonth(), date.getDate())).toISOString();

export default function BookDatesPage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: listing } = useListing(id);
  const request = useRequestBooking(id);
  const [range, setRange] = useState({ start: null, end: null });
  const [message, setMessage] = useState('');
  const [tomorrow] = useState(() => {
    const date = new Date();
    date.setDate(date.getDate() + 1);
    return date;
  });
  const language = i18n.resolvedLanguage;
  const format = (date) =>
    date ? date.toLocaleDateString(language, { dateStyle: 'medium' }) : '—';

  const from = listing?.availableFrom ? new Date(listing.availableFrom) : null;
  const min = from && from > tomorrow ? from : tomorrow;
  const max = listing?.availableTo ? new Date(listing.availableTo) : undefined;

  const send = () =>
    request.mutate(
      {
        startDate: toUtc(range.start),
        endDate: toUtc(range.end),
        message: message.trim() || undefined,
      },
      { onSuccess: ({ booking }) => navigate(`/bookings/${booking.id}`, { replace: true }) },
    );

  return (
    <Screen title={t('bookFlow.title')}>
      {listing && (
        <RangeCalendar
          key={listing.id}
          start={range.start}
          end={range.end}
          onChange={setRange}
          min={min}
          max={max}
        />
      )}
      <InfoCard
        rows={[
          [t('bookFlow.from'), format(range.start)],
          [t('bookFlow.until'), format(range.end)],
        ]}
      />
      <TextAreaField
        label={t('bookFlow.message')}
        value={message}
        onChange={(event) => setMessage(event.target.value)}
        maxLength={500}
      />
      <Note>{t('bookFlow.takenNote')}</Note>
      {request.isError && <Alert>{errorMessage(request.error)}</Alert>}
      <Actions>
        <Button onClick={send} loading={request.isPending} disabled={!range.start || !range.end}>
          {t('bookFlow.send')}
        </Button>
      </Actions>
    </Screen>
  );
}
