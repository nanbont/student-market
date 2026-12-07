import { NavLink } from 'react-router';
import { HomeIcon, MapIcon, PlusIcon, MessagesIcon, ProfileIcon } from './icons.jsx';
import styles from './BottomNav.module.css';

const items = [
  { to: '/', label: 'Home', icon: <HomeIcon />, end: true },
  { to: '/map', label: 'Map', icon: <MapIcon /> },
  { to: '/sell', label: 'Sell', icon: <PlusIcon />, primary: true },
  { to: '/messages', label: 'Messages', icon: <MessagesIcon /> },
  { to: '/profile', label: 'Profile', icon: <ProfileIcon /> },
];

const linkClassName =
  (primary) =>
  ({ isActive }) =>
    [styles.link, primary && styles.primary, isActive && styles.active].filter(Boolean).join(' ');

export default function BottomNav() {
  return (
    <nav className={styles.nav} aria-label="Main">
      <ul className={styles.list}>
        {items.map(({ to, label, icon, end, primary }) => (
          <li key={to}>
            <NavLink to={to} end={end} className={linkClassName(primary)}>
              <span className={styles.icon}>{icon}</span>
              <span className={styles.label}>{label}</span>
            </NavLink>
          </li>
        ))}
      </ul>
    </nav>
  );
}
