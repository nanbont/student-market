import { useTranslation } from 'react-i18next';
import { useMyListings } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import PageHeader from '../../components/PageHeader/PageHeader.jsx';
import ListingRow from '../../components/ListingRow/ListingRow.jsx';
import ButtonLink from '../../components/ButtonLink/ButtonLink.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import { firstOpenStep, stepPath } from '../sell/sellSteps.js';
import styles from './MyListingsPage.module.css';

function Section({ title, listings, linkToEdit }) {
  if (listings.length === 0) return null;
  return (
    <section>
      <h2 className={styles.sectionTitle}>{title}</h2>
      <ul className={styles.list}>
        {listings.map((listing) => (
          <ListingRow
            key={listing.id}
            listing={listing}
            to={linkToEdit ? stepPath(listing.id, firstOpenStep(listing)) : undefined}
          />
        ))}
      </ul>
    </section>
  );
}

export default function MyListingsPage() {
  const { t } = useTranslation();
  const errorMessage = useErrorMessage();
  const { data: listings, isPending, error } = useMyListings();

  const drafts = listings?.filter((listing) => listing.status === 'draft') ?? [];
  const others = listings?.filter((listing) => listing.status !== 'draft') ?? [];

  return (
    <>
      <PageHeader title={t('myListings.title')} />
      {isPending && <p className={styles.muted}>{t('common.loading')}</p>}
      {error && <Alert>{errorMessage(error)}</Alert>}
      {listings?.length === 0 && <p className={styles.muted}>{t('myListings.empty')}</p>}
      <Section title={t('myListings.drafts')} listings={drafts} linkToEdit />
      <Section title={t('myListings.live')} listings={others} />
      <div className={styles.actions}>
        {drafts.length > 0 && (
          <ButtonLink to="/sell/preview" variant="secondary">
            {t('myListings.continue')}
          </ButtonLink>
        )}
        <ButtonLink to="/sell">{t('myListings.create')}</ButtonLink>
      </div>
    </>
  );
}
