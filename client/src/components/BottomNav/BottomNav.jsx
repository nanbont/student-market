import { NavLink } from 'react-router';
import { useTranslation } from 'react-i18next';
import { HomeIcon, MapIcon, PlusIcon, MessagesIcon, ProfileIcon } from './icons.jsx';
import styles from './BottomNav.module.css';

const items = [
  { to: '/', labelKey: 'nav.home', icon: <HomeIcon />, end: true },
  { to: '/map', labelKey: 'nav.map', icon: <MapIcon /> },
  { to: '/sell', labelKey: 'nav.sell', icon: <PlusIcon />, primary: true },
  { to: '/messages', labelKey: 'nav.messages', icon: <MessagesIcon /> },
  { to: '/profile', labelKey: 'nav.profile', icon: <ProfileIcon /> },
];

const linkClassName =
  (primary) =>
  ({ isActive }) =>
    [styles.link, primary && styles.primary, isActive && styles.active].filter(Boolean).join(' ');

export default function BottomNav() {
  const { t } = useTranslation();

  return (
    <nav className={styles.nav} aria-label={t('nav.main')}>
      <ul className={styles.list}>
        {items.map(({ to, labelKey, icon, end, primary }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClassName(primary)}>
              <span className={styles.icon}>{icon}</span>
              <span className={primary ? 'visually-hidden' : styles.label}>{t(labelKey)}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
