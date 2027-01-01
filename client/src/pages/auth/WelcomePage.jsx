import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../../i18n/languages.js';
import { useLanguage } from '../../i18n/useLanguage.js';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import VerifiedBadge from '../../components/VerifiedBadge/VerifiedBadge.jsx';
import styles from './WelcomePage.module.css';

export default function WelcomePage() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();

  return (
    <main className={styles.page}>
      {/* Example items a student could find: decoration only, so screen readers skip it */}
      <div className={styles.collage} aria-hidden="true">
        <img className={`${styles.photo} ${styles.room}`} src="/images/welcome-room.jpg" alt="" />
        <img className={`${styles.photo} ${styles.notes}`} src="/images/welcome-notes.jpg" alt="" />
        <img className={`${styles.photo} ${styles.lamp}`} src="/images/welcome-lamp.jpg" alt="" />
        <span className={styles.badge}>
          <VerifiedBadge />
        </span>
        <span className={styles.chip}>
          <svg width="14" height="14" viewBox="0 0 24 24">
            <path
              d="M12 21s-7-6.2-7-11.5A7 7 0 0 1 19 9.5C19 14.8 12 21 12 21Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="2.2"
            />
            <circle cx="12" cy="9.5" r="2.5" fill="currentColor" />
          </svg>
          €330 · 0.6 km
        </span>
      </div>

      <div className={styles.content}>
        <h1 className={styles.title}>{t('app.name')}</h1>
        <p className={styles.tagline}>{t('app.tagline')}</p>

        <div className={styles.actions}>
          <ButtonLink to="/signup">{t('welcome.createAccount')}</ButtonLink>
          <ButtonLink to="/login" variant="secondary">
            {t('welcome.logIn')}
          </ButtonLink>
        </div>

        <nav className={styles.languages} aria-label={t('language.label')}>
          <svg width="16" height="16" viewBox="0 0 24 24" aria-hidden="true">
            <circle cx="12" cy="12" r="9" fill="none" stroke="currentColor" strokeWidth="1.8" />
            <path
              d="M3 12h18M12 3c2.5 2.6 3.7 5.6 3.7 9s-1.2 6.4-3.7 9c-2.5-2.6-3.7-5.6-3.7-9S9.5 5.6 12 3Z"
              fill="none"
              stroke="currentColor"
              strokeWidth="1.8"
            />
          </svg>
          {LANGUAGES.map(({ code, name }, index) => (
            <span key={code} className={styles.languageItem}>
              {index > 0 && <span aria-hidden="true">·</span>}
              <button
                type="button"
                className={styles.language}
                aria-pressed={language === code}
                onClick={() => changeLanguage(code)}
                lang={code}
              >
                {name}
              </button>
            </span>
          ))}
        </nav>
      </div>
    </main>
  );
}
