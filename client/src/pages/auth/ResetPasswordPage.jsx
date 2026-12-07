import { Link, useNavigate, useSearchParams } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useResetPassword } from '../../api/auth.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './authForm.module.css';

const resetPasswordSchema = z
  .object({
    password: z
      .string()
      .min(8, 'validation.passwordTooShort')
      .max(128, 'validation.passwordTooLong'),
    confirmPassword: z.string(),
  })
  .refine((values) => values.password === values.confirmPassword, {
    path: ['confirmPassword'],
    message: 'validation.passwordsDontMatch',
  });

export default function ResetPasswordPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const [searchParams] = useSearchParams();
  const token = searchParams.get('token');
  const errorMessage = useErrorMessage();
  const resetPassword = useResetPassword();
  const { register, handleSubmit, formState } = useForm({
    resolver: zodResolver(resetPasswordSchema),
  });

  const onSubmit = ({ password }) =>
    resetPassword.mutate(
      { token, password },
      { onSuccess: () => navigate('/login', { replace: true, state: { passwordChanged: true } }) },
    );

  if (!token) {
    return (
      <Screen title={t('resetPassword.title')} backTo="/login">
        <Alert>{t('errors.RESET_LINK_INVALID')}</Alert>
        <Link to="/forgot-password">{t('resetPassword.requestNew')}</Link>
      </Screen>
    );
  }

  return (
    <Screen title={t('resetPassword.title')} backTo="/login">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label={t('resetPassword.password')}
          type="password"
          autoComplete="new-password"
          hint={t('signUp.passwordHint')}
          error={formState.errors.password}
          {...register('password')}
        />
        <TextField
          label={t('resetPassword.confirmPassword')}
          type="password"
          autoComplete="new-password"
          error={formState.errors.confirmPassword}
          {...register('confirmPassword')}
        />
        {resetPassword.isError && (
          <Alert>
            {errorMessage(resetPassword.error)}{' '}
            <Link to="/forgot-password">{t('resetPassword.requestNew')}</Link>
          </Alert>
        )}
        <Button type="submit" loading={resetPassword.isPending}>
          {t('resetPassword.submit')}
        </Button>
      </form>
    </Screen>
  );
}
