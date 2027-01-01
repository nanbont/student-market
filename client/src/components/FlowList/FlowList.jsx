import { Link } from 'react-router';
import styles from './FlowList.module.css';

export function Tabs({ tabs, value, onChange }) {
  return (
    <div className={styles.tabs} role="tablist">
      {tabs.map((tab) => (
        <button
          key={tab.value}
          type="button"
          role="tab"
          aria-selected={value === tab.value}
          className={styles.tab}
          onClick={() => onChange(tab.value)}
        >
          {value === tab.value && (
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" strokeWidth="3" />
            </svg>
          )}
          {tab.label}
        </button>
      ))}
    </div>
  );
}

export function FlowRow({ to, photo, title, meta, status, tone = 'neutral' }) {
  return (
    <li>
      <Link to={to} className={styles.row}>
        {photo ? (
          <img className={styles.thumb} src={photo.url} alt="" />
        ) : (
          <span className={styles.thumb} />
        )}
        <span className={styles.text}>
          <strong className={styles.title}>{title}</strong>
          <span className={styles.meta}>{meta}</span>
        </span>
        <span className={`${styles.status} ${styles[tone]}`}>{status}</span>
      </Link>
    </li>
  );
}

export function FlowList({ children }) {
  return <ul className={styles.list}>{children}</ul>;
}
