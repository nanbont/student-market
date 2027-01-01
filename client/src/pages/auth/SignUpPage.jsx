import { useEffect } from 'react';
import { useNavigate } from 'react-router';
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
  const { register, handleSubmit, formState, setError, setValue } = useForm({
    resolver: zodResolver(signUpSchema),
  });

  // With a single university there is nothing to choose, so the field is hidden
  // and filled in, as in the design (S2.1). With more, the student picks one.
  const onlyUniversity = universities.length === 1 ? universities[0] : null;
  useEffect(() => {
    if (onlyUniversity) setValue('universityId', onlyUniversity.id);
  }, [onlyUniversity, setValue]);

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
        {onlyUniversity ? (
          <input type="hidden" {...register('universityId')} />
        ) : (
          <SelectField
            label={t('signUp.university')}
            placeholder={t('signUp.chooseUniversity')}
            options={universityOptions}
            error={formState.errors.universityId}
            {...register('universityId')}
          />
        )}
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
      </form>
    </Screen>
  );
}
