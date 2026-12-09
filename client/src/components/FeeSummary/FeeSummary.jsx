import { useTranslation } from 'react-i18next';
import { formatMoney, serviceFeeCents, SERVICE_FEE_PERCENT } from '../../lib/money.js';
import styles from './FeeSummary.module.css';

export default function FeeSummary({ amountCents }) {
  const { t, i18n } = useTranslation();
  const money = (cents) => formatMoney(cents, i18n.resolvedLanguage);
  const fee = serviceFeeCents(amountCents);

  return (
    <dl className={styles.summary}>
      <div className={styles.row}>
        <dt>{t('fees.serviceFee', { percent: SERVICE_FEE_PERCENT })}</dt>
        <dd>{money(fee)}</dd>
      </div>
      <div className={styles.row}>
        <dt>{t('fees.buyerPays')}</dt>
        <dd>{money(amountCents + fee)}</dd>
      </div>
      <div className={`${styles.row} ${styles.total}`}>
        <dt>{t('fees.youReceive')}</dt>
        <dd>{money(amountCents)}</dd>
      </div>
    </dl>
  );
}
