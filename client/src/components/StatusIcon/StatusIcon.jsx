import styles from './StatusIcon.module.css';

const paths = {
  success: <path d="M7 12.5 10.5 16 17 8.5" />,
  warning: (
    <>
      <path d="M12 7v6" />
      <path d="M12 16.5v.5" />
    </>
  ),
  pending: (
    <>
      <path d="M12 7v5l3 2" />
    </>
  ),
};

export default function StatusIcon({ type }) {
  return (
    <svg className={`${styles.icon} ${styles[type]}`} viewBox="0 0 24 24" aria-hidden="true">
      <circle cx="12" cy="12" r="10" />
      {paths[type]}
    </svg>
  );
}
