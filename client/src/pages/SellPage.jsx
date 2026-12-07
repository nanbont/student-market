import { useNavigate } from 'react-router';
import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../api/auth.js';
import PageHeader from '../components/PageHeader/PageHeader.jsx';
import VerifyPrompt from '../components/VerifyPrompt/VerifyPrompt.jsx';

export default function SellPage() {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const { data: user } = useCurrentUser();

  return (
    <>
      <PageHeader title={t('sell.title')} subtitle={t('sell.comingSoon')} />
      {!user.isVerified && <VerifyPrompt action="post" onClose={() => navigate('/')} />}
    </>
  );
}
