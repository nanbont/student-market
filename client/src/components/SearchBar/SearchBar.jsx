import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import styles from './SearchBar.module.css';

export default function SearchBar({ defaultValue = '', onSearch, filtersTo, onFocus }) {
  const { t } = useTranslation();

  const submit = (event) => {
    event.preventDefault();
    onSearch(new FormData(event.currentTarget).get('q').trim());
  };

  return (
    <form role="search" className={styles.bar} onSubmit={submit}>
      <svg className={styles.icon} viewBox="0 0 24 24" aria-hidden="true">
        <circle cx="11" cy="11" r="6" />
        <path d="m20 20-4.5-4.5" />
      </svg>
      <input
        name="q"
        type="search"
        className={`${styles.input} ${filtersTo ? styles.withFilters : ''}`}
        defaultValue={defaultValue}
        onFocus={onFocus}
        placeholder={t('home.searchPlaceholder')}
        aria-label={t('search.label')}
      />
      <button type="submit" className="visually-hidden">
        {t('search.submit')}
      </button>
      {filtersTo && (
        <Link to={filtersTo} className={styles.filters} aria-label={t('search.filters')}>
          <svg viewBox="0 0 24 24" aria-hidden="true">
            <path d="M4 7h9M17 7h3M4 17h3M11 17h9" />
            <circle cx="15" cy="7" r="2" />
            <circle cx="9" cy="17" r="2" />
          </svg>
        </Link>
      )}
    </form>
  );
}
