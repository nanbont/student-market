import { useTranslation } from 'react-i18next';
import styles from './ChipGroup.module.css';

export default function ChipGroup({ label, options, value, onChange, multiple = false, error }) {
  const { t } = useTranslation();
  const selected = multiple ? (value ?? []) : [value];

  const toggle = (option) => {
    if (!multiple) return onChange(option);
    onChange(
      selected.includes(option)
        ? selected.filter((item) => item !== option)
        : [...selected, option],
    );
  };

  return (
    <fieldset className={styles.group}>
      <legend className={styles.legend}>{label}</legend>
      <div className={styles.chips}>
        {options.map((option) => (
          <button
            key={option.value}
            type="button"
            className={styles.chip}
            aria-pressed={selected.includes(option.value)}
            onClick={() => toggle(option.value)}
          >
            {option.label}
          </button>
        ))}
      </div>
      {error?.message && (
        <p className={styles.error} role="alert">
          {t(error.message, { defaultValue: error.message })}
        </p>
      )}
    </fieldset>
  );
}
