import { useEffect, useState } from 'react';
import './theme.css';

export function ThemeSwitch() {
  const [dark, setDark] = useState(() => {
    const saved = localStorage.getItem('green-charge-theme');
    return saved ? saved === 'dark' : matchMedia('(prefers-color-scheme: dark)').matches;
  });

  useEffect(() => {
    const theme = dark ? 'dark' : 'light';
    document.documentElement.dataset.theme = theme;
    localStorage.setItem('green-charge-theme', theme);
  }, [dark]);

  return <button type="button" aria-pressed={dark} onClick={() => setDark(!dark)}>Dark theme</button>;
}
