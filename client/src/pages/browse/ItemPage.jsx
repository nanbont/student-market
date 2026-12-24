import { useState } from 'react';
import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useListing } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney, serviceFeeCents, SERVICE_FEE_PERCENT } from '../../lib/money.js';
import { listingPrice } from '../../lib/listingPrice.js';
import { ROOM_FEATURES } from '../../lib/listingOptions.js';
import Screen from '../../components/Screen/Screen.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import Button from '../../components/Button/Button.jsx';
import Dialog from '../../components/Dialog/Dialog.jsx';
import VerifiedBadge from '../../components/VerifiedBadge/VerifiedBadge.jsx';
import VerifyPrompt from '../../components/VerifyPrompt/VerifyPrompt.jsx';
import BookingRequestDialog from '../../components/BookingRequestDialog/BookingRequestDialog.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import ReserveDialog from '../../components/ReserveDialog/ReserveDialog.jsx';
import ReservationStatusDialog from '../../components/ReservationStatusDialog/ReservationStatusDialog.jsx';
import styles from './ItemPage.module.css';

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };

function Gallery({ photos }) {
  const { t } = useTranslation();
  return (
    <ul className={styles.gallery}>
      {photos.map((photo, index) => (
        <li key={photo.id} className={styles.slide}>
          <img
            src={photo.url}
            alt={t('item.photoOf', { number: index + 1, total: photos.length })}
          />
        </li>
      ))}
    </ul>
  );
}

function Details({ listing, user }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const money = (cents) => formatMoney(cents, language);
  const priceCents = listing[PRICE_FIELD[listing.type]];
  const date = (value) => new Date(value).toLocaleDateString(language, { dateStyle: 'medium' });
  const spot = user.university.campuses
    .flatMap((campus) => campus.pickupSpots)
    .find((item) => item.id === listing.pickupSpotId);
  const features = ROOM_FEATURES.filter((feature) => listing.room?.[feature]);

  return (
    <>
      <Gallery photos={listing.photos} />
      <h1 className={styles.title}>{listing.title}</h1>
      <p className={styles.price}>{listingPrice(listing, t, language)}</p>
      <p className={styles.muted}>
        {priceCents > 0 &&
          `${t('item.feeNote', { percent: SERVICE_FEE_PERCENT, fee: money(serviceFeeCents(priceCents)) })} · `}
        {t('item.condition', { condition: t(`conditions.${listing.condition}`) })}
      </p>

      <section className={styles.seller} aria-label={t('item.seller')}>
        <span className={styles.avatar} aria-hidden="true">
          {listing.owner?.name ? listing.owner.name.charAt(0).toUpperCase() : '?'}
        </span>
        <span className={styles.sellerText}>
          <strong>{listing.owner?.name ?? t('item.unknownSeller')}</strong>
          <span className={styles.muted}>{listing.owner?.university?.name}</span>
          {listing.owner?.isVerified && <VerifiedBadge />}
        </span>
      </section>
      <p className={styles.muted}>{t('item.payNote')}</p>

      <dl className={styles.facts}>
        {spot && (
          <div>
            <dt>{t('item.pickup')}</dt>
            <dd>{spot.name}</dd>
          </div>
        )}
        {listing.availableFrom && listing.availableTo && (
          <div>
            <dt>
              {t('item.dates', {
                from: date(listing.availableFrom),
                until: date(listing.availableTo),
              })}
            </dt>
          </div>
        )}
        {listing.depositCents > 0 && (
          <div>
            <dt>{t('item.deposit', { amount: money(listing.depositCents) })}</dt>
          </div>
        )}
        {features.length > 0 && (
          <div>
            <dt>{features.map((feature) => t(`roomFeatures.${feature}`)).join(' · ')}</dt>
          </div>
        )}
      </dl>

      {(listing.room?.details || listing.description) && (
        <section>
          <h2 className={styles.subheading}>{t('item.description')}</h2>
          {listing.room?.details && <p>{listing.room.details}</p>}
          {listing.description && <p className={styles.description}>{listing.description}</p>}
        </section>
      )}
    </>
  );
}

function ActionBar({ listing, user }) {
  const { t } = useTranslation();
  const [prompt, setPrompt] = useState(null);
  const [booking, setBooking] = useState(null);
  const [reservation, setReservation] = useState(null);
  const isOwn = listing.owner?.id === user.id;
  const bookable = listing.type === 'rent' || listing.type === 'sublet';

  if (isOwn) return <p className={styles.bar}>{t('item.yours')}</p>;

  const ask = (action) => {
    if (!user.isVerified) return setPrompt(action);
    if (action === 'reserve' && bookable) return setPrompt('booking-dialog');
    if (action === 'reserve' && !bookable) return setPrompt('reserve-dialog');
    setPrompt('soon');
  };

  const spot = user.university.campuses
    .flatMap((campus) => campus.pickupSpots)
    .find((item) => item.id === listing.pickupSpotId);

  return (
    <>
      <div className={styles.bar}>
        <Button variant="secondary" onClick={() => ask('message')}>
          {t('item.message')}
        </Button>
        <Button onClick={() => ask('reserve')}>
          {bookable ? t('item.requestDates') : t('item.reserve')}
        </Button>
      </div>
      {prompt === 'soon' && (
        <Dialog
          title={t('item.soonTitle')}
          onClose={() => setPrompt(null)}
          actions={<Button onClick={() => setPrompt(null)}>{t('common.continue')}</Button>}
        >
          {t('item.soonText')}
        </Dialog>
      )}
      {(prompt === 'message' || prompt === 'reserve') && (
        <VerifyPrompt action={prompt} onClose={() => setPrompt(null)} />
      )}
      {prompt === 'booking-dialog' && (
        <BookingRequestDialog
          listingId={listing.id}
          onClose={() => setPrompt(null)}
          onRequested={(created) => {
            setPrompt(null);
            setBooking(created);
          }}
        />
      )}
      {booking && (
        <Dialog
          title={t('booking.sentTitle')}
          onClose={() => setBooking(null)}
          actions={
            <>
              <Button variant="secondary" onClick={() => setBooking(null)}>
                {t('booking.close')}
              </Button>
              <ButtonLink to="/bookings" onClick={() => setBooking(null)}>
                {t('booking.viewMine')}
              </ButtonLink>
            </>
          }
        >
          {t('booking.sentText')}
        </Dialog>
      )}
      {prompt === 'reserve-dialog' && (
        <ReserveDialog
          listingId={listing.id}
          pickupSpotName={spot?.name}
          onClose={() => setPrompt(null)}
          onReserved={(created) => {
            setPrompt(null);
            setReservation(created);
          }}
        />
      )}
      {reservation && (
        <ReservationStatusDialog reservation={reservation} onClose={() => setReservation(null)} />
      )}
    </>
  );
}

export default function ItemPage() {
  const { id } = useParams();
  const errorMessage = useErrorMessage();
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();
  const { data: listing, isPending, error } = useListing(id);

  return (
    <Screen>
      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {listing && (
        <>
          <Details listing={listing} user={user} />
          <ActionBar listing={listing} user={user} />
        </>
      )}
    </Screen>
  );
}
