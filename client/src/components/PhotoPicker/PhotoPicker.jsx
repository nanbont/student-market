import { useId } from 'react';
import { useTranslation } from 'react-i18next';
import styles from './PhotoPicker.module.css';

export default function PhotoPicker({ photos, max, onAdd, onRemove, busy, error }) {
  const { t } = useTranslation();
  const inputId = useId();
  const canAdd = photos.length < max;

  const addFiles = (event) => {
    const files = Array.from(event.target.files ?? []).slice(0, max - photos.length);
    if (files.length) onAdd(files);
    event.target.value = '';
  };

  return (
    <div className={styles.picker}>
      <ul className={styles.grid}>
        {photos.map((photo, index) => (
          <li key={photo.id} className={styles.item}>
            <img src={photo.url} alt={t('photos.photoNumber', { number: index + 1 })} />
            <button
              type="button"
              className={styles.remove}
              onClick={() => onRemove(photo.id)}
              aria-label={t('photos.remove', { number: index + 1 })}
            >
              ×
            </button>
          </li>
        ))}
        {canAdd && (
          <li className={styles.item}>
            <input
              id={inputId}
              className={styles.input}
              type="file"
              accept="image/jpeg,image/png,image/webp"
              multiple
              onChange={addFiles}
              disabled={busy}
            />
            <label htmlFor={inputId} className={styles.add}>
              <span aria-hidden="true">{busy ? '…' : '+'}</span>
              <span className="visually-hidden">{t('photos.add')}</span>
            </label>
          </li>
        )}
      </ul>
      <p className={error ? styles.error : styles.hint} role={error ? 'alert' : undefined}>
        {error ?? t('photos.hint', { max })}
      </p>
    </div>
  );
}
