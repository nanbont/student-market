import { useState } from 'react';
import { Link, Navigate, useLocation, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useConfirmCode, useSendCode } from '../../api/verification.js';
import { useErrorMessage } from '../../lib/errors.js';
import { formatMinutesSeconds, useSecondsUntil } from '../../hooks/useSecondsUntil.js';
import Screen from '../../components/Screen/Screen.jsx';
import CodeInput from '../../components/CodeInput/CodeInput.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './verify.module.css';

const CODE_LENGTH = 6;

export default function EnterCodePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { state } = useLocation();
  const errorMessage = useErrorMessage();
  const confirmCode = useConfirmCode();
  const sendCode = useSendCode();
  const [code, setCode] = useState('');
  const [resendAvailableAt, setResendAvailableAt] = useState(state?.resendAvailableAt);
  const secondsUntilResend = useSecondsUntil(resendAvailableAt);

  if (!state?.universityEmail) return <Navigate to="/verify/email" replace />;

  const wrongCode = confirmCode.error?.code === 'CODE_INVALID';
  const codeIsDead = confirmCode.isError && !wrongCode;

  const verify = (event) => {
    event.preventDefault();
    confirmCode.mutate(code, { onSuccess: () => navigate('/verify/done', { replace: true }) });
  };

  const tryAgain = () => {
    setCode('');
    confirmCode.reset();
  };

  const sendNewCode = () =>
    sendCode.mutate(state.universityEmail, {
      onSuccess: (timing) => {
        setResendAvailableAt(timing.resendAvailableAt);
        tryAgain();
      },
    });

  return (
    <Screen title={t('enterCode.title')} step={2} backTo="/verify/email">
      <form className={styles.form} onSubmit={verify}>
        <p>{t('enterCode.sentTo', { email: state.universityEmail })}</p>
        <CodeInput
          value={code}
          onChange={setCode}
          label={t('enterCode.label')}
          invalid={confirmCode.isError}
        />

        {confirmCode.isError && <Alert>{errorMessage(confirmCode.error)}</Alert>}
        {sendCode.isError && <Alert>{errorMessage(sendCode.error)}</Alert>}
        {sendCode.isSuccess && !confirmCode.isError && (
          <Alert tone="success">{t('enterCode.newCodeSent')}</Alert>
        )}

        {wrongCode ? (
          <Button onClick={tryAgain}>{t('enterCode.tryAgain')}</Button>
        ) : (
          !codeIsDead && (
            <>
              <p className={styles.muted}>{t('enterCode.validity')}</p>
              <Button
                type="submit"
                disabled={code.length < CODE_LENGTH}
                loading={confirmCode.isPending}
              >
                {t('enterCode.submit')}
              </Button>
            </>
          )
        )}

        <Button
          variant="secondary"
          onClick={sendNewCode}
          disabled={secondsUntilResend > 0}
          loading={sendCode.isPending}
        >
          {secondsUntilResend > 0
            ? t('enterCode.resendIn', { time: formatMinutesSeconds(secondsUntilResend) })
            : t('enterCode.resend')}
        </Button>

        {confirmCode.isError && (
          <Alert tone="info">
            {t('enterCode.esnHint')} <Link to="/verify/esncard">{t('enterCode.useEsnCard')}</Link>
          </Alert>
        )}
      </form>
    </Screen>
  );
}
