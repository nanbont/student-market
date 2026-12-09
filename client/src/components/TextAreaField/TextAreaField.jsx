import { useId } from 'react';
import fieldStyles from '../TextField/TextField.module.css';
import styles from './TextAreaField.module.css';

export default function TextAreaField({ label, hint, ...textareaProps }) {
  const id = useId();
  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <textarea
        id={id}
        className={`${fieldStyles.input} ${styles.textarea}`}
        aria-describedby={hint ? `${id}-hint` : undefined}
        {...textareaProps}
      />
      {hint && (
        <p id={`${id}-hint`} className={fieldStyles.hint}>
          {hint}
        </p>
      )}
    </div>
  );
}
