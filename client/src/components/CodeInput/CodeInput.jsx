import styles from './CodeInput.module.css';

const LENGTH = 6;

export default function CodeInput({ value, onChange, label, invalid }) {
  const digits = value.padEnd(LENGTH).split('');

  return (
    <div className={styles.wrapper}>
      <input
        className={styles.input}
        value={value}
        onChange={(event) => onChange(event.target.value.replace(/\D/g, '').slice(0, LENGTH))}
        inputMode="numeric"
        autoComplete="one-time-code"
        maxLength={LENGTH}
        aria-label={label}
        aria-invalid={invalid}
        autoFocus
      />
      <div className={styles.boxes} aria-hidden="true">
        {digits.map((digit, index) => (
          <span
            key={index}
            className={[
              styles.box,
              index === value.length && styles.current,
              invalid && styles.invalid,
            ]
              .filter(Boolean)
              .join(' ')}
          >
            {digit.trim()}
          </span>
        ))}
      </div>
    </div>
  );
}
