import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useForgotPassword } from '../../api/auth.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './authForm.module.css';

const forgotPasswordSchema = z.object({
  email: z.string().trim().pipe(z.email('validation.email')),
});

export default function ForgotPasswordPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const forgotPassword = useForgotPassword();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(forgotPasswordSchema),
  });

  return (
    <Screen title={t('forgotPassword.title')} backTo="/login">
      <form
        className={styles.form}
        onSubmit={handleSubmit((values) => forgotPassword.mutate(values))}
        noValidate
      >
        <div className={`${styles.intro} ${styles.centered}`}>
          <span className={styles.iconCircle} aria-hidden="true">
            <svg width="32" height="32" viewBox="0 0 24 24">
              <rect
                x="3"
                y="5"
                width="18"
                height="14"
                rx="3"
                fill="none"
                stroke="currentColor"
                strokeWidth="1.8"
              />
              <path d="m4 7 8 6 8-6" fill="none" stroke="currentColor" strokeWidth="1.8" />
            </svg>
          </span>
          <h2 className={styles.heading}>{t('forgotPassword.heading')}</h2>
          <p className={styles.lead}>{t('forgotPassword.intro')}</p>
        </div>
        <TextField
          label={t('forgotPassword.email')}
          type="email"
          autoComplete="email"
          error={formState.errors.email}
          {...register('email')}
        />
        {forgotPassword.isSuccess && <Alert tone="success">{t('forgotPassword.sent')}</Alert>}
        {forgotPassword.isError && <Alert>{errorMessage(forgotPassword.error)}</Alert>}
        <Button type="submit" loading={forgotPassword.isPending}>
          {t('forgotPassword.submit')}
        </Button>
        <Alert tone="info">{t('forgotPassword.validity')}</Alert>
      </form>
    </Screen>
  );
}
