import { useTranslation } from 'react-i18next';
import styles from './SearchBar.module.css';

export default function SearchBar({ defaultValue = '', onSearch }) {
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
        className={styles.input}
        defaultValue={defaultValue}
        placeholder={t('home.searchPlaceholder')}
        aria-label={t('search.label')}
      />
      <button type="submit" className="visually-hidden">
        {t('search.submit')}
      </button>
    </form>
  );
}
