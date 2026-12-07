import { Outlet } from 'react-router';
import { useCurrentUser } from '../api/auth.js';
import BottomNav from '../components/BottomNav/BottomNav.jsx';
import VerificationBanner from '../components/VerificationBanner/VerificationBanner.jsx';
import styles from './AppLayout.module.css';

export default function AppLayout() {
  const { data: user } = useCurrentUser();

  return (
    <div className={styles.shell}>
      <main className={styles.content}>
        <VerificationBanner user={user} />
        <Outlet />
      </main>
      <BottomNav />
    </div>
  );
}
