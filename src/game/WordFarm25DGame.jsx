import React, {
  forwardRef,
  useEffect,
  useImperativeHandle,
  useRef,
  useState,
  useCallback
} from 'react';
import './css/game25d.css';
import './css/minigames.css';
import { createWordFarmEngine } from './engine/worldEngine.js';
import LoadingOverlay from './components/LoadingOverlay.jsx';
import ToastBanner from './components/ToastBanner.jsx';
import TopHud from './components/TopHud.jsx';
import SpriteInspector from './components/SpriteInspector.jsx';
import HotbarDock from './components/HotbarDock.jsx';
import MinimapDock from './components/MinimapDock.jsx';
import MarketModal from './components/modals/MarketModal.jsx';
import PestQuizModal from './components/modals/PestQuizModal.jsx';
import WordCombatModal from './components/modals/WordCombatModal.jsx';
import RangerModal from './components/modals/RangerModal.jsx';
import EnchantmentDraftModal from './components/modals/EnchantmentDraftModal.jsx';
import WordArcadeStage from './components/WordArcadeStage.jsx';

const INITIAL_GAME_STATE = {
  hp: 12,
  maxHp: 12,
  souls: 50,
  maxSouls: 100,
  gold: 320,
  level: 1,
  exp: 0,
  expMax: 100,
  wordsLearned: 0,
  sceneMode: 'arcade',
  arcadeTab: 'wordle',
  arcadeReturnScene: 'overworld',
  arcadeContext: null,
  waveText: '⚔️ Đợt 1/4',
  battleCleared: false,
  isPoisoned: false,
  bossHud: null,
  battleCombat: null,
  activeDirKey: 'south',
  lightingMode: 'day',
  cameraPreset: 'hd2d',
  controllingRanger: false,
  rangerFollowing: true,
  sheathedTool: false,
  turntableMode: false,
  soundEnabled: true,
  selectedHotbar: 0,
  seeds: {
    carrot: 4,
    tomato: 3,
    potato: 2,
    watermelon: 2,
    pumpkin: 1,
    dragon_fruit: 0,
    frost_berry: 0
  },
  cropsBag: {
    carrot: 2,
    tomato: 1,
    potato: 1,
    watermelon: 0,
    pumpkin: 1,
    dragon_fruit: 0,
    frost_berry: 0
  },
  fertilizer: 3,
  pesticide: 2,
  scarecrowCharges: 0,
  enchantments: {},
  enchantTomes: 1,
  farmBuffs: {
    swiftSoup: false,
    pumpkinGuard: false,
    frostFocus: false,
    dragonMight: false
  },
  missedWords: [],
  spriteDataUrls: {}
};

