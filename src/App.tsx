import { useCallback, useEffect, useMemo, useRef, useState } from 'react';
import {
  BookOpen,
  Compass,
  GraduationCap,
  Settings,
  Sparkles,
  Swords,
} from 'lucide-react';
import { BattleStage } from './components/BattleStage';
import { ClassroomsTab } from './components/ClassroomsTab';
import { CodexTab } from './components/CodexTab';
import { DeckAndGearTab } from './components/DeckAndGearTab';
import { DialogueModal } from './components/DialogueModal';
import { OfflineRewardModal } from './components/OfflineRewardModal';
import { SettingsModal } from './components/SettingsModal';
import { StoryAndExamsTab } from './components/StoryAndExamsTab';
import { ELEMENTS } from './data/elements';
import { GEAR_MAP } from './data/gear';
import { MONSTER_MAP, ZONES } from './data/monsters';
import { PET_MAP, STARTER_PET_BY_ELEMENT } from './data/pets';
import { SPELL_MAP, SPELLS } from './data/spells';
import { STORIES, STORY_MAP } from './data/stories';
import { TEACHERS } from './data/teachers';
import { createBattleState, stepBattle } from './engine/combat';
import {
  applyExpAndLevelUp,
  calculateOfflineRewards,
  computeHeroStats,
  expForNextLevel,
  expForNextPetLevel,
  getLessonDurationSec,
  getStoryAvailability,
  isZoneUnlocked,
} from './engine/progression';
import {
  clearSave,
  createInitialSave,
  loadSave,
  persistSave,
} from './engine/storage';
import { soundEngine } from './engine/sound';
import type {
  AutoDeckMode,
  BattleState,
  DialogueLine,
  ElementType,
  OfflineRewardSummary,
  PlayerSaveState,
  StoryEpisodeData,
  TeacherId,
} from './types/game';

type MainTab = 'battle' | 'classrooms' | 'deck' | 'story' | 'codex';

interface ActiveDialogue {
  story: StoryEpisodeData;
  lines: DialogueLine[];
  isClearCutscene?: boolean;
  showStarterPicker?: boolean;
}

