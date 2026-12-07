import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import Dialog from '../Dialog/Dialog.jsx';
import Button from '../Button/Button.jsx';

export default function VerifyPrompt({ action, onClose }) {
  const { t } = useTranslation();
  const navigate = useNavigate();

  return (
    <Dialog
      title={t(`verifyPrompt.${action}.title`)}
      onClose={onClose}
      actions={
        <>
          <Button variant="secondary" onClick={onClose}>
            {t('verifyPrompt.notNow')}
          </Button>
          <Button onClick={() => navigate('/verify')}>{t('verifyPrompt.verifyNow')}</Button>
        </>
      }
    >
      {t(`verifyPrompt.${action}.text`)}
    </Dialog>
  );
}
