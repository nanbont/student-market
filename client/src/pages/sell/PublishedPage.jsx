import { Navigate, useLocation } from 'react-router';
import { useTranslation } from 'react-i18next';
import Screen from '../../components/Screen/Screen.jsx';
import StatusIcon from '../../components/StatusIcon/StatusIcon.jsx';
import ListingRow from '../../components/ListingRow/ListingRow.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import styles from './sell.module.css';

export default function PublishedPage() {
  const { t } = useTranslation();
  const { state } = useLocation();
  const listings = state?.listings;

  if (!listings?.length) return <Navigate to="/listings/mine" replace />;

  return (
    <Screen backTo={false}>
      <div className={styles.center}>
        <StatusIcon type="success" />
        <h1 className={styles.heading}>{t('published.title', { count: listings.length })}</h1>
        <p className={styles.muted}>{t('published.text')}</p>
      </div>
      <ul className={styles.list}>
        {listings.map((listing) => (
          <ListingRow key={listing.id} listing={listing} />
        ))}
      </ul>
      <ButtonLink to="/listings/mine" variant="secondary">
        {t('published.myListings')}
      </ButtonLink>
      <ButtonLink to="/" variant="secondary">
        {t('published.home')}
      </ButtonLink>
    </Screen>
  );
}
