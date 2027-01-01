import { useState } from 'react';
import { useTranslation } from 'react-i18next';

export function useUpcomingTabs() {
  const { t } = useTranslation();
  const [tab, setTab] = useState('upcoming');
  const tabs = [
    { value: 'upcoming', label: t('flowList.upcoming') },
    { value: 'past', label: t('flowList.past') },
  ];
  return { tab, setTab, tabs };
}
