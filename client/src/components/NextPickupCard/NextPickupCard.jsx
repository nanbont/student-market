import { useState } from 'react';
import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useMyReservations } from '../../api/reservations.js';
import styles from './NextPickupCard.module.css';

export default function NextPickupCard() {
  const { t, i18n } = useTranslation();
  const { data } = useMyReservations();

  const [now] = useState(() => Date.now());
  const next = [...(data?.asBuyer ?? []), ...(data?.asSeller ?? [])]
    .filter((item) => item.status === 'confirmed' && new Date(item.pickupAt).getTime() > now)
    .sort((a, b) => new Date(a.pickupAt) - new Date(b.pickupAt))[0];

  if (!next) return null;

  const when = new Date(next.pickupAt);
  const language = i18n.resolvedLanguage;
  const today = new Date(now);
  const tomorrow = new Date(now + 24 * 60 * 60 * 1000);
  const sameDay = (a, b) => a.toDateString() === b.toDateString();
  const time = when.toLocaleTimeString(language, {
    hour: '2-digit',
    minute: '2-digit',
    hourCycle: 'h23',
  });
  const day = sameDay(when, today)
    ? t('home.today')
    : sameDay(when, tomorrow)
      ? t('home.tomorrow')
      : when.toLocaleDateString(language, { weekday: 'short', day: 'numeric', month: 'short' });
  const photo = next.listing?.photos?.[0];

  return (
    <Link to="/reservations" className={styles.card}>
      {photo ? (
        <img className={styles.photo} src={photo.url} alt="" />
      ) : (
        <span className={styles.photo} />
      )}
      <span className={styles.text}>
        <span className={styles.title}>{t('home.nextPickup')}</span>
        <span className={styles.meta}>
          {next.listing?.title} · {day}, {time}
        </span>
      </span>
      <span className={styles.action}>{t('home.showCode')}</span>
    </Link>
  );
}
