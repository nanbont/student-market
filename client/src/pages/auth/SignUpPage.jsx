import { Link, useNavigate } from 'react-router';
import { useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useRegister } from '../../api/auth.js';
import { useUniversities } from '../../api/universities.js';
import { applyFieldErrors, useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import SelectField from '../../components/SelectField/SelectField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './authForm.module.css';

const signUpSchema = z.object({
  name: z.string().trim().min(2, 'validation.nameTooShort').max(80, 'validation.nameTooLong'),
  email: z.string().trim().pipe(z.email('validation.email')),
  universityId: z.string().min(1, 'validation.universityRequired'),
  password: z.string().min(8, 'validation.passwordTooShort').max(128, 'validation.passwordTooLong'),
});

export default function SignUpPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const signUp = useRegister();
  const { data: universities = [] } = useUniversities();
  const { register, handleSubmit, formState, setError } = useForm({
    resolver: zodResolver(signUpSchema),
  });

  const universityOptions = universities.map((university) => ({
    value: university.id,
    label: `${university.name} · ${university.city}`,
  }));

  const onSubmit = (values) =>
    signUp.mutate(values, {
      onSuccess: () => navigate('/verify', { replace: true }),
      onError: (error) => applyFieldErrors(error, setError),
    });

  const showFormError = signUp.isError && signUp.error.code !== 'VALIDATION_ERROR';

  return (
    <Screen title={t('signUp.title')} step={1} backTo="/welcome">
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <div className={styles.intro}>
          <h2 className={styles.heading}>{t('signUp.heading')}</h2>
          <p className={styles.lead}>{t('signUp.lead')}</p>
        </div>
        <TextField
          label={t('signUp.name')}
          autoComplete="name"
          error={formState.errors.name}
          {...register('name')}
        />
        <TextField
          label={t('signUp.email')}
          type="email"
          autoComplete="email"
          error={formState.errors.email}
          {...register('email')}
        />
        <SelectField
          label={t('signUp.university')}
          placeholder={t('signUp.chooseUniversity')}
          options={universityOptions}
          error={formState.errors.universityId}
          {...register('universityId')}
        />
        <TextField
          label={t('signUp.password')}
          type="password"
          autoComplete="new-password"
          hint={t('signUp.passwordHint')}
          error={formState.errors.password}
          {...register('password')}
        />
        {showFormError && <Alert>{errorMessage(signUp.error)}</Alert>}
        <Button type="submit" loading={signUp.isPending}>
          {t('common.continue')}
        </Button>
        <p className={styles.footer}>{t('signUp.terms')}</p>
        <p className={styles.footer}>
          {t('signUp.haveAccount')} <Link to="/login">{t('signUp.logIn')}</Link>
        </p>
      </form>
    </Screen>
  );
}
