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
import NextPickupCard from '../components/NextPickupCard/NextPickupCard.jsx';
import styles from './browse/browse.module.css';

const NEAR_YOU_COUNT = 6;

const TYPE_ICONS = {
  sell: (
    <path d="M3.5 12.4V4.5a1 1 0 0 1 1-1h7.9l8.1 8.1a1.5 1.5 0 0 1 0 2.1l-6.3 6.3a1.5 1.5 0 0 1-2.1 0zM8.5 8.5h.01" />
  ),
  rent: <path d="M17 3l3 3-3 3M4 11V9a3 3 0 0 1 3-3h13M7 21l-3-3 3-3M20 13v2a3 3 0 0 1-3 3H4" />,
  sublet: <path d="M3 19V6M3 13h18v6M21 13v-2a3 3 0 0 0-3-3h-8v5M7 10.5h.01" />,
  giveaway: (
    <path d="M4 11h16v9H4zM3 7h18v4H3zM12 7v13M12 7H8.5a2 2 0 1 1 0-4C11 3 12 7 12 7zM12 7h3.5a2 2 0 1 0 0-4C13 3 12 7 12 7z" />
  ),
};

export default function HomePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, isPending, error } = useSearchListings({ sort: 'newest' });

  const firstPage = data?.pages[0];
  const listings = firstPage?.listings.slice(0, NEAR_YOU_COUNT) ?? [];
  const place = user.university.city ?? firstPage?.campus.name ?? user.university.name;

  return (
    <>
      <header className={styles.header}>
        <div>
          <p className={styles.eyebrow}>
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path
                d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"
                fill="none"
                stroke="currentColor"
                strokeWidth="2.2"
              />
              <circle cx="12" cy="9.5" r="2.5" fill="currentColor" />
            </svg>
            {t('home.nearCampus', { campus: place })}
          </p>
          <h1 className={styles.title}>{t('home.greeting', { name: user.name.split(' ')[0] })}</h1>
        </div>
        <Link to="/profile" className={styles.avatar} aria-label={t('nav.profile')}>
          {user.name.charAt(0).toUpperCase()}
        </Link>
      </header>

      <SearchBar
        onSearch={(q) => navigate(`/search?q=${encodeURIComponent(q)}`)}
        onFocus={() => navigate('/search/start')}
        filtersTo="/search/filters"
      />

      <NextPickupCard />

      <nav className={styles.categoryGrid} aria-label={t('search.title')}>
        {LISTING_TYPES.map((type) => (
          <Link
            key={type}
            to={`/search?type=${type}`}
            className={styles.categoryTile}
            data-type={type}
          >
            <span className={styles.categoryIcon}>
              <svg
                viewBox="0 0 24 24"
                fill="none"
                stroke="currentColor"
                strokeWidth="2"
                strokeLinecap="round"
                strokeLinejoin="round"
                aria-hidden="true"
              >
                {TYPE_ICONS[type]}
              </svg>
            </span>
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
