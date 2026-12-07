import { useEffect, useState } from 'react';
import { Navigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useUploadEsnCard } from '../../api/verification.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import Button from '../../components/Button/Button.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import StatusIcon from '../../components/StatusIcon/StatusIcon.jsx';
import styles from './verify.module.css';

function InReview() {
  const { t } = useTranslation();
  return (
    <div className={styles.center}>
      <StatusIcon type="pending" />
      <h2 className={styles.heading}>{t('esnCard.inReview.title')}</h2>
      <p className={styles.muted}>{t('esnCard.inReview.text')}</p>
      <div className={styles.actions}>
        <ButtonLink to="/" variant="secondary">
          {t('esnCard.inReview.browse')}
        </ButtonLink>
      </div>
    </div>
  );
}

function Rejected({ reason, onUploadAgain }) {
  const { t } = useTranslation();
  return (
    <div className={styles.center}>
      <StatusIcon type="warning" />
      <h2 className={styles.heading}>{t('esnCard.rejected.title')}</h2>
      <dl className={styles.reason}>
        <dt className={styles.muted}>{t('esnCard.rejected.reason')}</dt>
        <dd>{reason}</dd>
      </dl>
      <p className={styles.muted}>{t('esnCard.rejected.tip')}</p>
      <div className={styles.actions}>
        <Button onClick={onUploadAgain}>{t('esnCard.rejected.uploadAgain')}</Button>
        <ButtonLink to="/verify/email" variant="secondary">
          {t('esnCard.rejected.useEmail')}
        </ButtonLink>
      </div>
    </div>
  );
}

function UploadForm() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const upload = useUploadEsnCard();
  const [photo, setPhoto] = useState(null);
  const [preview, setPreview] = useState(null);

  useEffect(() => () => preview && URL.revokeObjectURL(preview), [preview]);

  const choosePhoto = (file) => {
    setPhoto(file);
    setPreview(file ? URL.createObjectURL(file) : null);
  };

  const submit = (event) => {
    event.preventDefault();
    upload.mutate(photo);
  };

  return (
    <form className={styles.form} onSubmit={submit}>
      <p>{t('esnCard.intro')}</p>
      <div className={styles.photo}>
        {preview ? <img src={preview} alt={t('esnCard.previewAlt')} /> : t('esnCard.noPhoto')}
      </div>
      <input
        id="esncard-photo"
        className={styles.fileInput}
        type="file"
        accept="image/jpeg,image/png,image/webp"
        capture="environment"
        onChange={(event) => choosePhoto(event.target.files[0] ?? null)}
      />
      <label htmlFor="esncard-photo" className={styles.fileButton}>
        {photo ? t('esnCard.retake') : t('esnCard.takePhoto')}
      </label>
      {upload.isError && <Alert>{errorMessage(upload.error)}</Alert>}
      <Button type="submit" disabled={!photo} loading={upload.isPending}>
        {t('esnCard.submit')}
      </Button>
      <p className={styles.muted}>{t('esnCard.reviewTime')}</p>
    </form>
  );
}

export default function EsnCardPage() {
  const { t } = useTranslation();
  const { data: user } = useCurrentUser();
  const [uploadAgain, setUploadAgain] = useState(false);
  const { status, method, rejectionReason } = user.verification;

  if (user.isVerified) return <Navigate to="/" replace />;

  const isEsnCard = method === 'esncard';
  const content =
    isEsnCard && status === 'pending' ? (
      <InReview />
    ) : isEsnCard && status === 'rejected' && !uploadAgain ? (
      <Rejected reason={rejectionReason} onUploadAgain={() => setUploadAgain(true)} />
    ) : (
      <UploadForm />
    );

  return (
    <Screen title={t('esnCard.title')} step={2} backTo="/verify">
      {content}
    </Screen>
  );
}
