import {useCallback, useEffect, useRef, useState} from 'react';
import {useRegisterSW} from 'virtual:pwa-register/react';

export interface RemoteVersionInfo {
  buildId: string;
  builtAt: string;
  commitSha: string | null;
}

const POLL_INTERVAL_MS = 10_000;

export function useAppUpdate() {
  const [remoteVersion, setRemoteVersion] =
    useState<RemoteVersionInfo | null>(null);
  const [hasRemoteUpdate, setHasRemoteUpdate] = useState(false);
  const [dismissed, setDismissed] = useState(false);
  const [isChecking, setIsChecking] = useState(false);
  const [isApplying, setIsApplying] = useState(false);
  const [lastCheckedAt, setLastCheckedAt] = useState<Date | null>(null);

  const swRegistrationRef = useRef<ServiceWorkerRegistration | null>(null);
  const lastDetectedBuildRef = useRef<string | null>(null);

  const {
    needRefresh: [swNeedRefresh],
    updateServiceWorker,
  } = useRegisterSW({
    onRegisteredSW(_swUrl, registration) {
      if (registration) {
        swRegistrationRef.current = registration;
      }
    },
    onRegisterError() {
      // Ignore SW registration failure in restricted environments
    },
  });

  const checkForUpdate = useCallback(async (): Promise<boolean> => {
    if (typeof navigator !== 'undefined' && !navigator.onLine) {
      return false;
    }

    setIsChecking(true);
    try {
      // Trigger Service Worker background update check if registered
      if (swRegistrationRef.current) {
        swRegistrationRef.current.update().catch(() => {});
      }

      const res = await fetch(`/version.json?t=${Date.now()}`, {
        cache: 'no-store',
        headers: {
          'Cache-Control': 'no-cache, no-store, must-revalidate',
          Pragma: 'no-cache',
        },
      });

      setLastCheckedAt(new Date());

      if (!res.ok) return false;
      const contentType = res.headers.get('content-type') || '';
      if (!contentType.includes('application/json')) return false;

      const data = (await res.json()) as Partial<RemoteVersionInfo>;
      if (!data.buildId) return false;

      if (data.buildId !== __APP_BUILD_INFO__.buildId) {
        setRemoteVersion({
          buildId: data.buildId,
          builtAt: data.builtAt || new Date().toISOString(),
          commitSha: data.commitSha ?? null,
        });
        setHasRemoteUpdate(true);

        // Re-open popup if an even newer build arrives after user clicked "Nanti"
        if (lastDetectedBuildRef.current !== data.buildId) {
          lastDetectedBuildRef.current = data.buildId;
          setDismissed(false);
        }
        return true;
      }

      return false;
    } catch {
      return false;
    } finally {
      setIsChecking(false);
    }
  }, []);

  useEffect(() => {
    // Check immediately on mount
    void checkForUpdate();

    const intervalId = window.setInterval(() => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    }, POLL_INTERVAL_MS);

    const handleVisibilityOrFocus = () => {
      if (document.visibilityState === 'visible') {
        void checkForUpdate();
      }
    };

    const handleOnline = () => {
      void checkForUpdate();
    };

    window.addEventListener('focus', handleVisibilityOrFocus);
    document.addEventListener('visibilitychange', handleVisibilityOrFocus);
    window.addEventListener('online', handleOnline);

    return () => {
      window.clearInterval(intervalId);
      window.removeEventListener('focus', handleVisibilityOrFocus);
      document.removeEventListener('visibilitychange', handleVisibilityOrFocus);
      window.removeEventListener('online', handleOnline);
    };
  }, [checkForUpdate]);

  const applyUpdate = useCallback(async () => {
    setIsApplying(true);
    try {
      // Clear Cache Storage (Service Worker caches) while preserving localStorage settings
      if ('caches' in window) {
        const keys = await window.caches.keys();
        await Promise.all(keys.map((key) => window.caches.delete(key)));
      }

      if (swNeedRefresh) {
        await updateServiceWorker(true);
      }
    } catch {
      // Fallback to hard reload below
    }

    // Force fresh fetch of index.html from Vercel/server
    window.location.reload();
  }, [swNeedRefresh, updateServiceWorker]);

  const dismissUpdate = useCallback(() => {
    setDismissed(true);
  }, []);

  const reopenPrompt = useCallback(() => {
    setDismissed(false);
  }, []);

  const updateAvailable = hasRemoteUpdate || swNeedRefresh;

  return {
    currentBuild: __APP_BUILD_INFO__,
    remoteVersion,
    updateAvailable,
    showPopup: updateAvailable && !dismissed,
    isChecking,
    isApplying,
    lastCheckedAt,
    checkForUpdate,
    applyUpdate,
    dismissUpdate,
    reopenPrompt,
  };
}
