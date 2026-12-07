import styles from './Button.module.css';

export default function Button({
  variant = 'primary',
  loading = false,
  className,
  children,
  ...props
}) {
  const classes = [styles.button, styles[variant], className].filter(Boolean).join(' ');
  return (
    <button type="button" className={classes} disabled={loading || props.disabled} {...props}>
      {loading ? <span className={styles.spinner} aria-hidden="true" /> : null}
      {children}
    </button>
  );
}
