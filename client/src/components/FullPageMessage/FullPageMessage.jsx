import styles from './FullPageMessage.module.css';

export default function FullPageMessage({ children }) {
  return (
    <main className={styles.page} aria-live="polite">
      {children}
    </main>
  );
}
