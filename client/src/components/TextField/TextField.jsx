import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './TextField.module.css';

export default function TextField({ label, error, hint, ...inputProps }) {
  const { t } = useTranslation();
  const id = useId();
  const messageId = `${id}-message`;
  const message = error?.message ? t(error.message, { defaultValue: error.message }) : hint;

  return (
    <div className={styles.field}>
      <label htmlFor={id} className={styles.label}>
        {label}
      </label>
      <input
        id={id}
        className={styles.input}
        aria-invalid={Boolean(error)}
        aria-describedby={message ? messageId : undefined}
        {...inputProps}
      />
      {message && (
        <p id={messageId} className={error ? styles.error : styles.hint}>
          {message}
        </p>
      )}
    </div>
  );
}
