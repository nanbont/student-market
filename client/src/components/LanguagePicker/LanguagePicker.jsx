import { useTranslation } from 'react-i18next';
import { LANGUAGES } from '../../i18n/languages.js';
import { useLanguage } from '../../i18n/useLanguage.js';
import SelectField from '../SelectField/SelectField.jsx';

const options = LANGUAGES.map(({ code, name }) => ({ value: code, label: name }));

export default function LanguagePicker() {
  const { t } = useTranslation();
  const { language, changeLanguage } = useLanguage();

  return (
    <SelectField
      label={t('language.label')}
      options={options}
      value={language}
      onChange={(event) => changeLanguage(event.target.value)}
    />
  );
}
