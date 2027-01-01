import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { listingPrice } from '../../lib/listingPrice.js';
import { formatDistance } from '../../lib/searchFilters.js';
import { VerifiedIcon } from '../VerifiedBadge/VerifiedBadge.jsx';
import styles from './ResultRow.module.css';

export default function ResultRow({ listing }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const photo = listing.photos[0];
  const details = [listingPrice(listing, t, language)];
  if (listing.distanceMeters !== undefined) {
    details.push(formatDistance(listing.distanceMeters, language));
  }

  return (
    <li>
      <Link to={`/listings/${listing.id}`} className={styles.row}>
        {photo ? (
          <img className={styles.thumb} src={photo.url} alt="" />
        ) : (
          <span className={styles.thumb} />
        )}
        <span className={styles.text}>
          <span className={styles.titleLine}>
            <span className={styles.title}>{listing.title}</span>
            {listing.owner?.isVerified && <VerifiedIcon label={t('verification.badge')} />}
          </span>
          <span className={styles.meta}>{details.join(' · ')}</span>
        </span>
      </Link>
    </li>
  );
}
