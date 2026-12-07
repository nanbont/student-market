import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import ApiStatus from '../components/ApiStatus/ApiStatus.jsx';

export default function HomePage() {
  const { t } = useTranslation();
  return (
    <>
      <PageHeader title={t('app.name')} subtitle={t('app.tagline')} />
      <ApiStatus />
    </>
  );
}
