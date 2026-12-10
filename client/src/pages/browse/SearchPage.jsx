import { Link, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useSaveSearch, useSearchListings } from '../../api/browse.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import { LISTING_TYPES } from '../../lib/listingOptions.js';
import {
  filtersFromParams,
  hasNarrowingFilters,
  paramsFromFilters,
} from '../../lib/searchFilters.js';
import SearchBar from '../../components/SearchBar/SearchBar.jsx';
import ResultRow from '../../components/ResultRow/ResultRow.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './browse.module.css';

const PRICE_LIMITS_CENTS = [2000, 5000, 10000, 30000];
const NEAR_CAMPUS_KM = 1;
const SORTS = ['newest', 'distance', 'price'];

function Chip({ pressed, onClick, children }) {
  return (
    <button type="button" className={styles.chip} aria-pressed={pressed} onClick={onClick}>
      {children}
    </button>
  );
}

function NoResults({ filters, onRemoveFilters }) {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const saveSearch = useSaveSearch();
  const { sort: _sort, ...savable } = filters;

  return (
    <div className={styles.empty}>
      <svg className={styles.emptyIcon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="12" cy="12" r="10.5" />
        <circle cx="11" cy="11" r="4" />
        <path d="m17 17-3.2-3.2" />
      </svg>
      <h2 className={styles.sectionTitle}>{t('search.noResults.title')}</h2>
      <p className={styles.muted}>{t('search.noResults.text')}</p>
      {hasNarrowingFilters(filters) && (
        <Button variant="secondary" onClick={onRemoveFilters}>
          {t('search.noResults.removeFilters')}
        </Button>
      )}
      {saveSearch.isSuccess ? (
        <Alert tone="success">{t('search.noResults.saved')}</Alert>
      ) : (
        <Button onClick={() => saveSearch.mutate(savable)} loading={saveSearch.isPending}>
          {t('search.noResults.save')}
        </Button>
      )}
      {saveSearch.isError && <Alert>{errorMessage(saveSearch.error)}</Alert>}
      <p className={styles.muted}>{t('search.noResults.note')}</p>
    </div>
  );
}

export default function SearchPage() {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const { data, isPending, error, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useSearchListings(filters);

  const update = (changes) => setParams(paramsFromFilters({ ...filters, ...changes }));
  const toggle = (key, value) => update({ [key]: filters[key] === value ? undefined : value });

  const listings = data?.pages.flatMap((page) => page.listings) ?? [];

  return (
    <>
      <header className={styles.header}>
        <h1 className={styles.title}>{t('search.title')}</h1>
        <Link to="/map">{t('search.map')}</Link>
      </header>

      <SearchBar key={filters.q ?? ''} defaultValue={filters.q} onSearch={(q) => update({ q })} />

      <div className={styles.chips}>
        {LISTING_TYPES.map((type) => (
          <Chip key={type} pressed={filters.type === type} onClick={() => toggle('type', type)}>
            {t(`browseTypes.${type}`)}
          </Chip>
        ))}
      </div>
      <div className={styles.chips}>
        {PRICE_LIMITS_CENTS.map((cents) => (
          <Chip
            key={cents}
            pressed={filters.maxPriceCents === cents}
            onClick={() => toggle('maxPriceCents', cents)}
          >
            {t('search.under', { price: formatMoney(cents, i18n.resolvedLanguage) })}
          </Chip>
        ))}
        <Chip
          pressed={filters.maxDistanceKm === NEAR_CAMPUS_KM}
          onClick={() => toggle('maxDistanceKm', NEAR_CAMPUS_KM)}
        >
          {t('search.nearCampus')}
        </Chip>
      </div>

      <div className={styles.toolbar}>
        <span>{t('search.allVerified')}</span>
        <label>
          <span className="visually-hidden">{t('search.sortLabel')}</span>
          <select
            className={styles.sort}
            value={filters.sort ?? 'newest'}
            onChange={(event) => update({ sort: event.target.value })}
          >
            {SORTS.map((sort) => (
              <option key={sort} value={sort}>
                {t(`search.sort.${sort}`)}
              </option>
            ))}
          </select>
        </label>
      </div>

      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {data && listings.length === 0 && (
        <NoResults
          filters={filters}
          onRemoveFilters={() => setParams(paramsFromFilters({ q: filters.q }))}
        />
      )}
      <ul className={styles.list}>
        {listings.map((listing) => (
          <ResultRow key={listing.id} listing={listing} />
        ))}
      </ul>
      {hasNextPage && (
        <Button
          variant="secondary"
          className={styles.more}
          onClick={() => fetchNextPage()}
          loading={isFetchingNextPage}
        >
          {t('search.more')}
        </Button>
      )}
    </>
  );
}
