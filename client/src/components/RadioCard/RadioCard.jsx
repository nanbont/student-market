import styles from './RadioCard.module.css';

export default function RadioCard({ title, description, ...inputProps }) {
  return (
    <label className={styles.card}>
      <input type="radio" className={styles.radio} {...inputProps} />
      <span>
        <span className={styles.title}>{title}</span>
        <span className={styles.description}>{description}</span>
      </span>
    </label>
  );
}