const WordFarm25DGame = forwardRef(function WordFarm25DGame(
  { loadingText, onWorldReady, onWorldStateChange },
  ref
) {
  const stageRef = useRef(null);
  const canvasContainerRef = useRef(null);
  const battlefieldCanvasRef = useRef(null);
  const transitionCanvasRef = useRef(null);
  const minimapCanvasRef = useRef(null);
  const worldLabelsRef = useRef(null);
  const engineRef = useRef(null);
  const toastTimerRef = useRef(null);

  const onReadyRef = useRef(onWorldReady);
  const onStateChangeRef = useRef(onWorldStateChange);
  onReadyRef.current = onWorldReady;
  onStateChangeRef.current = onWorldStateChange;

  const [isLoading, setIsLoading] = useState(true);
  const [loadingMsg, setLoadingMsg] = useState(loadingText);
  const [gameState, setGameState] = useState(INITIAL_GAME_STATE);
  const [toast, setToast] = useState({ visible: false, text: '' });
  const [activeModal, setActiveModal] = useState(null);

  const showToast = useCallback((text) => {
    setToast({ visible: true, text });
    if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
    toastTimerRef.current = setTimeout(() => {
      setToast((prev) => ({ ...prev, visible: false }));
    }, 2600);
  }, []);

  useEffect(() => {
    engineRef.current?.setModalOpen?.(Boolean(activeModal));
  }, [activeModal]);

  useEffect(() => {
    let disposed = false;
    const engine = createWordFarmEngine({
      stageEl: stageRef.current,
      canvasContainerEl: canvasContainerRef.current,
      battlefieldCanvasEl: battlefieldCanvasRef.current,
      transitionCanvasEl: transitionCanvasRef.current,
      minimapCanvasEl: minimapCanvasRef.current,
      worldLabelsEl: worldLabelsRef.current,
      callbacks: {
        onLoadingChange(visible, msg) {
          if (disposed) return;
          setIsLoading(visible);
          if (msg) setLoadingMsg(msg);
        },
        onStateChange(snapshot) {
          if (disposed) return;
          setGameState(snapshot);
          onStateChangeRef.current?.({
            gold: snapshot.gold,
            level: snapshot.level,
            exp: snapshot.exp,
            expMax: snapshot.expMax,
            wordsLearned: snapshot.wordsLearned,
            activeDirKey: snapshot.activeDirKey,
            lightingMode: snapshot.lightingMode,
            cameraPreset: snapshot.cameraPreset,
            controllingRanger: snapshot.controllingRanger,
            sheathedTool: snapshot.sheathedTool
          });
        },
        onToast(text) {
          if (!disposed) showToast(text);
        },
        onOpenModal(modalPayload) {
          if (!disposed) setActiveModal(modalPayload);
        },
        onCloseModals() {
          if (!disposed) setActiveModal(null);
        },
        onReady() {
          if (!disposed) {
            stageRef.current?.focus?.({ preventScroll: true });
            onReadyRef.current?.();
          }
        }
      }
    });

    engineRef.current = engine;
    engine.boot().catch((err) => {
      if (!disposed) {
        console.error('WordFarm25D boot error:', err);
        setIsLoading(true);
        setLoadingMsg(`Lỗi khởi tạo WebGL: ${err.message}`);
      }
    });

    return () => {
      disposed = true;
      if (toastTimerRef.current) clearTimeout(toastTimerRef.current);
      engine.dispose();
      if (engineRef.current === engine) {
        engineRef.current = null;
      }
    };
  }, [showToast]);

  useImperativeHandle(
    ref,
    () => ({
      teleport: (zone) => engineRef.current?.teleport(zone),
      setLighting: (mode) => engineRef.current?.setLighting(mode),
      setCameraPreset: (preset) => engineRef.current?.setCameraPreset(preset),
      rotateCam: (delta) => engineRef.current?.rotateCam(delta),
      toggleSheathe: () => engineRef.current?.toggleSheathe(),
      togglePlayRanger: () => engineRef.current?.togglePlayRanger(),
      faceDirection: (dirKey) => engineRef.current?.faceDirection(dirKey),
      openMiniGame: (tabKey) => engineRef.current?.openMiniGame(tabKey),
      enterBattlefield: () => engineRef.current?.enterBattlefield(),
      openMarket: (tab) => engineRef.current?.openMarket(tab),
      resize: () => engineRef.current?.resize(),
      focus: () => stageRef.current?.focus?.({ preventScroll: true }),
      dispose: () => engineRef.current?.dispose()
    }),
    []
  );

  const handleCloseModal = useCallback(() => {
    engineRef.current?.closeModals();
    stageRef.current?.focus?.({ preventScroll: true });
  }, []);

  return (
    <div
      ref={stageRef}
      tabIndex={-1}
      className={`wf25d-stage ${
        gameState.sceneMode === 'battlefield'
          ? 'in-battlefield'
          : gameState.sceneMode === 'arcade'
            ? 'in-arcade'
            : ''
      }`}
    >
      <LoadingOverlay visible={isLoading} message={loadingMsg} />

      <div ref={canvasContainerRef} className="wf25d-canvas-container" />
      <canvas ref={battlefieldCanvasRef} className="wf25d-battlefield-canvas" />
      <canvas ref={transitionCanvasRef} className="wf25d-transition-canvas" />
      <div ref={worldLabelsRef} className="wf25d-world-labels" />

      <ToastBanner text={toast.text} visible={toast.visible} />

      <TopHud
        gameState={gameState}
        onOpenMiniGame={(tabKey) => engineRef.current?.openMiniGame(tabKey)}
        onOpenEnchant={() => engineRef.current?.openEnchantModalFromHud()}
        onOpenMarketKitchen={() => engineRef.current?.openMarket('kitchen')}
        onSetCameraPreset={(preset) => engineRef.current?.setCameraPreset(preset)}
        onRotateCam={(delta) => engineRef.current?.rotateCam(delta)}
        onSetLighting={(mode) => engineRef.current?.setLighting(mode)}
        onToggleSound={() => engineRef.current?.toggleSound()}
      />

      {gameState.sceneMode === 'battlefield' && gameState.bossHud && (
        <div className={`boss-hud-bar ${gameState.bossHud.phase === 2 ? 'phase-2' : ''}`}>
          <div className="boss-hud-head">
            <span>🐉 {gameState.bossHud.name}</span>
            <span className="boss-phase-tag">
              {gameState.bossHud.phase === 2 ? '🔥 PHA 2 CUỒNG NỘ' : 'PHA 1'}
            </span>
            <b>
              {gameState.bossHud.hp}/{gameState.bossHud.maxHp} HP
            </b>
          </div>
          <div className="boss-hp-track">
            <div
              className={`boss-hp-fill ${gameState.bossHud.slowed ? 'slowed' : ''}`}
              style={{
                width: `${Math.max(0, Math.min(100, (gameState.bossHud.hp / Math.max(1, gameState.bossHud.maxHp)) * 100))}%`
              }}
            />
          </div>
        </div>
      )}

      <SpriteInspector
        gameState={gameState}
        onSelectDirection={(dirKey) => engineRef.current?.selectCompassDirection(dirKey)}
        onToggleTurntable={() => engineRef.current?.toggleTurntable()}
        onToggleSheathe={() => engineRef.current?.toggleSheathe()}
        onTogglePlayRanger={() => engineRef.current?.togglePlayRanger()}
      />

      <HotbarDock
        gameState={gameState}
        onSelectSlot={(idx) => engineRef.current?.selectHotbar(idx)}
        onUseArtifact={(idx) => engineRef.current?.useBattleArtifact(idx)}
        onTriggerDodge={() => engineRef.current?.triggerBattleDodge()}
        onTogglePlayRanger={() => engineRef.current?.togglePlayRanger()}
        onOpenBattleCharge={() => engineRef.current?.openMiniGame('speed', null, { kind: 'battlefield-charge' })}
      />

      {gameState.sceneMode === 'arcade' && (
        <WordArcadeStage
          gameState={gameState}
          engineRef={engineRef}
          onSwitchScene={(mode) => engineRef.current?.switchSceneMode(mode)}
          onSelectTab={(tabKey) => engineRef.current?.setArcadeTab(tabKey)}
          onOpenMarket={(tab) => engineRef.current?.openMarket(tab)}
          onOpenEnchant={() => engineRef.current?.openEnchantModalFromHud()}
          onReturnFromMission={() => engineRef.current?.returnFromArcade()}
          onUsePesticideMission={() => engineRef.current?.usePesticideFromArcade()}
        />
      )}

      <MinimapDock
        minimapCanvasRef={minimapCanvasRef}
        onTeleport={(zone) => engineRef.current?.teleport(zone)}
      />

      {activeModal?.type === 'market' && (
        <MarketModal
          initialTab={activeModal.initialTab}
          gameState={gameState}
          onBuySeed={(key) => engineRef.current?.buySeed(key)}
          onSellCrop={(key) => engineRef.current?.sellCrop(key)}
          onBuyTool={(toolId) => engineRef.current?.buyTool(toolId)}
          onCookFarmBuff={(recipeId) => engineRef.current?.cookFarmBuff(recipeId)}
          onOpenEnchant={() => engineRef.current?.openEnchantModalFromHud()}
          onClose={handleCloseModal}
        />
      )}

      {activeModal?.type === 'pest' && (
        <PestQuizModal
          modalData={activeModal}
          pesticideCount={gameState.pesticide}
          onSolve={(isRev) => engineRef.current?.solvePestQuiz(isRev)}
          onWrongOption={() => {
            engineRef.current?.playSound('error');
            showToast('❌ Nghĩa chưa đúng! Hãy thử chọn lại nhé.');
          }}
          onUsePesticide={() => engineRef.current?.usePesticide()}
          onClose={handleCloseModal}
        />
      )}

      {activeModal?.type === 'combat' && (
        <WordCombatModal
          modalData={activeModal}
          onComplete={(word) => engineRef.current?.completeWordCombat(word)}
          onMistake={(w, m) => engineRef.current?.recordMissedWord(w, m)}
          onSpeak={(w) => engineRef.current?.speakWord(w)}
          onPlaySound={(fn) => engineRef.current?.playSound(fn)}
          onToast={showToast}
          onSwitchMiniGame={(mode) => engineRef.current?.switchCombatToMiniGame(mode)}
          onClose={handleCloseModal}
        />
      )}

      {activeModal?.type === 'ranger' && (
        <RangerModal
          rangerFollowing={gameState.rangerFollowing}
          onToggleFollow={() => engineRef.current?.toggleRangerFollow()}
          onTogglePlayRanger={() => engineRef.current?.togglePlayRanger()}
          onClose={handleCloseModal}
        />
      )}

      {activeModal?.type === 'enchant-draft' && (
        <EnchantmentDraftModal
          modalData={activeModal}
          enchantments={gameState.enchantments}
          onPickEnchant={(id, consumeTome) => engineRef.current?.pickEnchantment(id, consumeTome)}
          onClose={handleCloseModal}
        />
      )}
    </div>
  );
});

export default WordFarm25DGame;
