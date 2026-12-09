import { useNavigate } from 'react-router';
import { Controller, useForm, useWatch } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useUpdateListing } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { centsToInput, parseEuros } from '../../lib/money.js';
import { ROOM_FEATURES } from '../../lib/listingOptions.js';
import Screen from '../../components/Screen/Screen.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import ChipGroup from '../../components/ChipGroup/ChipGroup.jsx';
import FeeSummary from '../../components/FeeSummary/FeeSummary.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import DraftLoader from './DraftLoader.jsx';
import { stepPath, toDateInput } from './sellSteps.js';
import styles from './sell.module.css';

const PRICE_FIELD = { sell: 'priceCents', rent: 'pricePerDayCents', sublet: 'rentPerMonthCents' };
const PRICE_LABEL = { sell: 'price', rent: 'pricePerDay', sublet: 'rentPerMonth' };

const money = z.string().refine((value) => (parseEuros(value) ?? 0) > 0, 'validation.price');
const date = z.string().min(1, 'validation.dateRequired');
const datesInOrder = [
  (values) => values.availableTo >= values.availableFrom,
  { path: ['availableTo'], message: 'validation.dateOrder' },
];

const schemas = {
  sell: z.object({ price: money }),
  rent: z
    .object({
      price: money,
      availableFrom: date,
      availableTo: date,
      askDeposit: z.boolean(),
      deposit: z.string(),
    })
    .refine(...datesInOrder)
    .refine((values) => !values.askDeposit || (parseEuros(values.deposit) ?? 0) > 0, {
      path: ['deposit'],
      message: 'validation.deposit',
    }),
  sublet: z
    .object({
      price: money,
      availableFrom: date,
      availableTo: date,
      roomDetails: z.string().max(200),
      features: z.array(z.string()),
    })
    .refine(...datesInOrder),
};

function defaultValues(listing) {
  return {
    price: centsToInput(listing[PRICE_FIELD[listing.type]]),
    availableFrom: toDateInput(listing.availableFrom),
    availableTo: toDateInput(listing.availableTo),
    askDeposit: Boolean(listing.depositCents),
    deposit: centsToInput(listing.depositCents),
    roomDetails: listing.room?.details ?? '',
    features: ROOM_FEATURES.filter((feature) => listing.room?.[feature]),
  };
}

function toChanges(type, values) {
  const changes = { [PRICE_FIELD[type]]: parseEuros(values.price) };
  if (type === 'sell') return changes;

  changes.availableFrom = values.availableFrom;
  changes.availableTo = values.availableTo;
  if (type === 'rent') {
    changes.depositCents = values.askDeposit ? parseEuros(values.deposit) : null;
  } else {
    changes.room = {
      details: values.roomDetails,
      ...Object.fromEntries(
        ROOM_FEATURES.map((feature) => [feature, values.features.includes(feature)]),
      ),
    };
  }
  return changes;
}

function DetailsForm({ listing }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const update = useUpdateListing(listing.id);
  const { type } = listing;
  const { register, handleSubmit, formState, control } = useForm({
    resolver: zodResolver(schemas[type]),
    defaultValues: defaultValues(listing),
  });
  const priceCents = parseEuros(useWatch({ control, name: 'price' })) ?? 0;
  const askDeposit = useWatch({ control, name: 'askDeposit' });

  const onSubmit = (values) =>
    update.mutate(toChanges(type, values), {
      onSuccess: () => navigate(stepPath(listing.id, 'photos')),
    });

  return (
    <Screen
      title={t(`listingDetails.titles.${type}`)}
      step={2}
      totalSteps={4}
      backTo="/listings/mine"
    >
      <form className={styles.form} onSubmit={handleSubmit(onSubmit)} noValidate>
        <TextField
          label={t(`listingDetails.${PRICE_LABEL[type]}`)}
          inputMode="decimal"
          error={formState.errors.price}
          {...register('price')}
        />
        {priceCents > 0 && <FeeSummary amountCents={priceCents} />}

        {type !== 'sell' && (
          <div className={styles.twoColumns}>
            <TextField
              label={t('listingDetails.from')}
              type="date"
              error={formState.errors.availableFrom}
              {...register('availableFrom')}
            />
            <TextField
              label={t('listingDetails.until')}
              type="date"
              error={formState.errors.availableTo}
              {...register('availableTo')}
            />
          </div>
        )}

        {type === 'rent' && (
          <>
            <label className={styles.toggle}>
              {t('listingDetails.askDeposit')}
              <input type="checkbox" {...register('askDeposit')} />
            </label>
            {askDeposit && (
              <TextField
                label={t('listingDetails.deposit')}
                inputMode="decimal"
                hint={t('listingDetails.depositHint')}
                error={formState.errors.deposit}
                {...register('deposit')}
              />
            )}
          </>
        )}

        {type === 'sublet' && (
          <>
            <TextField
              label={t('listingDetails.room')}
              placeholder={t('listingDetails.roomPlaceholder')}
              error={formState.errors.roomDetails}
              {...register('roomDetails')}
            />
            <Controller
              name="features"
              control={control}
              render={({ field }) => (
                <ChipGroup
                  label={t('listingDetails.roomFeatures')}
                  multiple
                  options={ROOM_FEATURES.map((feature) => ({
                    value: feature,
                    label: t(`roomFeatures.${feature}`),
                  }))}
                  value={field.value}
                  onChange={field.onChange}
                />
              )}
            />
          </>
        )}

        {update.isError && <Alert>{errorMessage(update.error)}</Alert>}
        <Button type="submit" loading={update.isPending}>
          {t('common.continue')}
        </Button>
      </form>
    </Screen>
  );
}

export default function DetailsStep() {
  return <DraftLoader>{(listing) => <DetailsForm listing={listing} />}</DraftLoader>;
}
