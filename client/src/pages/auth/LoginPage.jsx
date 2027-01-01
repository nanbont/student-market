import { Link, useLocation, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useLogin } from '../../api/auth.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './authForm.module.css';

const loginSchema = z.object({
  email: z.string().trim().pipe(z.email('validation.email')),
  password: z.string().min(1, 'validation.passwordRequired'),
});

export default function LoginPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const location = useLocation();
  const errorMessage = useErrorMessage();
  const login = useLogin();
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(loginSchema) });

  const onSubmit = (values) =>
    login.mutate(values, {
      onSuccess: () => navigate(location.state?.from ?? '/', { replace: true }),
    });

  return (
    <Screen title={t('login.title')} backTo="/welcome">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.intro}>
          <h2 className={styles.heading}>{t('login.heading')}</h2>
          <p className={styles.lead}>{t('login.lead')}</p>
        </div>
        {location.state?.passwordChanged && <Alert tone="success">{t('resetPassword.done')}</Alert>}
        <TextField
          label={t('login.email')}
          type="email"
          autoComplete="email"
          placeholder={t('login.emailPlaceholder')}
          error={formState.errors.email}
          {...register('email')}
        />
        <TextField
          label={t('login.password')}
          type="password"
          autoComplete="current-password"
          placeholder={t('login.passwordPlaceholder')}
          error={formState.errors.password}
          {...register('password')}
        />
        {login.isError && <Alert>{errorMessage(login.error)}</Alert>}
        <Link to="/forgot-password" className={styles.inlineLink}>
          {t('login.forgotPassword')}
        </Link>
        <Button type="submit" loading={login.isPending}>
          {t('login.submit')}
        </Button>
        <p className={styles.footer}>
          {t('login.newHere')} <Link to="/signup">{t('login.createAccount')}</Link>
        </p>
      </form>
    </Screen>
  );
}
