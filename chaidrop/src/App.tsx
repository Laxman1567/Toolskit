import { useEffect, useState } from 'react';
import { SupportPage } from './components/SupportPage';

const STORAGE_THEME = 'chaidrop_theme_v1';

export default function App() {
  const [dark, setDark] = useState<boolean>(() => {
    try {
      return localStorage.getItem(STORAGE_THEME) === 'dark';
    } catch {
      return false;
    }
  });

  useEffect(() => {
    const root = document.documentElement;
    if (dark) root.classList.add('dark');
    else root.classList.remove('dark');
    try {
      localStorage.setItem(STORAGE_THEME, dark ? 'dark' : 'light');
    } catch {
      // ignore storage errors
    }
  }, [dark]);

  return <SupportPage dark={dark} onToggleDark={() => setDark((d) => !d)} />;
}
