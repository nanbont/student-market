import { Link, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../api/auth.js';
import { useSearchListings } from '../api/browse.js';
import { useErrorMessage } from '../lib/errors.js';
import { LISTING_TYPES } from '../lib/listingOptions.js';
import SearchBar from '../components/SearchBar/SearchBar.jsx';
import ListingCard from '../components/ListingCard/ListingCard.jsx';
import ButtonLink from '../components/ButtonLink/ButtonLink.jsx';
import Alert from '../components/Alert/Alert.jsx';
import styles from './browse/browse.module.css';

const NEAR_YOU_COUNT = 6;

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, isPending, error } = useSearchListings({ sort: 'newest' });

  const firstPage = data?.pages[0];
  const listings = firstPage?.listings.slice(0, NEAR_YOU_COUNT) ?? [];
  const campusName = firstPage?.campus.name ?? user.university.name;

  return (
    <>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>{t('home.nearCampus', { campus: campusName })}</p>
          <h1 className={styles.title}>{t('home.greeting', { name: user.name.split(' ')[0] })}</h1>
        </div>
        <Link to="/profile" className={styles.avatar} aria-label={t('nav.profile')}>
          {user.name.charAt(0).toUpperCase()}
        </Link>
      </header>

      <SearchBar onSearch={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)} />

      <nav className={styles.categoryGrid} aria-label={t('search.title')}>
        {LISTING_TYPES.map((type) => (
          <Link
            key={type}
            to={`/search?type=${type}`}
            className={styles.categoryTile}
            data-type={type}
          >
            {t(`browseTypes.${type}`)}
          </Link>
        ))}
      </nav>

      <div className={styles.sectionHeader}>
        <h2 className={styles.sectionTitle}>{t('home.nearYou')}</h2>
        {listings.length > 0 && <Link to="/search">{t('home.seeAll')}</Link>}
      </div>

      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {firstPage && listings.length === 0 && (
        <div className={styles.empty}>
          <p className={styles.muted}>{t('home.empty')}</p>
          <ButtonLink to="/sell">{t('home.firstToList')}</ButtonLink>
        </div>
      )}
      <ul className={styles.grid}>
        {listings.map((listing) => (
          <ListingCard key={listing.id} listing={listing} />
        ))}
      </ul>
    </>
  );
}
