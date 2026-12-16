import { useEffect } from 'react';

/** Merged launcher: games-hub shell at /console/ (owner decision #6). */
export default function App() {
  useEffect(() => {
    const base = import.meta.env.BASE_URL.replace(/\/?$/, '/');
    const target = `${base}console/`;
    if (!window.location.pathname.replace(/\/$/, '').endsWith('/console')) {
      window.location.replace(target);
    }
  }, []);

  return (
    <div className="launcher-shell">
      <p className="hint">Opening VantageGames library…</p>
    </div>
  );
}