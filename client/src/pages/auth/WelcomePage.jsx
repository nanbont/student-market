import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../../i18n/languages.js';
import { useLanguage } from '../../i18n/useLanguage.js';
import styles from './WelcomePage.module.css';

export default function WelcomePage() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();

  return (
    <main className={styles.page}>
      <div className={styles.brand}>
        <div className={styles.logo} aria-hidden="true">
          SM
        </div>
        <h1 className={styles.title}>{t('app.name')}</h1>
        <p className={styles.tagline}>{t('app.tagline')}</p>
      </div>

      <div className={styles.actions}>
        <Link to="/signup" className={`${styles.link} ${styles.primary}`}>
          {t('welcome.createAccount')}
        </Link>
        <Link to="/login" className={`${styles.link} ${styles.secondary}`}>
          {t('welcome.logIn')}
        </Link>
        <nav className={styles.languages} aria-label={t('language.label')}>
          {LANGUAGES.map(({ code, name }) => (
            <button
              key={code}
              type="button"
              className={styles.language}
              aria-pressed={language === code}
              onClick={() => changeLanguage(code)}
              lang={code}
            >
              {name}
            </button>
          ))}
        </nav>
      </div>
    </main>
  );
}
