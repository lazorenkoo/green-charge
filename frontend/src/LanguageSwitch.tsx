import { useLanguage } from './language';

export function LanguageSwitch() {
  const { language, setLanguage } = useLanguage();
  return <label>
    {language === 'pl' ? 'Język' : 'Language'}{' '}
    <select value={language} onChange={event => setLanguage(event.target.value === 'pl' ? 'pl' : 'en')}>
      <option value="en" lang="en">English</option>
      <option value="pl" lang="pl">Polski</option>
    </select>
  </label>;
}
