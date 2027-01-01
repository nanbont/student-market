import styles from './Flow.module.css';

const HERO_ICONS = {
  success: <path d="M6 12.5 10.5 17 18 8" strokeWidth="2.6" />,
  pending: (
    <path d="M8 4h8M8 20h8M9 4c0 4 6 4 6 8s-6 4-6 8M15 4c0 4-6 4-6 8s6 4 6 8" strokeWidth="2" />
  ),
  error: <path d="M8 8l8 8M16 8l-8 8" strokeWidth="2.6" />,
  warning: <path d="M12 7v6M12 16.5v.5" strokeWidth="2.6" />,
  money: <path d="M15.5 8.5a4.5 4.5 0 1 0 0 7M7 11h6M7 13.5h6" strokeWidth="2.2" />,
};

export function StatusHero({ tone = 'success', title, children }) {
  return (
    <div className={styles.hero}>
      <span className={`${styles.heroIcon} ${styles[tone]}`} aria-hidden="true">
        <svg viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeLinecap="round">
          {HERO_ICONS[tone]}
        </svg>
      </span>
      <h1 className={styles.heroTitle}>{title}</h1>
      {children && <p className={styles.heroText}>{children}</p>}
    </div>
  );
}

export function InfoCard({ rows, total }) {
  return (
    <dl className={styles.info}>
      {rows.map(([label, value]) => (
        <div key={label} className={styles.infoRow}>
          <dt>{label}</dt>
          <dd>{value}</dd>
        </div>
      ))}
      {total && (
        <div className={`${styles.infoRow} ${styles.total}`}>
          <dt>{total[0]}</dt>
          <dd>{total[1]}</dd>
        </div>
      )}
    </dl>
  );
}

export function ItemSummary({ photo, title, meta, badge }) {
  return (
    <div className={styles.item}>
      {photo ? (
        <img className={styles.thumb} src={photo.url} alt="" />
      ) : (
        <span className={styles.thumb} />
      )}
      <span className={styles.itemText}>
        <strong>{title}</strong>
        {meta && <span className={styles.itemMeta}>{meta}</span>}
      </span>
      {badge && <span className={styles.badge}>{badge}</span>}
    </div>
  );
}

const NOTE_ICONS = {
  info: (
    <>
      <circle cx="12" cy="12" r="9" />
      <path d="M12 11v5M12 8h.01" />
    </>
  ),
  warning: <path d="M12 3 2 20h20zM12 10v4M12 17h.01" />,
  success: (
    <>
      <path d="M12 3 5 6v5c0 4.5 3 8.3 7 10 4-1.7 7-5.5 7-10V6z" />
      <path d="m9 12 2 2 4-4" />
    </>
  ),
};

export function Note({ tone = 'info', children }) {
  return (
    <p className={`${styles.note} ${styles[`note_${tone}`]}`}>
      <svg
        viewBox="0 0 24 24"
        fill="none"
        stroke="currentColor"
        strokeWidth="2"
        strokeLinecap="round"
        strokeLinejoin="round"
        aria-hidden="true"
      >
        {NOTE_ICONS[tone]}
      </svg>
      <span>{children}</span>
    </p>
  );
}

export function Actions({ children, sticky = false }) {
  return <div className={`${styles.actions} ${sticky ? styles.sticky : ''}`}>{children}</div>;
}

export function Label({ children }) {
  return <p className={styles.label}>{children}</p>;
}

export function ChoiceChips({ options, value, onChange, label }) {
  return (
    <div className={styles.chips} role="radiogroup" aria-label={label}>
      {options.map((option) => (
        <button
          key={option.value}
          type="button"
          role="radio"
          aria-checked={value === option.value}
          className={styles.chip}
          onClick={() => onChange(option.value)}
        >
          {value === option.value && (
            <svg width="14" height="14" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M5 12.5 10 17 19 7" fill="none" stroke="currentColor" strokeWidth="3" />
            </svg>
          )}
          {option.label}
        </button>
      ))}
    </div>
  );
}

export function RadioCard({ checked, onChange, title, text, name }) {
  return (
    <label className={`${styles.radioCard} ${checked ? styles.radioChecked : ''}`}>
      <span className={styles.radioText}>
        <strong>{title}</strong>
        {text && <span className={styles.itemMeta}>{text}</span>}
      </span>
      <input
        type="radio"
        name={name}
        checked={checked}
        onChange={onChange}
        className={styles.radio}
      />
    </label>
  );
}
