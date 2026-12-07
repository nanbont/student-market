import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader/PageHeader.jsx';

export default function MessagesPage() {
  const { t } = useTranslation();
  return <PageHeader title={t('messages.title')} subtitle={t('messages.comingSoon')} />;
}
