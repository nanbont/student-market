import { useTranslation } from 'react-i18next';
import { useMyBookings } from '../../api/bookings.js';
import { useErrorMessage } from '../../lib/errors.js';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { FlowList, FlowRow, Tabs } from '../../components/FlowList/FlowList.jsx';
import { useUpcomingTabs } from '../../components/FlowList/useUpcomingTabs.js';
import styles from '../reservations/MyReservationsPage.module.css';

const UPCOMING = ['pending_owner', 'accepted', 'active'];
const TONES = { active: 'good', completed: 'good', pending_owner: 'waiting', accepted: 'waiting' };

export default function MyBookingsPage() {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data, isPending, error } = useMyBookings();
  const { tab, setTab, tabs } = useUpcomingTabs();
  const language = i18n.resolvedLanguage;
  const date = (value) =>
    new Date(value).toLocaleDateString(language, { day: 'numeric', month: 'short' });

  const all = [
    ...(data?.asStudent ?? []).map((item) => ({ ...item, role: 'student' })),
    ...(data?.asOwner ?? []).map((item) => ({ ...item, role: 'owner' })),
  ];
  const shown = all
    .filter((item) => UPCOMING.includes(item.status) === (tab === 'upcoming'))
    .sort((a, b) => new Date(a.startDate) - new Date(b.startDate));

  return (
    <>
      <PageHeader title={t('booking.viewMine')} />
      <div className={styles.page}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
        {error && <Alert>{errorMessage(error)}</Alert>}
        {data && shown.length === 0 && <p className={styles.muted}>{t('myBookings.empty')}</p>}
        <FlowList>
          {shown.map((item) => (
            <FlowRow
              key={item.id}
              to={`/bookings/${item.id}`}
              photo={item.listing?.photos?.[0]}
              title={item.listing?.title}
              meta={[
                `${date(item.startDate)} – ${date(item.endDate)}`,
                item.role === 'owner' ? item.student?.name : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              status={t(`booking.status.${item.status}`)}
              tone={TONES[item.status]}
            />
          ))}
        </FlowList>
      </div>
    </>
  );
}
