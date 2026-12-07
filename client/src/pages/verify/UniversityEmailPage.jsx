import { Navigate, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useSendCode } from '../../api/verification.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './verify.module.css';

const emailSchema = z.object({
  universityEmail: z.string().trim().pipe(z.email('validation.email')),
});

export default function UniversityEmailPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const sendCode = useSendCode();
  const { register, handleSubmit, formState } = useForm({ resolver: zodResolver(emailSchema) });

  if (user.isVerified) return <Navigate to="/" replace />;

  const domains = user.university.emailDomains.map((domain) => `@${domain}`).join(', ');

  const onSubmit = ({ universityEmail }) =>
    sendCode.mutate(universityEmail, {
      onSuccess: (timing) => navigate('/verify/code', { state: { universityEmail, ...timing } }),
    });

  return (
    <Screen title={t('universityEmail.title')} step={2} backTo="/verify">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <p>{t('universityEmail.intro', { university: user.university.name, domains })}</p>
        <TextField
          label={t('universityEmail.label')}
          type="email"
          autoComplete="email"
          error={formState.errors.universityEmail}
          {...register('universityEmail')}
        />
        {sendCode.isError && <Alert>{errorMessage(sendCode.error)}</Alert>}
        <Button type="submit" loading={sendCode.isPending}>
          {t('universityEmail.submit')}
        </Button>
      </form>
    </Screen>
  );
}
