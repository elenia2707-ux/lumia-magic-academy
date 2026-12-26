import React, { useEffect, useState } from 'react';
import {
  BGM_THEMES,
  BGM_THEME_LABELS,
  soundEngine,
  type BgmTrackMode,
} from '../engine/sound';
import { type SaveVaultSnapshot } from '../engine/saveVault';
import { decodeSaveCode, encodeSaveCode } from '../engine/storage';
import type { PlayerSaveState } from '../types/game';

interface SettingsModalProps {
  save: PlayerSaveState;
  vaultSnapshots?: SaveVaultSnapshot[];
  onCreateVaultSnapshot?: (label?: string) => void;
  onRestoreVaultSnapshot?: (slotIndex: number) => void;
  onClose: () => void;
  onRename: (name: string) => void;
  onImportSave: (loaded: PlayerSaveState) => void;
  onResetSave: () => void;
  onNotify: (msg: string) => void;
}

const JUKEBOX_TRACKS: { id: BgmTrackMode; label: string }[] = [
  { id: 'auto', label: '🔄 상황별 자동 전환' },
  ...BGM_THEMES.map((id) => ({ id, label: BGM_THEME_LABELS[id] })),
];

export const SettingsModal: React.FC<SettingsModalProps> = ({
  save,
  vaultSnapshots = [],
  onCreateVaultSnapshot,
  onRestoreVaultSnapshot,
  onClose,
  onRename,
  onImportSave,
  onResetSave,
  onNotify,
}) => {
  const [nameInput, setNameInput] = useState(save.playerName);
  const [importText, setImportText] = useState('');
  const [confirmReset, setConfirmReset] = useState(false);
  const [confirmRestoreSlot, setConfirmRestoreSlot] = useState<number | null>(null);
  const [soundPrefs, setSoundPrefs] = useState(() => soundEngine.getPrefs());
  const [activeTheme, setActiveTheme] = useState(() => soundEngine.getActiveTheme());

  const formatSnapshotTime = (ts: number): string => {
    try {
      const d = new Date(ts);
      const mm = String(d.getMonth() + 1).padStart(2, '0');
      const dd = String(d.getDate()).padStart(2, '0');
      const hh = String(d.getHours()).padStart(2, '0');
      const min = String(d.getMinutes()).padStart(2, '0');
      return `${mm}/${dd} ${hh}:${min}`;
    } catch {
      return '';
    }
  };

  useEffect(() => {
    return soundEngine.subscribe((prefs) => {
      setSoundPrefs(prefs);
      setActiveTheme(soundEngine.getActiveTheme());
    });
  }, []);

  const handleCopyCode = async () => {
    const code = encodeSaveCode(save);
    try {
      await navigator.clipboard.writeText(code);
      onNotify('세이브 코드(LUMIA3)가 클립보드에 복사되었습니다!');
    } catch {
      setImportText(code);
      onNotify('아래 입력칸에서 코드를 전체 선택해 복사해 주세요.');
    }
  };

  const handleImport = () => {
    const parsed = decodeSaveCode(importText);
    if (!parsed) {
      onNotify('올바르지 않은 세이브 코드입니다.');
      return;
    }
    onImportSave(parsed);
    onClose();
  };

  return (
    <div className="modal-backdrop" role="dialog" aria-modal="true" onClick={onClose}>
      <div className="dialog-card" onClick={(e) => e.stopPropagation()}>
        <div className="section-heading">
          <h2 className="section-title">⚙️ 학생증 &amp; 백업 설정</h2>
          <button type="button" className="btn-secondary" onClick={onClose}>
            닫기
          </button>
        </div>

        <div className="item-list">
          {/* Audio Controls, Volume Sliders & 10-Track Campus/Fairy/Abyss/Demon/Tower BGM Jukebox */}
          <div className="section-card" style={{ padding: 10 }}>
            <div className="item-name-line" style={{ marginBottom: 6 }}>
              <span>🎵 사운드 &amp; BGM 주크박스</span>
              <span className="section-sub">{BGM_THEMES.length}트랙</span>
            </div>
            <div style={{ display: 'flex', gap: 6, marginBottom: 8 }}>
              <button
                type="button"
                className={soundPrefs.bgmEnabled ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1, fontSize: 12 }}
                onClick={() => {
                  const next = !soundPrefs.bgmEnabled;
                  soundEngine.setBgmEnabled(next);
                  setSoundPrefs(soundEngine.getPrefs());
                }}
              >
                {soundPrefs.bgmEnabled ? '🎶 BGM 켜짐' : '🔇 BGM 꺼짐'}
              </button>
              <button
                type="button"
                className={soundPrefs.sfxEnabled ? 'btn-primary' : 'btn-secondary'}
                style={{ flex: 1, fontSize: 12 }}
                onClick={() => {
                  const next = !soundPrefs.sfxEnabled;
                  soundEngine.setSfxEnabled(next);
                  setSoundPrefs(soundEngine.getPrefs());
                }}
              >
                {soundPrefs.sfxEnabled ? '✨ 효과음 켜짐' : '🔇 효과음 꺼짐'}
              </button>
            </div>

            <div className="vol-slider-row">
              <span>BGM {Math.round(soundPrefs.bgmVolume * 100)}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(soundPrefs.bgmVolume * 100)}
                onChange={(e) => {
                  soundEngine.setBgmVolume(Number(e.target.value) / 100);
                  setSoundPrefs(soundEngine.getPrefs());
                }}
              />
            </div>
            <div className="vol-slider-row" style={{ marginBottom: 8 }}>
              <span>효과음 {Math.round(soundPrefs.sfxVolume * 100)}%</span>
              <input
                type="range"
                min={0}
                max={100}
                value={Math.round(soundPrefs.sfxVolume * 100)}
                onChange={(e) => {
                  soundEngine.setSfxVolume(Number(e.target.value) / 100);
                  setSoundPrefs(soundEngine.getPrefs());
                }}
              />
            </div>

            <div
              className="section-sub"
              style={{
                marginBottom: 6,
                display: 'flex',
                justifyContent: 'space-between',
                alignItems: 'center',
                gap: 6,
              }}
            >
              <span>BGM 테마 선택 (주크박스)</span>
              <span style={{ color: '#6b4917', fontWeight: 700 }}>
                재생 중: {BGM_THEME_LABELS[activeTheme]}
              </span>
            </div>
            <div className="jukebox-grid">
              {JUKEBOX_TRACKS.map((tr) => (
                <button
                  key={tr.id}
                  type="button"
                  className={`btn-secondary ${soundPrefs.bgmTrackMode === tr.id ? 'active' : ''}`}
                  style={{ fontSize: 11, padding: '6px 6px' }}
                  onClick={() => {
                    soundEngine.unlock();
                    soundEngine.setBgmTrackMode(tr.id);
                    setSoundPrefs(soundEngine.getPrefs());
                    setActiveTheme(soundEngine.getActiveTheme());
                  }}
                >
                  {tr.label}
                </button>
              ))}
            </div>
          </div>

          {/* Student Name (>=16px prevents iOS Safari Auto-Zoom!) */}
          <div className="section-card" style={{ padding: 10 }}>
            <div className="item-name-line" style={{ marginBottom: 6 }}>
              학생 이름 변경
            </div>
            <div style={{ display: 'flex', gap: 6 }}>
              <input
                type="text"
                value={nameInput}
                maxLength={10}
                onChange={(e) => setNameInput(e.target.value)}
                style={{
                  flex: 1,
                  padding: '7px 9px',
                  borderRadius: 8,
                  border: '1px solid var(--parchment-border)',
                  background: '#fff',
                  fontSize: 16,
                }}
              />
              <button
                type="button"
                className="btn-primary"
                onClick={() => {
                  const trimmed = nameInput.trim();
                  if (trimmed) {
                    onRename(trimmed);
                    onNotify(`학생 이름이 [${trimmed}]으로 변경되었습니다!`);
                  }
                }}
              >
                저장
              </button>
            </div>
          </div>

          {/* Save Code Backup for iOS Safari safety */}
          <div className="section-card" style={{ padding: 10 }}>
            <div className="item-name-line" style={{ marginBottom: 4 }}>
              💾 세이브 코드 백업 / 복원 (IndexedDB 이중 보호)
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              브라우저 저장소와 IndexedDB에 자동 이중 백업됩니다. LUMIA3·LUMIA2·LUMIA1 코드를 모두 손실 없이 복원할 수 있습니다.
            </p>
            <button
              type="button"
              className="btn-primary"
              style={{ width: '100%', marginBottom: 8 }}
              onClick={handleCopyCode}
            >
              📋 내 세이브 코드 복사하기 (LUMIA3)
            </button>
            <textarea
              rows={3}
              placeholder="복원할 세이브 코드(LUMIA3:... / LUMIA2:... / LUMIA1:...)를 붙여넣으세요"
              value={importText}
              onChange={(e) => setImportText(e.target.value)}
              style={{
                width: '100%',
                padding: 8,
                borderRadius: 8,
                border: '1px solid var(--parchment-border)',
                fontSize: 16,
                fontFamily: 'monospace',
                resize: 'none',
              }}
            />
            <button
              type="button"
              className="btn-secondary"
              style={{ width: '100%', marginTop: 6 }}
              disabled={!importText.trim()}
              onClick={handleImport}
            >
              코드로 세이브 불러오기
            </button>
          </div>

          {/* 3-Slot Save Time Machine Vault */}
          <div className="section-card" style={{ padding: 10 }}>
            <div className="section-heading" style={{ marginBottom: 6 }}>
              <span style={{ fontWeight: 700, fontSize: 12.5 }}>
                🕰️ 3슬롯 세이브 타임머신 금고
              </span>
              {onCreateVaultSnapshot && (
                <button
                  type="button"
                  className="btn-primary"
                  style={{ fontSize: 11, padding: '5px 8px', whiteSpace: 'nowrap' }}
                  onClick={() => {
                    onCreateVaultSnapshot('수동 백업');
                    setConfirmRestoreSlot(null);
                  }}
                >
                  📸 지금 백업 저장
                </button>
              )}
            </div>
            <p className="item-desc" style={{ margin: '0 0 8px' }}>
              15분마다 자동 스냅샷이 순환 저장되며, 복원·초기화 직전에도 안전 백업이 자동으로 기록됩니다.
            </p>
            {vaultSnapshots.length === 0 ? (
              <div className="vault-slot-empty">
                저장된 스냅샷이 아직 없습니다. 상단의 [지금 백업 저장]을 눌러 첫 기록을 남겨 보세요.
              </div>
            ) : (
              <div style={{ display: 'flex', flexDirection: 'column', gap: 6 }}>
                {vaultSnapshots.slice(0, 3).map((snap, idx) => (
                  <div key={snap.id} className="vault-slot-row">
                    <div className="vault-slot-meta">
                      <div className="vault-slot-title">
                        <span className="grade-pill">#{idx + 1}</span>
                        <span>{snap.label}</span>
                        <span className="section-sub">{formatSnapshotTime(snap.savedAt)}</span>
                      </div>
                      <div className="vault-slot-sub">
                        G{snap.grade} Lv.{snap.level}
                        {snap.starlightMasteryLv > 0 ? `✦${snap.starlightMasteryLv}` : ''} ·{' '}
                        {snap.zoneName}
                        {typeof snap.powerScore === 'number'
                          ? ` · 전투력 ${snap.powerScore.toLocaleString()}`
                          : ''}
                      </div>
                    </div>
                    {onRestoreVaultSnapshot &&
                      (confirmRestoreSlot === idx ? (
                        <div style={{ display: 'flex', gap: 4, flexShrink: 0 }}>
                          <button
                            type="button"
                            className="btn-secondary"
                            style={{ fontSize: 10.5, padding: '4px 6px' }}
                            onClick={() => setConfirmRestoreSlot(null)}
                          >
                            취소
                          </button>
                          <button
                            type="button"
                            className="btn-primary"
                            style={{ fontSize: 10.5, padding: '4px 7px' }}
                            onClick={() => {
                              onRestoreVaultSnapshot(idx);
                              setConfirmRestoreSlot(null);
                              onClose();
                            }}
                          >
                            복원 확정
                          </button>
                        </div>
                      ) : (
                        <button
                          type="button"
                          className="btn-secondary"
                          style={{ fontSize: 11, padding: '5px 9px', flexShrink: 0 }}
                          onClick={() => setConfirmRestoreSlot(idx)}
                        >
                          복원
                        </button>
                      ))}
                  </div>
                ))}
              </div>
            )}
          </div>

          {/* Reset Save */}
          <div className="section-card" style={{ padding: 10 }}>
            <div className="item-name-line" style={{ marginBottom: 4, color: '#9c3424' }}>
              입학식부터 다시 시작
            </div>
            {!confirmReset ? (
              <button
                type="button"
                className="btn-secondary"
                style={{ width: '100%', color: '#9c3424' }}
                onClick={() => setConfirmReset(true)}
              >
                세이브 초기화
              </button>
            ) : (
              <div style={{ display: 'flex', gap: 6 }}>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ flex: 1 }}
                  onClick={() => setConfirmReset(false)}
                >
                  취소
                </button>
                <button
                  type="button"
                  className="btn-primary"
                  style={{
                    flex: 1,
                    background: '#b83c28',
                    borderColor: '#7a2013',
                    color: '#fff',
                  }}
                  onClick={() => {
                    onResetSave();
                    onClose();
                  }}
                >
                  정말 초기화
                </button>
              </div>
            )}
          </div>
        </div>
      </div>
    </div>
  );
};
