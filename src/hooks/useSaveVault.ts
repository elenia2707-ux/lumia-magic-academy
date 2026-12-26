import { useCallback, useEffect, useState, type MutableRefObject } from 'react';
import {
  createVaultSnapshot,
  listVaultSnapshots,
  restoreVaultSnapshot,
  type SaveVaultSnapshot,
} from '../engine/saveVault';
import type { PlayerSaveState } from '../types/game';

const AUTO_VAULT_INTERVAL_MS = 15 * 60 * 1000;

export function useSaveVault(
  saveRef: MutableRefObject<PlayerSaveState>,
  powerScoreRef: MutableRefObject<number>,
  paused: boolean
) {
  const [vaultSnapshots, setVaultSnapshots] = useState<SaveVaultSnapshot[]>(() =>
    listVaultSnapshots()
  );

  const refreshVault = useCallback(() => {
    setVaultSnapshots(listVaultSnapshots());
  }, []);

  const createSnapshot = useCallback(
    (label?: string) => {
      const next = createVaultSnapshot(
        saveRef.current,
        label ?? '수동 백업',
        powerScoreRef.current
      );
      setVaultSnapshots(next);
      return next;
    },
    [saveRef, powerScoreRef]
  );

  const restoreSnapshot = useCallback((slotIndex: number): PlayerSaveState | null => {
    return restoreVaultSnapshot(slotIndex);
  }, []);

  useEffect(() => {
    if (paused) return;
    const timer = window.setInterval(() => {
      if (typeof document !== 'undefined' && document.hidden) return;
      createSnapshot('자동 백업 (15분)');
    }, AUTO_VAULT_INTERVAL_MS);
    return () => window.clearInterval(timer);
  }, [paused, createSnapshot]);

  return {
    vaultSnapshots,
    refreshVault,
    createSnapshot,
    restoreSnapshot,
  };
}
