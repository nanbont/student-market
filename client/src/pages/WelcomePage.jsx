import { Link } from 'react-router';
import styles from './WelcomePage.module.css';

export default function WelcomePage() {
  return (
    <main className={styles.page}>
      <h1 className={styles.title}>Student Market</h1>
      <p className={styles.tagline}>
        Buy, sell, rent and give away things with verified students near your campus.
      </p>
      <Link to="/" className={styles.button}>
        Start browsing
      </Link>
    </main>
  );
}
