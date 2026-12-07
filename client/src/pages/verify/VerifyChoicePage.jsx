import { useState } from 'react';
import { Navigate, useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import Screen from '../../components/Screen/Screen.jsx';
import RadioCard from '../../components/RadioCard/RadioCard.jsx';
import Button from '../../components/Button/Button.jsx';
import styles from './verify.module.css';

const destinations = { email: '/verify/email', esncard: '/verify/esncard', later: '/' };

export default function VerifyChoicePage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();
  const [method, setMethod] = useState('email');

  if (user.isVerified) return <Navigate to="/" replace />;

  const choices = ['email', 'esncard', 'later'];

  return (
    <Screen title={t('verifyChoice.title')} step={2} backTo="/">
      <form
        className={styles.form}
        onSubmit={(event) => {
          event.preventDefault();
          navigate(destinations[method]);
        }}
      >
        <p>{t('verifyChoice.intro')}</p>
        <fieldset className={styles.choices}>
          <legend className="visually-hidden">{t('verifyChoice.title')}</legend>
          {choices.map((choice) => (
            <RadioCard
              key={choice}
              name="method"
              value={choice}
              checked={method === choice}
              onChange={() => setMethod(choice)}
              title={t(`verifyChoice.${choice}.title`)}
              description={t(`verifyChoice.${choice}.description`)}
            />
          ))}
        </fieldset>
        <Button type="submit">{t('common.continue')}</Button>
      </form>
    </Screen>
  );
}
