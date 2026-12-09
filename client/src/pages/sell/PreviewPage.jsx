import { Link, Navigate, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useDeleteListing, useMyListings, usePublishListings } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { listingPrice } from '../../lib/listingPrice.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { firstOpenStep, stepPath } from './sellSteps.js';
import styles from './sell.module.css';

function PreviewCard({ listing, spotName, onRemove }) {
  const { t, i18n } = useTranslation();
  const cover = listing.photos[0];
  const missing = listing.missing.map((field) => t(`fields.${field}`)).join(', ');

  return (
    <article className={styles.card}>
      {cover && <img className={styles.cover} src={cover.url} alt="" />}
      <h2 className={styles.cardTitle}>{listing.title || t('listing.untitled')}</h2>
      <p className={styles.price}>{listingPrice(listing, t, i18n.resolvedLanguage)}</p>
      {listing.condition && spotName && (
        <p className={styles.muted}>
          {t('preview.details', {
            condition: t(`conditions.${listing.condition}`),
            spot: spotName,
          })}
        </p>
      )}
      {missing && (
        <Alert>
          {t('preview.missing', { fields: missing })}{' '}
          <Link to={stepPath(listing.id, firstOpenStep(listing))}>{t('preview.complete')}</Link>
        </Alert>
      )}
      <div className={styles.cardActions}>
        <Link to={stepPath(listing.id, listing.type === 'giveaway' ? 'photos' : 'details')}>
          {t('preview.edit')}
        </Link>
        <button type="button" className={styles.linkButton} onClick={onRemove}>
          {t('preview.remove')}
        </button>
      </div>
    </article>
  );
}

export default function PreviewPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data: listings, isPending } = useMyListings();
  const publish = usePublishListings();
  const deleteListing = useDeleteListing();

  if (isPending) return <Screen title={t('preview.title')}>{t('common.loading')}</Screen>;

  const drafts = listings.filter((listing) => listing.status === 'draft');
  if (drafts.length === 0) return <Navigate to="/sell" replace />;

  const spotNames = new Map(
    user.university.campuses.flatMap((campus) =>
      campus.pickupSpots.map((spot) => [spot.id, spot.name]),
    ),
  );
  const allComplete = drafts.every((listing) => listing.missing.length === 0);

  const publishAll = () =>
    publish.mutate(
      drafts.map((listing) => listing.id),
      {
        onSuccess: ({ listings: published }) =>
          navigate('/sell/published', { replace: true, state: { listings: published } }),
      },
    );

  return (
    <Screen title={t('preview.title')} backTo="/listings/mine">
      {drafts.map((listing) => (
        <PreviewCard
          key={listing.id}
          listing={listing}
          spotName={spotNames.get(listing.pickupSpotId)}
          onRemove={() => deleteListing.mutate(listing.id)}
        />
      ))}
      {deleteListing.isError && <Alert>{errorMessage(deleteListing.error)}</Alert>}
      {publish.isError && <Alert>{errorMessage(publish.error)}</Alert>}
      <Button variant="secondary" onClick={() => navigate('/sell')}>
        {t('preview.addAnother')}
      </Button>
      <Button onClick={publishAll} disabled={!allComplete} loading={publish.isPending}>
        {t('preview.publish', { count: drafts.length })}
      </Button>
      {!allComplete && <p className={styles.muted}>{t('preview.completeFirst')}</p>}
    </Screen>
  );
}
