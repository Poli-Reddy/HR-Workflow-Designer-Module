/**
 * MSW Provider — initializes Mock Service Worker in the browser.
 * Wraps the app to ensure mocks are ready before any API calls.
 */

'use client';

import { useEffect, useState, type ReactNode } from 'react';

interface ProvidersProps {
  children: ReactNode;
}

export function Providers({ children }: ProvidersProps) {
  const [mswReady, setMswReady] = useState(false);

  useEffect(() => {
    async function initMSW() {
      if (typeof window !== 'undefined') {
        const { worker } = await import('@/mocks/browser');
        await worker.start({
          onUnhandledRequest: 'bypass',
          quiet: true,
        });
      }
      setMswReady(true);
    }

    initMSW();
  }, []);

  if (!mswReady) {
    return (
      <div className="h-screen w-screen flex items-center justify-center bg-gray-50">
        <div className="flex flex-col items-center gap-3">
          <div className="w-8 h-8 border-3 border-blue-500 border-t-transparent rounded-full animate-spin" />
          <p className="text-sm text-gray-400 font-medium">Initializing...</p>
        </div>
      </div>
    );
  }

  return <>{children}</>;
}
