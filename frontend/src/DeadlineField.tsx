import { useLanguage } from './language';
import './deadline.css';

type Props = { value: string; disabled: boolean; onChange: (value: string) => void };

export function DeadlineField({ value, disabled, onChange }: Props) {
  const pl = useLanguage().language === 'pl';
  return <label>
    {pl ? 'Zakończ do (czas brytyjski)' : 'Finish by (UK time)'}
    <span className="deadline-field">
      <input type="datetime-local" value={value} disabled={disabled}
        onClick={event => event.currentTarget.showPicker?.()}
        onChange={event => onChange(event.target.value)} />
      {!value && <span aria-hidden="true">{pl ? 'Wybierz datę i godzinę' : 'Choose date and time'}</span>}
    </span>
  </label>;
}
