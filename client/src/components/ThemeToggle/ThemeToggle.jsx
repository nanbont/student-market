import { useTranslation } from 'react-i18next';
import { useTheme } from '../../lib/useTheme.js';
import SelectField from '../SelectField/SelectField.jsx';

export default function ThemeToggle() {
  const { t } = useTranslation();
  const { theme, setTheme } = useTheme();

  const options = [
    { value: 'system', label: t('settings.theme.system') },
    { value: 'light', label: t('settings.theme.light') },
    { value: 'dark', label: t('settings.theme.dark') },
  ];

  return (
    <SelectField
      label={t('settings.theme.label')}
      options={options}
      value={theme}
      onChange={(event) => setTheme(event.target.value)}
    />
  );
}
