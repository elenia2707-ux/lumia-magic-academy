/**
 * Cached dynamic loader for the 6,800+ line boss VFX choreography module so
 * initial cold boot during regular 1-1 farming does not synchronously parse
 * all 62 boss attack choreographies.
 */
export type BossVfxChoreographyModule = typeof import('./bossVfxChoreography');

let cachedBossVfxModule: BossVfxChoreographyModule | null = null;
let inflightBossVfxPromise: Promise<BossVfxChoreographyModule> | null = null;

export function getLoadedBossVfxSync(): BossVfxChoreographyModule | null {
  return cachedBossVfxModule;
}

export function loadBossVfxChoreography(): Promise<BossVfxChoreographyModule> {
  if (cachedBossVfxModule) {
    return Promise.resolve(cachedBossVfxModule);
  }
  if (!inflightBossVfxPromise) {
    inflightBossVfxPromise = import('./bossVfxChoreography')
      .then((mod) => {
        cachedBossVfxModule = mod;
        return mod;
      })
      .catch((err) => {
        inflightBossVfxPromise = null;
        throw err;
      });
  }
  return inflightBossVfxPromise;
}

export function scheduleIdleBossVfxPrefetch(delayMs = 1500): () => void {
  if (typeof window === 'undefined') {
    return () => undefined;
  }

  let cancelled = false;
  let idleId: number | null = null;
  let fallbackId: number | null = null;

  const timerId = window.setTimeout(() => {
    if (cancelled || cachedBossVfxModule) return;
    const winWithIdle = window as Window & {
      requestIdleCallback?: (cb: () => void, opts?: { timeout: number }) => number;
      cancelIdleCallback?: (id: number) => void;
    };
    if (typeof winWithIdle.requestIdleCallback === 'function') {
      idleId = winWithIdle.requestIdleCallback(
        () => {
          if (!cancelled) {
            void loadBossVfxChoreography().catch(() => undefined);
          }
        },
        { timeout: 2500 }
      );
    } else {
      fallbackId = window.setTimeout(() => {
        if (!cancelled) {
          void loadBossVfxChoreography().catch(() => undefined);
        }
      }, 200);
    }
  }, delayMs);

  return () => {
    cancelled = true;
    window.clearTimeout(timerId);
    if (fallbackId !== null) {
      window.clearTimeout(fallbackId);
    }
    const winWithIdle = window as Window & {
      cancelIdleCallback?: (id: number) => void;
    };
    if (idleId !== null && typeof winWithIdle.cancelIdleCallback === 'function') {
      winWithIdle.cancelIdleCallback(idleId);
    }
  };
}
