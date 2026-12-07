import styles from './Alert.module.css';

export default function Alert({ tone = 'error', children }) {
  return (
    <div className={`${styles.alert} ${styles[tone]}`} role={tone === 'error' ? 'alert' : 'status'}>
      {children}
    </div>
  );
}
