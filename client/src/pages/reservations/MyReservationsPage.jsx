import { useTranslation } from 'react-i18next';
import { useCurrentUser } from '../../api/auth.js';
import { useMyReservations } from '../../api/reservations.js';
import { useErrorMessage } from '../../lib/errors.js';
import { whenLabel } from '../../lib/pickupTimes.js';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { Note } from '../../components/Flow/Flow.jsx';
import { FlowList, FlowRow, Tabs } from '../../components/FlowList/FlowList.jsx';
import { useUpcomingTabs } from '../../components/FlowList/useUpcomingTabs.js';
import styles from './MyReservationsPage.module.css';

const UPCOMING = ['pending_seller', 'confirmed'];
const TONES = { confirmed: 'good', pending_seller: 'waiting', picked_up: 'good' };

export default function MyReservationsPage() {
  const { t, i18n } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data: user } = useCurrentUser();
  const { data, isPending, error } = useMyReservations();
  const { tab, setTab, tabs } = useUpcomingTabs();
  const language = i18n.resolvedLanguage;

  const spots = new Map(
    user.university.campuses
      .flatMap((campus) => campus.pickupSpots)
      .map((spot) => [spot.id, spot.name]),
  );
  const all = [
    ...(data?.asBuyer ?? []).map((item) => ({ ...item, role: 'buyer' })),
    ...(data?.asSeller ?? []).map((item) => ({ ...item, role: 'seller' })),
  ];
  const shown = all
    .filter((item) => UPCOMING.includes(item.status) === (tab === 'upcoming'))
    .sort((a, b) =>
      tab === 'upcoming'
        ? new Date(a.pickupAt) - new Date(b.pickupAt)
        : new Date(b.pickupAt) - new Date(a.pickupAt),
    );

  return (
    <>
      <PageHeader title={t('myReservations.title')} />
      <div className={styles.page}>
        <Tabs tabs={tabs} value={tab} onChange={setTab} />
        {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
        {error && <Alert>{errorMessage(error)}</Alert>}
        {data && (
          <p className={styles.muted}>
            {tab === 'upcoming'
              ? t('flowList.upcomingCount', { count: shown.length })
              : t('flowList.pastCount', { count: shown.length })}
          </p>
        )}
        <FlowList>
          {shown.map((item) => (
            <FlowRow
              key={item.id}
              to={`/reservations/${item.id}`}
              photo={item.listing?.photos?.[0]}
              title={item.listing?.title}
              meta={[
                whenLabel(item.pickupAt, t, language),
                spots.get(item.pickupSpotId),
                item.role === 'seller' ? t('flowList.youSell') : null,
              ]
                .filter(Boolean)
                .join(' · ')}
              status={t(`reservation.status.${item.status}`)}
              tone={TONES[item.status]}
            />
          ))}
        </FlowList>
        {tab === 'upcoming' && shown.length > 0 && <Note>{t('flowList.openHint')}</Note>}
      </div>
    </>
  );
}
