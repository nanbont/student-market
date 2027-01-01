import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { listingPrice } from '../../lib/listingPrice.js';
import { formatDistance } from '../../lib/searchFilters.js';
import VerifiedBadge from '../VerifiedBadge/VerifiedBadge.jsx';
import styles from './ListingCard.module.css';

export default function ListingCard({ listing }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const photo = listing.photos[0];

  return (
    <li>
      <Link to={`/listings/${listing.id}`} className={styles.card}>
        <span className={styles.media}>
          {photo ? (
            <img className={styles.photo} src={photo.url} alt="" />
          ) : (
            <span className={styles.photo} />
          )}
          {listing.owner?.isVerified && (
            <span className={styles.badge}>
              <VerifiedBadge overlay />
            </span>
          )}
        </span>
        <span className={styles.title}>{listing.title}</span>
        <span className={styles.meta}>
          <span className={styles.price}>{listingPrice(listing, t, language)}</span>
          <span className={styles.distance}>
            · {formatDistance(listing.distanceMeters, language)}
          </span>
        </span>
      </Link>
    </li>
  );
}
