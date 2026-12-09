import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useCreateListing } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { LISTING_TYPES } from '../../lib/listingOptions.js';
import Screen from '../../components/Screen/Screen.jsx';
import RadioCard from '../../components/RadioCard/RadioCard.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import VerifyPrompt from '../../components/VerifyPrompt/VerifyPrompt.jsx';
import { stepPath } from './sellSteps.js';
import styles from './sell.module.css';

export default function SellPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const createListing = useCreateListing();
  const [type, setType] = useState('sell');

  const submit = (event) => {
    event.preventDefault();
    createListing.mutate(type, {
      onSuccess: ({ listing }) =>
        navigate(stepPath(listing.id, type === 'giveaway' ? 'photos' : 'details')),
    });
  };

  return (
    <Screen title={t('newListing.title')} step={1} totalSteps={4} backTo="/">
      <form className={styles.form} onSubmit={submit}>
        <fieldset className={styles.choices}>
          <legend className={styles.legend}>{t('newListing.whatToDo')}</legend>
          {LISTING_TYPES.map((option) => (
            <RadioCard
              key={option}
              name="type"
              value={option}
              checked={type === option}
              onChange={() => setType(option)}
              title={t(`listingTypes.${option}.title`)}
              description={t(`listingTypes.${option}.description`)}
            />
          ))}
        </fieldset>
        {createListing.isError && <Alert>{errorMessage(createListing.error)}</Alert>}
        <Button type="submit" loading={createListing.isPending}>
          {t('common.continue')}
        </Button>
      </form>
      {!user.isVerified && <VerifyPrompt action="post" onClose={() => navigate('/')} />}
    </Screen>
  );
}
