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
        <p>{t('forgotPassword.intro')}</p>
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
        <p className={styles.footer}>{t('forgotPassword.validity')}</p>
      </form>
    </Screen>
  );
}
