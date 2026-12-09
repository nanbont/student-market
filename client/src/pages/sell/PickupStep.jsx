import { useState } from 'react';
import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useUpdateListing } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import RadioCard from '../../components/RadioCard/RadioCard.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import DraftLoader from './DraftLoader.jsx';
import { stepPath } from './sellSteps.js';
import styles from './sell.module.css';

function PickupForm({ listing }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const update = useUpdateListing(listing.id);
  const [spotId, setSpotId] = useState(listing.pickupSpotId ?? '');
  const [triedToContinue, setTriedToContinue] = useState(false);

  const campus = user.university.campuses.find((item) => item.id === listing.campusId);
  const spots = campus?.pickupSpots ?? [];

  const submit = (event) => {
    event.preventDefault();
    setTriedToContinue(true);
    if (!spotId) return;
    update.mutate({ pickupSpotId: spotId }, { onSuccess: () => navigate('/sell/preview') });
  };

  return (
    <Screen
      title={t('pickup.title')}
      step={4}
      totalSteps={4}
      backTo={stepPath(listing.id, 'photos')}
    >
      <form className={styles.form} onSubmit={submit}>
        <fieldset className={styles.choices}>
          <legend className={styles.legend}>{t('pickup.intro')}</legend>
          {spots.map((spot, index) => (
            <RadioCard
              key={spot.id}
              name="pickupSpot"
              value={spot.id}
              checked={spotId === spot.id}
              onChange={() => setSpotId(spot.id)}
              title={`${index + 1} · ${spot.name}`}
              description={campus.name}
            />
          ))}
        </fieldset>
        {triedToContinue && !spotId && <Alert>{t('validation.pickupRequired')}</Alert>}
        {update.isError && <Alert>{errorMessage(update.error)}</Alert>}
        <Button type="submit" loading={update.isPending}>
          {t('common.continue')}
        </Button>
      </form>
    </Screen>
  );
}

export default function PickupStep() {
  return <DraftLoader>{(listing) => <PickupForm listing={listing} />}</DraftLoader>;
}
