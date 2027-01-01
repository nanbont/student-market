import { useState } from 'react';
import { useNavigate, useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useListing } from '../../api/listings.js';
import { listingPrice } from '../../lib/listingPrice.js';
import {
  MIN_LEAD_MS,
  PICKUP_HOURS,
  dayLabel,
  pickupDate,
  pickupDays,
} from '../../lib/pickupTimes.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import {
  Actions,
  ChoiceChips,
  ItemSummary,
  Label,
  Note,
  RadioCard,
} from '../../components/Flow/Flow.jsx';

export default function ReservePage() {
  const { id } = useParams();
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const { data: listing } = useListing(id);
  const language = i18n.resolvedLanguage;

  const [days] = useState(() => pickupDays(4));
  const [now] = useState(() => Date.now());
  const [dayIndex, setDayIndex] = useState(1);
  const [hour, setHour] = useState(14);

  const spot = user.university.campuses
    .flatMap((campus) => campus.pickupSpots)
    .find((item) => item.id === listing?.pickupSpotId);

  const isOpen = (index, value) => pickupDate(days[index], value).getTime() - now > MIN_LEAD_MS;
  const validHour = isOpen(dayIndex, hour)
    ? hour
    : PICKUP_HOURS.find((value) => isOpen(dayIndex, value));

  const next = () =>
    navigate(`/listings/${id}/pay`, {
      state: { pickupAt: pickupDate(days[dayIndex], validHour).toISOString() },
    });

  return (
    <Screen title={t('reserveFlow.title')}>
      {listing && (
        <ItemSummary
          photo={listing.photos[0]}
          title={listing.title}
          meta={listingPrice(listing, t, language)}
        />
      )}

      <Label>{t('reserveFlow.day')}</Label>
      <ChoiceChips
        label={t('reserveFlow.day')}
        value={dayIndex}
        onChange={setDayIndex}
        options={days
          .map((day, index) => ({ value: index, label: dayLabel(day, t, language) }))
          .filter(({ value }) => PICKUP_HOURS.some((item) => isOpen(value, item)))}
      />

      <Label>{t('reserveFlow.time')}</Label>
      <ChoiceChips
        label={t('reserveFlow.time')}
        value={validHour}
        onChange={setHour}
        options={PICKUP_HOURS.filter((value) => isOpen(dayIndex, value)).map((value) => ({
          value,
          label: `${String(value).padStart(2, '0')}:00`,
        }))}
      />

      {spot && (
        <>
          <Label>{t('reserveFlow.meetingPoint')}</Label>
          <RadioCard
            name="spot"
            checked
            onChange={() => {}}
            title={spot.name}
            text={t('reserveFlow.publicSpot')}
          />
        </>
      )}

      <Note tone="warning">{t('reserveFlow.sellerWindow')}</Note>

      <Actions>
        <Button onClick={next} disabled={!listing || validHour === undefined}>
          {t('reserveFlow.toPayment')}
        </Button>
      </Actions>
    </Screen>
  );
}
