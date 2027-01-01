import { useState } from 'react';
import { useNavigate, useSearchParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useSearchListings } from '../../api/browse.js';
import { formatMoney } from '../../lib/money.js';
import { LISTING_TYPES } from '../../lib/listingOptions.js';
import { filtersFromParams, paramsFromFilters } from '../../lib/searchFilters.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import { CheckIcon } from '../../components/Icons/Icons.jsx';
import styles from './FiltersPage.module.css';

const PRICE_MAX_CENTS = 50000;
const PRICE_STEP_CENTS = 1000;
const DISTANCES = [1, 3, 5];
const SORTS = ['newest', 'distance', 'price'];

function Chip({ pressed, onClick, children }) {
  return (
    <button type="button" className={styles.chip} aria-pressed={pressed} onClick={onClick}>
      {pressed && <CheckIcon />}
      {children}
    </button>
  );
}

export default function FiltersPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const [params] = useSearchParams();
  const [filters, setFilters] = useState(() => filtersFromParams(params));
  const { data, hasNextPage, isPending } = useSearchListings(filters);
  const language = i18n.resolvedLanguage;

  const set = (changes) => setFilters((current) => ({ ...current, ...changes }));
  const toggle = (key, value) => set({ [key]: filters[key] === value ? undefined : value });

  const priceValue = filters.maxPriceCents ?? PRICE_MAX_CENTS;
  const priceLabel =
    filters.maxPriceCents === undefined
      ? t('filters.anyPrice')
      : `${formatMoney(0, language)} – ${formatMoney(filters.maxPriceCents, language)}`;
  const freeOnly = filters.type === 'giveaway';

  const count = data?.pages[0].listings.length ?? 0;
  const countText = hasNextPage ? `${count}+` : String(count);

  const apply = () => navigate(`/search?${paramsFromFilters(filters).toString()}`);

  return (
    <Screen title={t('search.filters')}>
      <section className={styles.card}>
        <div className={styles.priceHeader}>
          <label htmlFor="max-price" className={styles.cardTitle}>
            {t('filters.price')}
          </label>
          <span className={styles.priceValue}>{priceLabel}</span>
        </div>
        <input
          id="max-price"
          type="range"
          className={styles.range}
          min={0}
          max={PRICE_MAX_CENTS}
          step={PRICE_STEP_CENTS}
          value={priceValue}
          style={{ '--fill': `${(priceValue / PRICE_MAX_CENTS) * 100}%` }}
          onChange={(event) => {
            const value = Number(event.target.value);
            set({ maxPriceCents: value >= PRICE_MAX_CENTS ? undefined : value });
          }}
        />
      </section>

      <fieldset className={styles.group}>
        <legend className={styles.label}>{t('filters.distance')}</legend>
        <div className={styles.chips}>
          {DISTANCES.map((km) => (
            <Chip
              key={km}
              pressed={filters.maxDistanceKm === km}
              onClick={() => set({ maxDistanceKm: km })}
            >
              {t('filters.km', { km })}
            </Chip>
          ))}
          <Chip pressed={!filters.maxDistanceKm} onClick={() => set({ maxDistanceKm: undefined })}>
            {t('filters.any')}
          </Chip>
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>{t('filters.category')}</legend>
        <div className={styles.chips}>
          {LISTING_TYPES.map((type) => (
            <Chip key={type} pressed={filters.type === type} onClick={() => toggle('type', type)}>
              {t(`browseTypes.${type}`)}
            </Chip>
          ))}
        </div>
      </fieldset>

      <fieldset className={styles.group}>
        <legend className={styles.label}>{t('search.sortLabel')}</legend>
        <div className={styles.chips}>
          {SORTS.map((sort) => (
            <Chip
              key={sort}
              pressed={(filters.sort ?? 'newest') === sort}
              onClick={() => set({ sort })}
            >
              {t(`search.sort.${sort}`)}
            </Chip>
          ))}
        </div>
      </fieldset>

      <label className={styles.switchRow}>
        <span>{t('filters.freeOnly')}</span>
        <input
          type="checkbox"
          role="switch"
          className={styles.switch}
          checked={freeOnly}
          onChange={() => set({ type: freeOnly ? undefined : 'giveaway' })}
        />
      </label>

      <div className={styles.footer}>
        <Button onClick={apply} loading={isPending}>
          {t('filters.show', { count: countText })}
        </Button>
      </div>
    </Screen>
  );
}
