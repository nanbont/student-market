import { useRef, useState } from 'react';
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
import { VerifiedIcon } from '../../components/VerifiedBadge/VerifiedBadge.jsx';
import VerifyPrompt from '../../components/VerifyPrompt/VerifyPrompt.jsx';
import BookingRequestDialog from '../../components/BookingRequestDialog/BookingRequestDialog.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import ReserveDialog from '../../components/ReserveDialog/ReserveDialog.jsx';
import ReservationStatusDialog from '../../components/ReservationStatusDialog/ReservationStatusDialog.jsx';
import styles from './ItemPage.module.css';

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };

function Gallery({ photos }) {
  const { t } = useTranslation();
  const [current, setCurrent] = useState(1);
  const listRef = useRef(null);

  const onScroll = () => {
    const list = listRef.current;
    if (list) setCurrent(Math.round(list.scrollLeft / list.clientWidth) + 1);
  };

  if (photos.length === 0) return <div className={styles.noPhoto} />;

  return (
    <div className={styles.hero}>
      <ul className={styles.gallery} ref={listRef} onScroll={onScroll}>
        {photos.map((photo, index) => (
          <li key={photo.id} className={styles.slide}>
            <img
              src={photo.url}
              alt={t('item.photoOf', { number: index + 1, total: photos.length })}
            />
          </li>
        ))}
      </ul>
      {photos.length > 1 && (
        <span className={styles.counter} aria-hidden="true">
          {current} / {photos.length}
        </span>
      )}
    </div>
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
      <div className={styles.sheet}>
        <div className={styles.tags}>
          <span className={styles.tag}>{t(`browseTypes.${listing.type}`)}</span>
          {listing.condition && (
            <span className={styles.tag}>
              {t('item.condition', { condition: t(`conditions.${listing.condition}`) })}
            </span>
          )}
        </div>
        <h1 className={styles.title}>{listing.title}</h1>
        <div className={styles.priceRow}>
          <p className={styles.price}>{listingPrice(listing, t, language)}</p>
          {priceCents > 0 && (
            <p className={styles.fee}>
              {t('item.feeNote', {
                percent: SERVICE_FEE_PERCENT,
                fee: money(serviceFeeCents(priceCents)),
              })}
            </p>
          )}
        </div>

        <section className={styles.seller} aria-label={t('item.seller')}>
          <span className={styles.avatar} aria-hidden="true">
            {listing.owner?.name ? listing.owner.name.charAt(0).toUpperCase() : '?'}
          </span>
          <span className={styles.sellerText}>
            <span className={styles.sellerName}>
              <strong>{listing.owner?.name ?? t('item.unknownSeller')}</strong>
              {listing.owner?.isVerified && <VerifiedIcon label={t('verification.badge')} />}
            </span>
            <span className={styles.muted}>{listing.owner?.university?.name}</span>
          </span>
        </section>

        <p className={styles.payNote}>
          <svg width="18" height="18" viewBox="0 0 24 24" aria-hidden="true">
            <path
              d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2"
              strokeLinejoin="round"
            />
            <path d="m9 12 2 2 4-4" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
          {t('item.payNote')}
        </p>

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
      </div>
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

function ShareButton({ title }) {
  const { t } = useTranslation();
  const [copied, setCopied] = useState(false);

  const share = async () => {
    const url = window.location.href;
    if (navigator.share) {
      try {
        await navigator.share({ title, url });
      } catch {
        return;
      }
      return;
    }
    await navigator.clipboard?.writeText(url);
    setCopied(true);
    setTimeout(() => setCopied(false), 2000);
  };

  return (
    <button
      type="button"
      className={styles.roundButton}
      onClick={share}
      aria-label={copied ? t('item.linkCopied') : t('item.share')}
    >
      <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
        <path
          d="M12 15V3M8 7l4-4 4 4M5 12v7a2 2 0 0 0 2 2h10a2 2 0 0 0 2-2v-7"
          fill="none"
          stroke="currentColor"
          strokeWidth="2"
          strokeLinecap="round"
          strokeLinejoin="round"
        />
      </svg>
      {copied && <span className={styles.copied}>{t('item.linkCopied')}</span>}
    </button>
  );
}

export default function ItemPage() {
  const { id } = useParams();
  const errorMessage = useErrorMessage();
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();
  const { data: listing, isPending, error } = useListing(id);

  return (
    <Screen overlay actions={listing && <ShareButton title={listing.title} />}>
      {(isPending || error) && (
        <div className={styles.status}>
          {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
          {error && <Alert>{errorMessage(error)}</Alert>}
        </div>
      )}
      {listing && (
        <>
          <Details listing={listing} user={user} />
          <ActionBar listing={listing} user={user} />
        </>
      )}
    </Screen>
  );
}
