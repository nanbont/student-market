import { useState } from 'react';
import { useNavigate } from 'react-router';
import { Controller, useForm } from 'react-hook-form';
import { zodResolver } from '@hookform/resolvers/zod';
import { z } from 'zod';
import { useTranslation } from 'react-i18next';
import { useDeletePhoto, useUpdateListing, useUploadPhotos } from '../../api/listings.js';
import { useErrorMessage } from '../../lib/errors.js';
import { CATEGORIES, CONDITIONS, MAX_PHOTOS } from '../../lib/listingOptions.js';
import Screen from '../../components/Screen/Screen.jsx';
import PhotoPicker from '../../components/PhotoPicker/PhotoPicker.jsx';
import TextField from '../../components/TextField/TextField.jsx';
import TextAreaField from '../../components/TextAreaField/TextAreaField.jsx';
import SelectField from '../../components/SelectField/SelectField.jsx';
import ChipGroup from '../../components/ChipGroup/ChipGroup.jsx';
import Button from '../../components/Button/Button.jsx';
import Alert from '../../components/Alert/Alert.jsx';
import DraftLoader from './DraftLoader.jsx';
import { stepPath } from './sellSteps.js';
import styles from './sell.module.css';

const photosSchema = z.object({
  title: z.string().trim().min(3, 'validation.titleRequired').max(100),
  category: z.string().min(1, 'validation.categoryRequired'),
  condition: z.string().min(1, 'validation.conditionRequired'),
  description: z.string().trim().max(2000),
});

function PhotosForm({ listing }) {
  const { t } = useTranslation();
  const navigate = useNavigate();
  const errorMessage = useErrorMessage();
  const upload = useUploadPhotos(listing.id);
  const removePhoto = useDeletePhoto(listing.id);
  const update = useUpdateListing(listing.id);
  const [triedToContinue, setTriedToContinue] = useState(false);
  const { register, handleSubmit, formState, control } = useForm({
    resolver: zodResolver(photosSchema),
    defaultValues: {
      title: listing.title ?? '',
      category: listing.category ?? '',
      condition: listing.condition ?? '',
      description: listing.description ?? '',
    },
  });

  const noPhotos = listing.photos.length === 0;
  const photoError =
    (upload.error && errorMessage(upload.error)) ??
    (removePhoto.error && errorMessage(removePhoto.error)) ??
    (triedToContinue && noPhotos ? t('validation.photoRequired') : undefined);

  const onValid = (values) => {
    setTriedToContinue(true);
    if (noPhotos) return;
    update.mutate(values, { onSuccess: () => navigate(stepPath(listing.id, 'pickup')) });
  };

  const backTo = listing.type === 'giveaway' ? '/listings/mine' : stepPath(listing.id, 'details');

  return (
    <Screen title={t('newListing.title')} step={3} totalSteps={4} backTo={backTo}>
      <form
        className={styles.form}
        onSubmit={handleSubmit(onValid, () => setTriedToContinue(true))}
        noValidate
      >
        <PhotoPicker
          photos={listing.photos}
          max={MAX_PHOTOS}
          onAdd={(files) => upload.mutate(files)}
          onRemove={(photoId) => removePhoto.mutate(photoId)}
          busy={upload.isPending}
          error={photoError}
        />
        <TextField
          label={t('listingPhotos.title')}
          placeholder={t('listingPhotos.titlePlaceholder')}
          error={formState.errors.title}
          {...register('title')}
        />
        <SelectField
          label={t('listingPhotos.category')}
          placeholder={t('listingPhotos.chooseCategory')}
          options={CATEGORIES.map((category) => ({
            value: category,
            label: t(`categories.${category}`),
          }))}
          error={formState.errors.category}
          {...register('category')}
        />
        <Controller
          name="condition"
          control={control}
          render={({ field, fieldState }) => (
            <ChipGroup
              label={t('listingPhotos.condition')}
              options={CONDITIONS.map((condition) => ({
                value: condition,
                label: t(`conditions.${condition}`),
              }))}
              value={field.value}
              onChange={field.onChange}
              error={fieldState.error}
            />
          )}
        />
        <TextAreaField
          label={t('listingPhotos.description')}
          hint={t('listingPhotos.descriptionHint')}
          {...register('description')}
        />
        {update.isError && <Alert>{errorMessage(update.error)}</Alert>}
        <Button type="submit" loading={update.isPending}>
          {t('common.continue')}
        </Button>
      </form>
    </Screen>
  );
}

export default function PhotosStep() {
  return <DraftLoader>{(listing) => <PhotosForm listing={listing} />}</DraftLoader>;
}
