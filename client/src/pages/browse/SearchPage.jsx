import { Link, useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useSaveSearch, useSearchListings } from '../../api/browse.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMoney } from '../../lib/money.js';
import { addRecentSearch } from '../../lib/recentSearches.js';
import {
  filtersFromParams,
  hasNarrowingFilters,
  paramsFromFilters,
} from '../../lib/searchFilters.js';
import SearchBar from '../../components/SearchBar/SearchBar.jsx';
import ResultRow from '../../components/ResultRow/ResultRow.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { CheckIcon, MapPillIcon } from '../../components/Icons/Icons.jsx';
import styles from './browse.module.css';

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
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const [params, setParams] = useSearchParams();
  const filters = filtersFromParams(params);
  const { data, isPending, error, hasNextPage, fetchNextPage, isFetchingNextPage } =
    useSearchListings(filters);

  const update = (changes) => setParams(paramsFromFilters({ ...filters, ...changes }));
  const listings = data?.pages.flatMap((page) => page.listings) ?? [];
  const language = i18n.resolvedLanguage;

  const active = [];
  if (filters.type) active.push({ key: 'type', label: t(`browseTypes.${filters.type}`) });
  if (filters.maxPriceCents !== undefined) {
    active.push({
      key: 'maxPriceCents',
      label: t('search.under', { price: formatMoney(filters.maxPriceCents, language) }),
    });
  }
  if (filters.maxDistanceKm) {
    active.push({
      key: 'maxDistanceKm',
      label: t('filters.withinKm', { km: filters.maxDistanceKm }),
    });
  }
  if (filters.sort && filters.sort !== 'newest') {
    active.push({ key: 'sort', label: t(`search.sort.${filters.sort}`) });
  }

  const count = hasNextPage ? `${listings.length}+` : listings.length;

  return (
    <>
      <header className={styles.topBar}>
        <button
          type="button"
          className={styles.roundBack}
          onClick={() => navigate(-1)}
          aria-label={t('common.back')}
        >
          <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
            <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" />
          </svg>
        </button>
        <h1 className={styles.topBarTitle}>{t('search.title')}</h1>
        <Link to="/map" className={styles.pill}>
          <MapPillIcon />
          {t('search.map')}
        </Link>
      </header>

      <SearchBar
        key={filters.q ?? ''}
        defaultValue={filters.q}
        onSearch={(q) => {
          addRecentSearch(q);
          update({ q });
        }}
        filtersTo={`/search/filters?${params.toString()}`}
      />

      {active.length > 0 && (
        <div className={styles.chips}>
          {active.map(({ key, label }) => (
            <button
              key={key}
              type="button"
              className={styles.chip}
              aria-pressed="true"
              aria-label={t('filters.remove', { filter: label })}
              onClick={() => update({ [key]: undefined })}
            >
              <CheckIcon />
              {label}
            </button>
          ))}
        </div>
      )}

      {data && listings.length > 0 && (
        <p className={styles.count}>{t('search.resultsNearCampus', { count })}</p>
      )}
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
