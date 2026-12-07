import { Link } from 'react-router';
import { useTranslation } from 'react-i18next';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import styles from './NotFoundPage.module.css';

export default function NotFoundPage() {
  const { t } = useTranslation();
  return (
    <main className={styles.page}>
      <PageHeader title={t('notFound.title')} subtitle={t('notFound.subtitle')} />
      <Link to="/">{t('notFound.back')}</Link>
    </main>
  );
}
