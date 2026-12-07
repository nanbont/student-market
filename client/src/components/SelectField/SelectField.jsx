import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import fieldStyles from '../TextField/TextField.module.css';

export default function SelectField({ label, error, options, placeholder, ...selectProps }) {
  const { t } = useTranslation();
  const id = useId();
  const messageId = `${id}-message`;

  return (
    <div className={fieldStyles.field}>
      <label htmlFor={id} className={fieldStyles.label}>
        {label}
      </label>
      <select
        id={id}
        className={fieldStyles.input}
        aria-invalid={Boolean(error)}
        aria-describedby={error ? messageId : undefined}
        {...selectProps}
      >
        {placeholder && <option value="">{placeholder}</option>}
        {options.map((option) => (
          <option key={option.value} value={option.value}>
            {option.label}
          </option>
        ))}
      </select>
      {error?.message && (
        <p id={messageId} className={fieldStyles.error}>
          {t(error.message, { defaultValue: error.message })}
        </p>
      )}
    </div>
  );
}
