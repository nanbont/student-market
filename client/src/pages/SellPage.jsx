import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader/PageHeader.jsx';

export default function SellPage() {
  const { t } = useTranslation();
  return <PageHeader title={t('sell.title')} subtitle={t('sell.comingSoon')} />;
}
