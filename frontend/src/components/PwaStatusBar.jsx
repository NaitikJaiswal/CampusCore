import React, { useEffect, useState } from 'react';
import { WifiOff, Download } from 'lucide-react';

export default function PwaStatusBar() {
  const [offline, setOffline] = useState(() => !navigator.onLine);
  const [installPrompt, setInstallPrompt] = useState(null);

  useEffect(() => {
    const onOnline = () => setOffline(false);
    const onOffline = () => setOffline(true);
    const onPrompt = (e) => {
      e.preventDefault();
      setInstallPrompt(e);
    };
    window.addEventListener('online', onOnline);
    window.addEventListener('offline', onOffline);
    window.addEventListener('beforeinstallprompt', onPrompt);
    return () => {
      window.removeEventListener('online', onOnline);
      window.removeEventListener('offline', onOffline);
      window.removeEventListener('beforeinstallprompt', onPrompt);
    };
  }, []);

  if (!offline && !installPrompt) return null;

  return (
    <div className="bg-amber-50 dark:bg-amber-950/60 border-b border-amber-200 dark:border-amber-900 px-4 py-2 text-xs font-medium text-amber-900 dark:text-amber-200 flex items-center justify-between gap-3">
      <div className="flex items-center gap-2">
        {offline && (
          <>
            <WifiOff className="w-3.5 h-3.5 shrink-0" />
            <span>You are offline. Live ERP sync and Java compilation require a server connection.</span>
          </>
        )}
      </div>
      {installPrompt && (
        <button
          onClick={async () => {
            await installPrompt.prompt();
            setInstallPrompt(null);
          }}
          className="inline-flex items-center gap-1.5 px-2.5 py-1 rounded bg-forest-900 text-white hover:bg-forest-800"
        >
          <Download className="w-3.5 h-3.5" /> Install App
        </button>
      )}
    </div>
  );
}
