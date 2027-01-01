import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useSearchListings } from '../../api/browse.js';
import { addRecentSearch, getRecentSearches } from '../../lib/recentSearches.js';
import styles from './SearchStartPage.module.css';

const MAX_SUGGESTIONS = 5;
const MAX_POPULAR = 6;

function SearchIcon() {
  return (
    <svg viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="11" cy="11" r="6" />
      <path d="m20 20-4.5-4.5" />
    </svg>
  );
}

export default function SearchStartPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [text, setText] = useState('');
  const [recent] = useState(getRecentSearches);
  const { data } = useSearchListings({ sort: 'newest' });

  const popular = [
    ...new Set((data?.pages[0].listings ?? []).map((listing) => listing.title.trim())),
  ].slice(0, MAX_POPULAR);

  const query = text.trim().toLowerCase();
  const suggestions = query
    ? [...new Set([...recent, ...popular])]
        .filter((item) => item.toLowerCase().includes(query))
        .slice(0, MAX_SUGGESTIONS)
    : [];

  const search = (value) => {
    addRecentSearch(value);
    navigate(`/search?q=${encodeURIComponent(value.trim())}`);
  };

  return (
    <div className={styles.page}>
      <form
        role="search"
        className={styles.bar}
        onSubmit={(event) => {
          event.preventDefault();
          search(text);
        }}
      >
        <span className={styles.field}>
          <SearchIcon />
          <input
            type="search"
            value={text}
            onChange={(event) => setText(event.target.value)}
            placeholder={t('home.searchPlaceholder')}
            aria-label={t('search.label')}
            autoFocus
          />
        </span>
        <button type="button" className={styles.cancel} onClick={() => navigate(-1)}>
          {t('common.cancel')}
        </button>
      </form>

      {suggestions.length > 0 && (
        <section>
          <h2 className={styles.heading}>{t('searchStart.suggestions')}</h2>
          <ul className={styles.suggestions}>
            {suggestions.map((item) => (
              <li key={item}>
                <button type="button" className={styles.suggestion} onClick={() => search(item)}>
                  <span className={styles.suggestionIcon}>
                    <SearchIcon />
                  </span>
                  {item}
                </button>
              </li>
            ))}
          </ul>
        </section>
      )}

      {recent.length > 0 && (
        <section>
          <h2 className={styles.heading}>{t('searchStart.recent')}</h2>
          <div className={styles.chips}>
            {recent.map((item) => (
              <button key={item} type="button" className={styles.chip} onClick={() => search(item)}>
                {item}
              </button>
            ))}
          </div>
        </section>
      )}

      {popular.length > 0 && (
        <section>
          <h2 className={styles.heading}>{t('searchStart.popular')}</h2>
          <div className={styles.chips}>
            {popular.map((item) => (
              <button key={item} type="button" className={styles.chip} onClick={() => search(item)}>
                {item}
              </button>
            ))}
          </div>
        </section>
      )}
    </div>
  );
}
