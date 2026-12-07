import { Outlet } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../api/auth.js';
import { useUserLanguageSync } from '../i18n/useLanguage.js';
import FullPageMessage from '../components/FullPageMessage/FullPageMessage.jsx';
import Button from '../components/Button/Button.jsx';

export default function RootLayout() {
  const { t } = useTranslation();
  const { data: user, isPending, isError, refetch } = useCurrentUser();
  useUserLanguageSync(user);

  if (isPending) return <FullPageMessage>{t('common.loading')}</FullPageMessage>;
  if (isError) {
    return (
      <FullPageMessage>
        <p>{t('errors.NETWORK_ERROR')}</p>
        <Button variant="secondary" onClick={() => refetch()}>
          {t('common.tryAgain')}
        </Button>
      </FullPageMessage>
    );
  }
  return <Outlet />;
}
