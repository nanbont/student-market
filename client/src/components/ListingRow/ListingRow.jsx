import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { listingPrice } from '../../lib/listingPrice.js';
import styles from './ListingRow.module.css';

export default function ListingRow({ listing, to, children }) {
  const { t, i18n } = useTranslation();
  const photo = listing.photos[0];

  const content = (
    <>
      {photo ? (
        <img className={styles.thumb} src={photo.url} alt="" />
      ) : (
        <span className={styles.thumb} aria-hidden="true" />
      )}
      <span className={styles.text}>
        <span className={styles.title}>{listing.title || t('listing.untitled')}</span>
        <span className={styles.meta}>
          {listingPrice(listing, t, i18n.resolvedLanguage)} ·{' '}
          {t(`listingTypes.${listing.type}.short`)}
        </span>
      </span>
      <span className={styles.status}>{t(`listing.status.${listing.status}`)}</span>
    </>
  );

  return (
    <li className={styles.row}>
      {to ? (
        <Link to={to} className={styles.main}>
          {content}
        </Link>
      ) : (
        <div className={styles.main}>{content}</div>
      )}
      {children}
    </li>
  );
}
