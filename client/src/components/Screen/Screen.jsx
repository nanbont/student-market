import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import styles from './Screen.module.css';

export default function Screen({
  title,
  step,
  totalSteps = 3,
  backTo,
  overlay = false,
  actions,
  children,
}) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <div className={styles.screen}>
      <header className={`${styles.topBar} ${overlay ? styles.overlay : ''}`}>
        {backTo !== false && (
          <button
            type="button"
            className={styles.back}
            onClick={() => (backTo ? navigate(backTo) : navigate(-1))}
            aria-label={t('common.back')}
          >
            <svg width="24" height="24" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        )}
        {title && <h1 className={styles.title}>{title}</h1>}
        {actions && <div className={styles.actions}>{actions}</div>}
      </header>
      {step && (
        <div className={styles.progress}>
          <p className={styles.stepLabel}>{t('common.step', { step, total: totalSteps })}</p>
          <div
            className={styles.track}
            role="progressbar"
            aria-valuemin={1}
            aria-valuemax={totalSteps}
            aria-valuenow={step}
          >
            <div className={styles.bar} style={{ width: `${(step / totalSteps) * 100}%` }} />
          </div>
        </div>
      )}
      <main className={`${styles.content} ${overlay ? styles.flush : ''}`}>{children}</main>
    </div>
  );
}
