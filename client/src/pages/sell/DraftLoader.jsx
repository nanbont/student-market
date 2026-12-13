import { useParams } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useDraftListing } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import Screen from '../../components/Screen/Screen.jsx';
import Alert from '../../components/Alert/Alert.jsx';

export default function DraftLoader({ children }) {
  const { t } = useTranslation();
  const { id } = useParams();
  const errorMessage = useErrorMessage();
  const { data: listing, isPending, error } = useDraftListing(id);

  if (isPending) return <Screen title={t('newListing.title')}>{t('common.loading')}</Screen>;
  if (error) {
    return (
      <Screen title={t('newListing.title')} backTo="/listings/mine">
        <Alert>{errorMessage(error)}</Alert>
      </Screen>
    );
  }
  return children(listing);
}