export function App() {
  const [save, setSave] = useState<PlayerSaveState>(() => loadSave());
  const [activeTab, setActiveTab] = useState<MainTab>('battle');
  const [battle, setBattle] = useState<BattleState>(() =>
    createBattleState(loadSave(), 'farm')
  );
  const [activeDialogue, setActiveDialogue] = useState<ActiveDialogue | null>(null);
  const [pendingOffline, setPendingOffline] = useState<{
    summary: OfflineRewardSummary;
    nextSave: PlayerSaveState;
  } | null>(null);
  const [showSettings, setShowSettings] = useState(false);
  const [toast, setToast] = useState<string | null>(null);
  const [soundPrefs, setSoundPrefs] = useState(() => soundEngine.getPrefs());

  const saveRef = useRef(save);
  saveRef.current = save;
  const toastTimerRef = useRef<number | null>(null);

  const notify = useCallback((msg: string) => {
    setToast(msg);
    if (toastTimerRef.current) window.clearTimeout(toastTimerRef.current);
    toastTimerRef.current = window.setTimeout(() => setToast(null), 2600);
  }, []);

  // Unlock iOS Safari Web Audio cleanly on first user interaction & sync toggle state
  useEffect(() => {
    const unsub = soundEngine.subscribe(setSoundPrefs);
    const unlockOnce = () => {
      soundEngine.unlock();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
    };
    window.addEventListener('pointerdown', unlockOnce, { passive: true });
    window.addEventListener('touchstart', unlockOnce, { passive: true });
    return () => {
      unsub();
      window.removeEventListener('pointerdown', unlockOnce);
      window.removeEventListener('touchstart', unlockOnce);
    };
  }, []);

  // Boot check: prologue auto-start or offline rewards modal
  useEffect(() => {
    const current = saveRef.current;
    if (!current.completedStories.includes('ep_0_1')) {
      const s = STORY_MAP.ep_0_1;
      setActiveDialogue({ story: s, lines: s.lines });
      return;
    }
    if (!current.completedStories.includes('ep_0_2')) {
      const s = STORY_MAP.ep_0_2;
      setActiveDialogue({ story: s, lines: s.lines, showStarterPicker: true });
      return;
    }
    const offline = calculateOfflineRewards(current, Date.now());
    if (offline) {
      setPendingOffline(offline);
    }
  }, []);

  // Auto-save every 4 seconds + on iOS pagehide/visibilitychange
  useEffect(() => {
    const id = window.setInterval(() => {
      persistSave(saveRef.current);
    }, 4000);
    const flush = () => persistSave(saveRef.current);
    window.addEventListener('pagehide', flush);
    document.addEventListener('visibilitychange', flush);
    return () => {
      window.clearInterval(id);
      window.removeEventListener('pagehide', flush);
      document.removeEventListener('visibilitychange', flush);
    };
  }, []);

  // Main real-time 100ms idle loop (combat + simultaneous classroom lesson)
  const paused = Boolean(activeDialogue || pendingOffline);

  useEffect(() => {
    if (paused) return;
    let lessonAccumMs = 0;

    const timer = window.setInterval(() => {
      const currSave = saveRef.current;

      // 1) Simultaneous classroom lesson timer (1s chunks)
      lessonAccumMs += 100;
      if (lessonAccumMs >= 1000) {
        lessonAccumMs -= 1000;
        const elem = currSave.activeLesson.element;
        const lv = currSave.lessonLevels[elem] ?? 0;
        if (lv < 10) {
          const needed = getLessonDurationSec(elem, lv);
          const nextProg = currSave.activeLesson.progressSec + 1;
          if (nextProg >= needed) {
            const newLv = lv + 1;
            const newlyUnlocked = SPELLS.find(
              (sp) => sp.element === elem && sp.unlockLessonLv === newLv
            );
            setSave((prev) => ({
              ...prev,
              credits: prev.credits + 15,
              lessonLevels: { ...prev.lessonLevels, [elem]: newLv },
              activeLesson: { element: elem, progressSec: 0 },
              teacherAffinity: {
                ...prev.teacherAffinity,
                [elem]: Math.min(100, (prev.teacherAffinity[elem] ?? 0) + 6),
              },
            }));
            soundEngine.playFanfare('lesson');
            notify(
              newlyUnlocked
                ? `${ELEMENTS[elem].emoji} ${ELEMENTS[elem].label} 수업 Lv.${newLv}! 새 마법 [${newlyUnlocked.name}] 해금!`
                : `${ELEMENTS[elem].emoji} ${ELEMENTS[elem].label} 수업 Lv.${newLv} 달성! (+15 학점)`
            );
          } else {
            setSave((prev) => ({
              ...prev,
              activeLesson: { ...prev.activeLesson, progressSec: nextProg },
            }));
          }
        }
      }

      // 2) Auto-ATB Combat Tick
      setBattle((prevBattle) => {
        // Respawn wave once transition timer finishes
        if (prevBattle.enemy.hp <= 0 && prevBattle.waveTransitionMs <= 0) {
          return createBattleState(
            saveRef.current,
            'farm',
            undefined,
            prevBattle.enemy.monsterId
          );
        }
        if (prevBattle.hero.hp <= 0 && prevBattle.waveTransitionMs <= 0) {
          return createBattleState(saveRef.current, 'farm');
        }

        const res = stepBattle(prevBattle, saveRef.current, 100);

        if (res.outcome === 'victory' && res.defeatedMonsterId) {
          const mon = MONSTER_MAP[res.defeatedMonsterId];
          if (mon) {
            // Apply monster rewards
            setSave((prev) => {
              const { level, exp, leveledUp } = applyExpAndLevelUp(prev, mon.expReward);
              const nextMaterials = { ...prev.materials };
              if (Math.random() < mon.dropChance) {
                nextMaterials[mon.dropMaterialId] =
                  (nextMaterials[mon.dropMaterialId] ?? 0) + 1;
              }
              if (Math.random() < 0.16) {
                nextMaterials.item_pet_treat =
                  (nextMaterials.item_pet_treat ?? 0) + 1;
              }
              if (leveledUp > 0) {
                soundEngine.playFanfare('levelup');
                notify(`🎉 레벨 업! 주인공 Lv.${level} 달성!`);
              }
              return {
                ...prev,
                level,
                exp,
                gold: prev.gold + mon.goldReward,
                monsterKills: {
                  ...prev.monsterKills,
                  [mon.id]: (prev.monsterKills[mon.id] ?? 0) + 1,
                },
                zoneKills: {
                  ...prev.zoneKills,
                  [prevBattle.zoneId]: (prev.zoneKills[prevBattle.zoneId] ?? 0) + 1,
                },
                materials: nextMaterials,
              };
            });

            // Exam Boss Clear Handler!
            if (prevBattle.mode === 'exam' && prevBattle.examEpisodeId) {
              const ep = STORY_MAP[prevBattle.examEpisodeId];
              if (ep) {
                soundEngine.playFanfare('victory');
                setSave((prev) => {
                  const already = prev.completedStories.includes(ep.id);
                  const nextStories = already
                    ? prev.completedStories
                    : [...prev.completedStories, ep.id];
                  const bonusExp = already ? 0 : ep.examRewardExp ?? 0;
                  const bonusGold = already ? 0 : ep.examRewardGold ?? 0;
                  const { level, exp } = applyExpAndLevelUp(prev, bonusExp);
                  return {
                    ...prev,
                    level,
                    exp,
                    gold: prev.gold + bonusGold,
                    grade: ep.id === 'ep_1_5' ? Math.max(prev.grade, 2) : prev.grade,
                    completedStories: nextStories,
                    currentZoneId: ep.unlocksZoneId ?? prev.currentZoneId,
                    teacherAffinity: {
                      ...prev.teacherAffinity,
                      homeroom: Math.min(100, (prev.teacherAffinity.homeroom ?? 0) + 10),
                      headmaster: Math.min(100, (prev.teacherAffinity.headmaster ?? 0) + 12),
                    },
                  };
                });
                if (ep.clearLines && ep.clearLines.length > 0) {
                  setActiveDialogue({
                    story: ep,
                    lines: ep.clearLines,
                    isClearCutscene: true,
                  });
                } else {
                  notify(`🎓 [${ep.title}] 합격!`);
                }
              }
            }
          }
        } else if (res.outcome === 'defeat' && prevBattle.mode === 'exam') {
          notify('시험 실패! 약점 속성과 펫을 정비하고 다시 도전해 보세요.');
        }

        return res.battle;
      });
    }, 100);

    return () => window.clearInterval(timer);
  }, [paused, notify]);

  // Derived next available story/exam CTA
  const nextReadyStory = useMemo(() => {
    for (const story of STORIES) {
      const avail = getStoryAvailability(save, story);
      if (avail.unlocked && !avail.completed) return story;
    }
    return null;
  }, [save]);

  const stats = useMemo(() => computeHeroStats(save), [save]);
  const nextExpReq = expForNextLevel(save.level);
  const expPct = Math.min(100, (save.exp / Math.max(1, nextExpReq)) * 100);

  const lessonElem = save.activeLesson.element;
  const lessonLv = save.lessonLevels[lessonElem] ?? 0;
  const lessonNeed = getLessonDurationSec(lessonElem, lessonLv);
  const lessonPct =
    lessonLv >= 10
      ? 100
      : Math.min(100, (save.activeLesson.progressSec / Math.max(1, lessonNeed)) * 100);

  // Handlers
  const handleDialogueFinish = () => {
    if (!activeDialogue) return;
    const { story, isClearCutscene } = activeDialogue;
    setActiveDialogue(null);

    if (isClearCutscene) {
      setBattle(createBattleState(saveRef.current, 'farm'));
      return;
    }

    if (story.id === 'ep_0_1') {
      setSave((prev) => ({
        ...prev,
        completedStories: prev.completedStories.includes('ep_0_1')
          ? prev.completedStories
          : [...prev.completedStories, 'ep_0_1'],
      }));
      if (!saveRef.current.completedStories.includes('ep_0_2')) {
        const s2 = STORY_MAP.ep_0_2;
        setActiveDialogue({ story: s2, lines: s2.lines, showStarterPicker: true });
      }
      return;
    }

    if (story.examBossId) {
      // Launch exam boss battle!
      setBattle(createBattleState(saveRef.current, 'exam', story.id));
      setActiveTab('battle');
      notify(`🎓 [${story.title}] 시험 보스전 시작!`);
      return;
    }

    // Standard & side story episode completion
    const rewardGold = story.storyRewardGold ?? 60;
    const rewardCredits = story.storyRewardCredits ?? 0;
    const alreadyDone = saveRef.current.completedStories.includes(story.id);
    if (!alreadyDone) {
      setSave((prev) => {
        if (prev.completedStories.includes(story.id)) return prev;
        return {
          ...prev,
          gold: prev.gold + rewardGold,
          credits: prev.credits + rewardCredits,
          completedStories: [...prev.completedStories, story.id],
        };
      });
      notify(
        rewardCredits > 0
          ? `📖 [${story.code}] 감상 완료! (+${rewardGold}G · +${rewardCredits}학점)`
          : `📖 [${story.code}] 감상 완료! (+${rewardGold}G)`
      );
    }
  };

  const handleChooseStarter = (element: ElementType) => {
    const petId = STARTER_PET_BY_ELEMENT[element];
    const pet = PET_MAP[petId];
    setActiveDialogue(null);
    setSave((prev) => {
      const next: PlayerSaveState = {
        ...prev,
        starterElement: element,
        activePetId: petId,
        ownedPets: { ...prev.ownedPets, [petId]: { level: 1, exp: 0 } },
        activeLesson: { element, progressSec: 0 },
        completedStories: prev.completedStories.includes('ep_0_2')
          ? prev.completedStories
          : [...prev.completedStories, 'ep_0_2'],
      };
      setBattle(createBattleState(next, 'farm'));
      persistSave(next);
      return next;
    });
    notify(`${ELEMENTS[element].emoji} ${pet.name}와 함께 루미아 1학년 시작!`);
  };

  const handleSelectZone = (zoneId: string) => {
    if (!isZoneUnlocked(save, zoneId)) return;
    setSave((prev) => {
      const next = { ...prev, currentZoneId: zoneId };
      setBattle(createBattleState(next, 'farm'));
      return next;
    });
    notify('탐험 필드를 이동했습니다!');
  };

  const handleSelectLesson = (element: ElementType) => {
    setSave((prev) => ({
      ...prev,
      activeLesson: {
        element,
        progressSec: prev.activeLesson.element === element ? prev.activeLesson.progressSec : 0,
      },
    }));
    notify(`${TEACHERS[element].name}의 교실 수업을 시작합니다!`);
  };

  const handleGiftTeacher = (teacherId: TeacherId) => {
    const giftId = TEACHERS[teacherId].favoriteGiftId ?? 'mat_herb';
    if ((save.materials[giftId] ?? 0) <= 0) return;
    setSave((prev) => ({
      ...prev,
      materials: { ...prev.materials, [giftId]: (prev.materials[giftId] ?? 1) - 1 },
      teacherAffinity: {
        ...prev.teacherAffinity,
        [teacherId]: Math.min(100, (prev.teacherAffinity[teacherId] ?? 0) + 12),
      },
    }));
    notify(`💝 ${TEACHERS[teacherId].name}의 호감도가 올랐습니다!`);
  };

  const handleUpgradeSpell = (spellId: string) => {
    const lv = save.spellLevels[spellId] ?? 1;
    if (lv >= 3) return;
    const creditCost = lv * 20;
    const scrollCost = lv >= 2 ? 2 : 1;
    if (save.credits < creditCost || (save.materials.item_scroll ?? 0) < scrollCost) return;
    setSave((prev) => ({
      ...prev,
      credits: prev.credits - creditCost,
      materials: {
        ...prev.materials,
        item_scroll: (prev.materials.item_scroll ?? 0) - scrollCost,
      },
      spellLevels: { ...prev.spellLevels, [spellId]: lv + 1 },
    }));
    soundEngine.playFanfare('levelup');
    notify(
      lv + 1 >= 3
        ? `🌟 [${SPELL_MAP[spellId]?.name}] Lv.3 마스터 승급! 위력·임팩트·컷인 강화!`
        : `✨ [${SPELL_MAP[spellId]?.name}] Lv.${lv + 1} 승급! 위력·임팩트 상승!`
    );
  };

  const handleEquipSpellSlot = (slotIndex: number, spellId: string) => {
    setSave((prev) => {
      const nextDeck = [...prev.equippedSpells];
      const existingIdx = nextDeck.indexOf(spellId);
      if (existingIdx >= 0 && existingIdx !== slotIndex) {
        const tmp = nextDeck[slotIndex];
        nextDeck[slotIndex] = spellId;
        nextDeck[existingIdx] = tmp;
      } else {
        nextDeck[slotIndex] = spellId;
      }
      return { ...prev, equippedSpells: nextDeck };
    });
    notify(`${slotIndex + 1}번 슬롯에 [${SPELL_MAP[spellId]?.name}] 장착!`);
  };

  const handleSelectPet = (petId: string) => {
    if (!save.ownedPets[petId]) return;
    setSave((prev) => {
      const next = { ...prev, activePetId: petId };
      setBattle((b) => ({
        ...b,
        pet: {
          id: petId,
          name: PET_MAP[petId].name,
          element: PET_MAP[petId].element,
          sprite: PET_MAP[petId].sprite,
          atb: 20,
        },
      }));
      return next;
    });
    notify(`🐾 ${PET_MAP[petId]?.name}이(가) 전투에 동행합니다!`);
  };

  const handleRecruitPet = (petId: string) => {
    const pet = PET_MAP[petId];
    if (!pet || save.ownedPets[petId]) return;
    const freeByLesson = (save.lessonLevels[pet.element] ?? 0) >= 2;
    if (!freeByLesson && save.gold < 220) return;

    setSave((prev) => ({
      ...prev,
      gold: freeByLesson ? prev.gold : prev.gold - 220,
      ownedPets: { ...prev.ownedPets, [petId]: { level: 1, exp: 0 } },
      activePetId: prev.activePetId ?? petId,
    }));
    notify(`🐾 새 파트너 펫 [${pet.name}] 합류!`);
  };

  const handleFeedPet = (petId: string) => {
    const owned = save.ownedPets[petId];
    if (!owned || (save.materials.item_pet_treat ?? 0) <= 0) return;
    let level = owned.level;
    let exp = owned.exp + 30;
    let leveled = false;
    while (exp >= expForNextPetLevel(level) && level < 20) {
      exp -= expForNextPetLevel(level);
      level += 1;
      leveled = true;
    }
    setSave((prev) => ({
      ...prev,
      materials: {
        ...prev.materials,
        item_pet_treat: (prev.materials.item_pet_treat ?? 1) - 1,
      },
      ownedPets: { ...prev.ownedPets, [petId]: { level, exp } },
    }));
    notify(
      leveled
        ? `🎉 ${PET_MAP[petId]?.name} Lv.${level} 성장!`
        : `🍪 ${PET_MAP[petId]?.name}이(가) 맛있게 비스킷을 먹었습니다!`
    );
  };

  const handleBuyOrEquipGear = (gearId: string) => {
    const item = GEAR_MAP[gearId];
    if (!item) return;
    const owned = save.ownedGearIds.includes(gearId);
    if (owned) {
      setSave((prev) => ({
        ...prev,
        equippedGear: { ...prev.equippedGear, [item.slot]: gearId },
      }));
      notify(`🎒 [${item.name}] 착용 완료!`);
      return;
    }

    const matHave = item.costMaterialId ? save.materials[item.costMaterialId] ?? 0 : 999;
    if (save.gold < item.costGold || (item.costMaterialQty && matHave < item.costMaterialQty)) {
      return;
    }
    setSave((prev) => {
      const nextMats = { ...prev.materials };
      if (item.costMaterialId && item.costMaterialQty) {
        nextMats[item.costMaterialId] = (nextMats[item.costMaterialId] ?? 0) - item.costMaterialQty;
      }
      return {
        ...prev,
        gold: prev.gold - item.costGold,
        materials: nextMats,
        ownedGearIds: [...prev.ownedGearIds, gearId],
        equippedGear: { ...prev.equippedGear, [item.slot]: gearId },
      };
    });
    notify(`✨ [${item.name}] 제작 및 자동 착용!`);
  };

  const handleBuyBiscuit = () => {
    if (save.gold < 60) return;
    setSave((prev) => ({
      ...prev,
      gold: prev.gold - 60,
      materials: {
        ...prev.materials,
        item_pet_treat: (prev.materials.item_pet_treat ?? 0) + 1,
      },
    }));
    notify('⭐ 별빛 펫 비스킷 구매 완료!');
  };

  const handleCycleSpeed = () => {
    setSave((prev) => ({
      ...prev,
      battleSpeed: prev.battleSpeed === 1 ? 1.5 : prev.battleSpeed === 1.5 ? 2 : 1,
    }));
  };

  return (
    <div className="app-shell">
      {/* Top Header */}
      <header className="top-header">
        <div className="header-identity">
          <div className="header-title-row">
            <span className="grade-pill">
              {save.grade >= 2 ? '🎓 1학년 수료' : '1학년'}
            </span>
            <h1 className="hero-level-text" style={{ margin: 0 }}>
              Lv.{save.level} {save.playerName}
            </h1>
          </div>
          <div className="header-exp-track" title={`EXP ${save.exp}/${nextExpReq}`}>
            <div className="header-exp-fill" style={{ width: `${expPct}%` }} />
          </div>
        </div>

        <div className="header-resources">
          <div className="resource-chip">
            <img src="./assets/icons/items/mat_gold.webp" alt="골드" />
            <span>{save.gold.toLocaleString()}</span>
          </div>
          <div className="resource-chip" title="수업 학점">
            <span>🎓{save.credits}</span>
          </div>
          <button
            type="button"
            className="icon-btn"
            aria-label="설정 및 백업"
            onClick={() => setShowSettings(true)}
          >
            <Settings size={16} />
          </button>
        </div>
      </header>

      {/* Upper 2D Watercolor Battle Stage */}
      <BattleStage
        battle={battle}
        battleSpeed={save.battleSpeed}
        soundOn={soundPrefs.bgmEnabled || soundPrefs.sfxEnabled}
        onToggleSound={() => soundEngine.toggleAll()}
        onCycleSpeed={handleCycleSpeed}
        onOpenZonePicker={() => setActiveTab('story')}
        onRetreatExam={() => {
          setBattle(createBattleState(save, 'farm'));
          notify('시험을 중단하고 탐험 필드로 돌아왔습니다.');
        }}
      />

      {/* Simultaneous Classroom Lesson + Next Story/Exam CTA Strip */}
      <div className="status-strip">
        <div className="lesson-mini" onClick={() => setActiveTab('classrooms')}>
          <div className="lesson-mini-top">
            <span>
              🏫 {ELEMENTS[lessonElem].emoji} {TEACHERS[lessonElem].name.replace(' 선생님', '')} 수업
              Lv.{lessonLv}
            </span>
            <span>{lessonLv >= 10 ? 'MAX' : `${Math.round(lessonPct)}%`}</span>
          </div>
          <div className="lesson-bar-track">
            <div
              className="lesson-bar-fill"
              style={{
                width: `${lessonPct}%`,
                background: ELEMENTS[lessonElem].color,
              }}
            />
          </div>
        </div>

        {nextReadyStory ? (
          <button
            type="button"
            className="story-cta-btn ready"
            disabled={battle.mode === 'exam'}
            onClick={() =>
              setActiveDialogue({
                story: nextReadyStory,
                lines: nextReadyStory.lines,
                showStarterPicker: nextReadyStory.chooseStarter,
              })
            }
          >
            {nextReadyStory.examBossId ? '🎓 시험 도전!' : `📖 ${nextReadyStory.code}`}
          </button>
        ) : (
          <button
            type="button"
            className="story-cta-btn"
            onClick={() => setActiveTab('story')}
          >
            🗺️ 1학년 탐험
          </button>
        )}
      </div>

      {/* Scrollable Tab Workspace */}
      <main className="tab-content">
        {activeTab === 'battle' && (
          <>
            {/* Quick Active Deck Overview */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">✨ 현재 자동 마법 덱</h2>
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ padding: '4px 9px', fontSize: 11 }}
                  onClick={() => setActiveTab('deck')}
                >
                  덱 변경 ▸
                </button>
              </div>
              <div className="deck-grid">
                {save.equippedSpells.map((spId, idx) => {
                  const sp = SPELL_MAP[spId];
                  const cd = battle.spellCooldowns[spId] ?? 0;
                  if (!sp) return null;
                  return (
                    <div
                      key={`${spId}-${idx}`}
                      className="deck-slot"
                      style={{ cursor: 'pointer', opacity: cd > 0 ? 0.65 : 1 }}
                      onClick={() => setActiveTab('deck')}
                    >
                      <img src={sp.icon} alt={sp.name} className="rpg-icon" />
                      <span className="deck-slot-lv">
                        {cd > 0 ? `CD${cd}` : `Lv.${save.spellLevels[sp.id] ?? 1}`}
                      </span>
                      <span className="deck-slot-name">
                        {ELEMENTS[sp.element].emoji} {sp.name}
                      </span>
                    </div>
                  );
                })}
              </div>
            </div>

            {/* Active Pet + Quick Stats */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">🐾 동행 파트너 & 전투력</h2>
                <span className="grade-pill">전투력 {stats.powerScore}</span>
              </div>
              <div className="item-row">
                {save.activePetId && PET_MAP[save.activePetId] ? (
                  <>
                    <img
                      src={PET_MAP[save.activePetId].sprite}
                      alt={PET_MAP[save.activePetId].name}
                      style={{ width: 52, height: 52, objectFit: 'contain' }}
                    />
                    <div className="item-info">
                      <div className="item-name-line">
                        <span>{PET_MAP[save.activePetId].name}</span>
                        <span className="section-sub">
                          Lv.{save.ownedPets[save.activePetId]?.level ?? 1}
                        </span>
                      </div>
                      <div className="item-desc">
                        "{PET_MAP[save.activePetId].speech}"
                      </div>
                    </div>
                  </>
                ) : (
                  <div className="item-info">
                    <div className="item-desc">입학식 적성 테스트에서 첫 펫을 만나보세요!</div>
                  </div>
                )}
                <button
                  type="button"
                  className="btn-secondary"
                  style={{ fontSize: 11, padding: '6px 9px' }}
                  onClick={() => setActiveTab('deck')}
                >
                  교체
                </button>
              </div>
            </div>

            {/* Quick Zone Selector & Materials */}
            <div className="section-card">
              <div className="section-heading">
                <h2 className="section-title">🗺️ 사냥터 빠른 전환</h2>
                <span className="section-sub">🔥&gt;❄️&gt;🌿&gt;⚡&gt;🔥</span>
              </div>
              <div className="subtab-row">
                {ZONES.map((z) => {
                  const unlocked = isZoneUnlocked(save, z.id);
                  const active = save.currentZoneId === z.id;
                  return (
                    <button
                      key={z.id}
                      type="button"
                      className={`btn-secondary ${active ? 'active' : ''}`}
                      style={{ flex: 1, fontSize: 11, padding: '7px 4px' }}
                      disabled={!unlocked || battle.mode === 'exam'}
                      onClick={() => handleSelectZone(z.id)}
                    >
                      {unlocked ? z.name.split('. ')[1] : '🔒 잠김'}
                    </button>
                  );
                })}
              </div>
              <div
                style={{
                  marginTop: 8,
                  display: 'flex',
                  justifyContent: 'space-between',
                  fontSize: 11,
                  color: 'var(--ink-muted)',
                }}
              >
                <span>약초 {save.materials.mat_herb ?? 0}</span>
                <span>수정 {save.materials.mat_crystal ?? 0}</span>
                <span>주문서 {save.materials.item_scroll ?? 0}</span>
                <span>비스킷 {save.materials.item_pet_treat ?? 0}</span>
              </div>
            </div>
          </>
        )}

        {activeTab === 'classrooms' && (
          <ClassroomsTab
            save={save}
            onSelectLesson={handleSelectLesson}
            onGiftTeacher={handleGiftTeacher}
            onUpgradeSpell={handleUpgradeSpell}
          />
        )}

        {activeTab === 'deck' && (
          <DeckAndGearTab
            save={save}
            onEquipSpellSlot={handleEquipSpellSlot}
            onChangeAutoMode={(mode: AutoDeckMode) =>
              setSave((prev) => ({ ...prev, autoDeckMode: mode }))
            }
            onSelectPet={handleSelectPet}
            onRecruitPet={handleRecruitPet}
            onFeedPet={handleFeedPet}
            onBuyOrEquipGear={handleBuyOrEquipGear}
            onBuyBiscuit={handleBuyBiscuit}
          />
        )}

        {activeTab === 'story' && (
          <StoryAndExamsTab
            save={save}
            isExamRunning={battle.mode === 'exam'}
            onSelectZone={handleSelectZone}
            onLaunchStory={(story) =>
              setActiveDialogue({
                story,
                lines: story.lines,
                showStarterPicker:
                  story.chooseStarter && !save.completedStories.includes(story.id),
              })
            }
          />
        )}

        {activeTab === 'codex' && (
          <CodexTab
            save={save}
            onChangeUniformElement={(el) => {
              setSave((prev) => ({ ...prev, starterElement: el }));
              setBattle((b) => ({
                ...b,
                hero: {
                  ...b.hero,
                  element: el,
                  sprite: `./assets/hero/hero_grade1_${el}.webp`,
                },
              }));
              notify(`🧥 ${ELEMENTS[el].emoji} ${ELEMENTS[el].label} 신입 교복 & 지팡이로 갈아입었습니다!`);
            }}
          />
        )}
      </main>

      {/* Bottom 5-Tab Navigation Bar */}
      <nav className="bottom-nav" aria-label="메인 탭 메뉴">
        <button
          type="button"
          className={`nav-btn ${activeTab === 'battle' ? 'active' : ''}`}
          onClick={() => setActiveTab('battle')}
        >
          <Swords size={19} />
          <span>전투</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'classrooms' ? 'active' : ''}`}
          onClick={() => setActiveTab('classrooms')}
        >
          <GraduationCap size={19} />
          <span>수업</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'deck' ? 'active' : ''}`}
          onClick={() => setActiveTab('deck')}
        >
          <Sparkles size={19} />
          <span>마법/펫</span>
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'story' ? 'active' : ''}`}
          onClick={() => setActiveTab('story')}
        >
          <Compass size={19} />
          <span>스토리</span>
          {nextReadyStory && <span className="nav-dot" />}
        </button>
        <button
          type="button"
          className={`nav-btn ${activeTab === 'codex' ? 'active' : ''}`}
          onClick={() => setActiveTab('codex')}
        >
          <BookOpen size={19} />
          <span>도감</span>
        </button>
      </nav>

      {/* Visual Novel Story / Aptitude Test Modal */}
      {activeDialogue && (
        <DialogueModal
          story={activeDialogue.story}
          lines={activeDialogue.lines}
          playerName={save.playerName}
          starterElement={save.starterElement}
          activePet={save.activePetId ? PET_MAP[save.activePetId] : null}
          showStarterPicker={activeDialogue.showStarterPicker}
          onFinish={handleDialogueFinish}
          onChooseStarter={handleChooseStarter}
        />
      )}

      {/* Offline Reward Settlement Modal (Homeroom Teacher Lina) */}
      {pendingOffline && (
        <OfflineRewardModal
          summary={pendingOffline.summary}
          onClaim={() => {
            setSave(pendingOffline.nextSave);
            persistSave(pendingOffline.nextSave);
            setPendingOffline(null);
            notify('⭐ 오프라인 방치 보상을 모두 수령했습니다!');
          }}
        />
      )}

      {/* Settings & Save Code Backup Modal */}
      {showSettings && (
        <SettingsModal
          save={save}
          onClose={() => setShowSettings(false)}
          onRename={(name) => setSave((prev) => ({ ...prev, playerName: name }))}
          onImportSave={(loaded) => {
            setSave(loaded);
            persistSave(loaded);
            setBattle(createBattleState(loaded, 'farm'));
            notify('💾 세이브 데이터를 복원했습니다!');
          }}
          onResetSave={() => {
            clearSave();
            const fresh = createInitialSave();
            setSave(fresh);
            setBattle(createBattleState(fresh, 'farm'));
            setActiveDialogue({ story: STORY_MAP.ep_0_1, lines: STORY_MAP.ep_0_1.lines });
          }}
          onNotify={notify}
        />
      )}

      {/* Toast Banner */}
      {toast && <div className="toast-banner">{toast}</div>}
    </div>
  );
}

export default App;
