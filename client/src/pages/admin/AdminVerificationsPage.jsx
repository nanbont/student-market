import { useState } from 'react';
import { useTranslation } from 'react-i18next';
import { useApproveEsnCard, usePendingVerifications, useRejectEsnCard } from '../../api/admin.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './AdminVerificationsPage.module.css';

function ReviewCard({ item }) {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const approve = useApproveEsnCard();
  const reject = useRejectEsnCard();
  const [rejecting, setRejecting] = useState(false);
  const [reason, setReason] = useState('');
  const error = approve.error ?? reject.error;

  const submitRejection = (event) => {
    event.preventDefault();
    reject.mutate({ userId: item.userId, reason });
  };

  return (
    <article className={styles.card}>
      <img
        className={styles.image}
        src={item.imageUrl}
        alt={t('admin.cardOf', { name: item.name })}
      />
      <div>
        <h2 className={styles.name}>{item.name}</h2>
        <p className={styles.muted}>{item.email}</p>
        <p className={styles.muted}>
          {item.university.name} ·{' '}
          {new Date(item.submittedAt).toLocaleString(i18n.resolvedLanguage)}
        </p>
      </div>
      {error && <Alert>{errorMessage(error)}</Alert>}
      {rejecting ? (
        <form className={styles.actions} onSubmit={submitRejection}>
          <TextField
            label={t('admin.reason')}
            value={reason}
            onChange={(event) => setReason(event.target.value)}
            placeholder={t('admin.reasonExample')}
            required
            minLength={3}
          />
          <div className={styles.row}>
            <Button variant="secondary" onClick={() => setRejecting(false)}>
              {t('common.cancel')}
            </Button>
            <Button type="submit" variant="danger" loading={reject.isPending}>
              {t('admin.reject')}
            </Button>
          </div>
        </form>
      ) : (
        <div className={styles.row}>
          <Button variant="secondary" onClick={() => setRejecting(true)}>
            {t('admin.reject')}
          </Button>
          <Button onClick={() => approve.mutate(item.userId)} loading={approve.isPending}>
            {t('admin.approve')}
          </Button>
        </div>
      )}
    </article>
  );
}

export default function AdminVerificationsPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data: items, isPending, error } = usePendingVerifications();

  return (
    <Screen title={t('admin.title')} backTo="/profile">
      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {items?.length === 0 && <p className={styles.muted}>{t('admin.empty')}</p>}
      {items?.map((item) => (
        <ReviewCard key={item.userId} item={item} />
      ))}
    </Screen>
  );
}
