import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './RangeCalendar.module.css';

const dayStart = (date) => {
  const copy = new Date(date);
  copy.setHours(0, 0, 0, 0);
  return copy;
};
const sameDay = (a, b) => a && b && dayStart(a).getTime() === dayStart(b).getTime();

export default function RangeCalendar({ start, end, onChange, min, max, readOnly = false }) {
  const { t, i18n } = useTranslation();
  const language = i18n.resolvedLanguage;
  const [month, setMonth] = useState(() => {
    const first = dayStart(start ?? min ?? new Date());
    first.setDate(1);
    return first;
  });

  const monday = new Date(2024, 0, 1);
  const weekdays = Array.from({ length: 7 }, (_, index) =>
    new Date(monday.getFullYear(), 0, 1 + index).toLocaleDateString(language, {
      weekday: 'narrow',
    }),
  );
  const leading = (month.getDay() + 6) % 7;
  const daysInMonth = new Date(month.getFullYear(), month.getMonth() + 1, 0).getDate();
  const cells = [
    ...Array.from({ length: leading }, () => null),
    ...Array.from(
      { length: daysInMonth },
      (_, index) => new Date(month.getFullYear(), month.getMonth(), index + 1),
    ),
  ];

  const disabled = (date) =>
    (min && dayStart(date) < dayStart(min)) || (max && dayStart(date) > dayStart(max));
  const inRange = (date) => start && end && date >= dayStart(start) && date <= dayStart(end);

  const pick = (date) => {
    if (readOnly || disabled(date)) return;
    if (!start || end || date < dayStart(start)) onChange({ start: date, end: null });
    else onChange({ start, end: date });
  };

  const shift = (delta) => setMonth(new Date(month.getFullYear(), month.getMonth() + delta, 1));

  return (
    <div className={styles.calendar}>
      <div className={styles.header}>
        <span className={styles.month}>
          {month.toLocaleDateString(language, { month: 'long', year: 'numeric' })}
        </span>
        <span className={styles.nav}>
          <button type="button" onClick={() => shift(-1)} aria-label={t('calendar.previous')}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="M15 5 8 12l7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
          <button type="button" onClick={() => shift(1)} aria-label={t('calendar.next')}>
            <svg width="20" height="20" viewBox="0 0 24 24" aria-hidden="true">
              <path d="m9 5 7 7-7 7" fill="none" stroke="currentColor" strokeWidth="2" />
            </svg>
          </button>
        </span>
      </div>
      <div className={styles.grid}>
        {weekdays.map((day, index) => (
          <span key={index} className={styles.weekday} aria-hidden="true">
            {day}
          </span>
        ))}
        {cells.map((date, index) =>
          date ? (
            <button
              key={index}
              type="button"
              className={[
                styles.day,
                inRange(date) && styles.range,
                (sameDay(date, start) || sameDay(date, end)) && styles.edge,
              ]
                .filter(Boolean)
                .join(' ')}
              disabled={disabled(date)}
              aria-pressed={Boolean(inRange(date) || sameDay(date, start))}
              aria-label={date.toLocaleDateString(language, { dateStyle: 'full' })}
              onClick={() => pick(date)}
            >
              {date.getDate()}
            </button>
          ) : (
            <span key={index} />
          ),
        )}
      </div>
    </div>
  );
}
