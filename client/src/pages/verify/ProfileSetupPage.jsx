import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useForm } from 'react-hook-form';
import { useCurrentUser } from '../../api/auth.js';
import { useUpdateProfile } from '../../api/users.js';
import { useErrorMessage } from '../../lib/errors.js';
import { LANGUAGES } from '../../i18n/languages.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import SelectField from '../../components/SelectField/SelectField.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import styles from './verify.module.css';

const languageOptions = LANGUAGES.map(({ code, name }) => ({ value: code, label: name }));

export default function ProfileSetupPage() {
  const { t, i18n } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const updateProfile = useUpdateProfile();
  const { campuses } = user.university;
  const { register, handleSubmit } = useForm({
    defaultValues: {
      campusId: user.campusId ?? campuses[0]?.id,
      language: i18n.resolvedLanguage,
    },
  });

  const campusOptions = campuses.map((campus) => ({ value: campus.id, label: campus.name }));

  const onSubmit = (values) =>
    updateProfile.mutate(values, {
      onSuccess: () => {
        i18n.changeLanguage(values.language);
        navigate('/', { replace: true });
      },
    });

  return (
    <Screen title={t('profileSetup.title')} step={3} backTo={false}>
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)}>
        <TextField
          label={t('profileSetup.university')}
          value={`${user.university.name} · ${user.university.city}`}
          readOnly
        />
        <SelectField
          label={t('profileSetup.campus')}
          options={campusOptions}
          {...register('campusId')}
        />
        <SelectField
          label={t('language.label')}
          options={languageOptions}
          {...register('language')}
        />
        {updateProfile.isError && <Alert>{errorMessage(updateProfile.error)}</Alert>}
        <Button type="submit" loading={updateProfile.isPending}>
          {t('profileSetup.finish')}
        </Button>
      </form>
    </Screen>
  );
}
