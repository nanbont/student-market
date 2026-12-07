import { useEffect, useState } from 'react';
import { apiRequest } from '../../lib/api.js';
import styles from './ApiStatus.module.css';

export default function ApiStatus() {
  const [health, setHealth] = useState(null);
  const [failed, setFailed] = useState(false);

  useEffect(() => {
    apiRequest('/health')
      .then(setHealth)
      .catch(() => setFailed(true));
  }, []);

  if (failed) return <p className={styles.error}>API not reachable</p>;
  if (!health) return <p className={styles.status}>Checking API…</p>;

  return (
    <p className={styles.status}>
      API {health.status}, database {health.database}
    </p>
  );
}
