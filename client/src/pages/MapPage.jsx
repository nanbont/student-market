import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader/PageHeader.jsx';

export default function MapPage() {
  const { t } = useTranslation();
  return <PageHeader title={t('map.title')} subtitle={t('map.comingSoon')} />;
}
