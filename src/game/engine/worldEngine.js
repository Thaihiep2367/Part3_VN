import * as THREE from 'three';
import {
  CROP_DEFS,
  HOTBAR_ITEMS,
  PEST_QUIZZES,
  WORD_BANK,
  COMPASS_CELLS,
  ENCHANTMENT_DEFS,
  FARM_BUFF_RECIPES
} from '../data/gameData.js';
import { BattlefieldConfig } from '../data/battlefieldConfig.js';
import { createAudioFX } from './audio.js';
import { createPixelFXManager } from './pixelfxManager.js';
import { createWorldTextures } from './textures.js';
import { createWorldBuilder } from './worldBuilder.js';
import { createBattlefieldScene } from './battlefieldScene.js';

const STATIC_LABELS = [
  { x: -9.5, y: 6.2, z: -9.5, title: '🏡 Nhà Nông Dân' },
  { x: -12.5, y: 3.6, z: 2.2, title: '🏪 Chợ Quê Nông Sản' },
  { x: -2.2, y: 3.1, z: 0.2, title: '🎮 Đài Giải Đố 6 Mini-Games' },
  { x: 6.8, y: 2.2, z: 0.2, title: '🌾 Ruộng 12 Ô Nông Sản' },
  { x: -10.0, y: 1.9, z: 12.0, title: '🌉 Cầu Gỗ Hồ Sen' },
  { x: 12.5, y: 4.8, z: -13.2, title: '👑 Hang Động Từ Vựng' }
];

const CAVE_TRIGGER = { x: 12.5, z: -11.6, enterRadius: 1.65, rearmRadius: 2.4 };
const CAVE_EXIT_RETURN = { x: 12.5, z: -8.6 };

function scrambleString(word) {
  const arr = word.split('');
  for (let i = arr.length - 1; i > 0; i--) {
    const j = Math.floor(Math.random() * (i + 1));
    [arr[i], arr[j]] = [arr[j], arr[i]];
  }
  if (arr.join('') === word) arr.reverse();
  return arr;
}

export function createWordFarmEngine({
  stageEl,
  canvasContainerEl,
  battlefieldCanvasEl,
  transitionCanvasEl,
  minimapCanvasEl,
  worldLabelsEl,
  callbacks
}) {
  const audioFX = createAudioFX();
  const pixelFX = createPixelFXManager();
  const worldTextures = createWorldTextures();
  const worldBuilder = createWorldBuilder();

  const state = {
    hp: 12,
    baseMaxHp: 12,
    maxHp: 12,
    souls: 50,
    maxSouls: BattlefieldConfig.PLAYER_COMBAT.maxSouls || 100,
    gold: 320,
    level: 1,
    exp: 0,
    expMax: 100,
    sceneMode: 'arcade',
    arcadeTab: 'wordle',
    arcadeReturnScene: 'overworld',
    arcadeContext: null,
    waveText: `⚔️ Đợt 1/${BattlefieldConfig.WAVES.length}`,
    battleCleared: false,
    isPoisoned: false,
    bossHud: null,
    battleCombat: {
      dodgeCd: 0,
      dodgeMaxCd: BattlefieldConfig.DODGE.cooldown,
      dodging: false,
      postRollReady: false,
      comboStep: 0,
      hasteTimer: 0,
      shieldHp: 0,
      shieldTimer: 0,
      artifacts: BattlefieldConfig.ARTIFACTS.map((a) => ({
        id: a.id,
        keyNum: a.keyNum,
        icon: a.icon,
        name: a.name,
        cost: a.cost,
        cd: 0,
        maxCd: a.cooldown,
        canAfford: true,
        activeTimer: 0
      }))
    },
    transitionLocked: false,
    caveTriggerArmed: true,
    caveTriggerCooldown: 0,
    sheathedTool: false,
    controllingRanger: false,
    rangerFollowing: true,
    turntableMode: false,
    lightingMode: 'day',
    cameraPreset: 'hd2d',
    selectedHotbar: 0,
    activeDirKey: 'south',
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
    wordsLearned: 0
  };

  let scene = null;
  let camera = null;
  let renderer = null;
  let animFrameId = null;
  let isDisposed = false;
  let modalOpen = false;
  let hemiLight = null;
  let sunLight = null;
  let ambientLight = null;
  let raycaster = null;
  let mouseNDC = null;
  let battlefield = null;
  let spriteDataUrls = {};

  const camCtrl = {
    yaw: 0.0,
    targetYaw: 0.0,
    pitch: 0.58,
    targetPitch: 0.58,
    distance: 13.5,
    targetDistance: 13.5,
    dragging: false,
    lastMouseX: 0,
    lastMouseY: 0,
    focusPos: new THREE.Vector3(0, 0.8, 2)
  };

  const player = {
    x: -0.5,
    y: 0,
    z: 3.2,
    vy: 0,
    onGround: true,
    facingX: 0,
    facingZ: 1,
    moveSpeed: 6.2,
    walkPhase: 0,
    swingTimer: 0,
    moveTarget: null,
    root: null,
    spritePivot: null,
    mesh: null,
    mat: null,
    shadowMesh: null
  };

  const ranger = {
    x: 7.4,
    y: 0,
    z: -6.2,
    homeX: 7.4,
    homeZ: -6.2,
    walkPhase: 0,
    root: null,
    pivot: null,
    mesh: null,
    mat: null
  };

  const shiba = {
    x: -2.0,
    y: 0,
    z: 3.8,
    walkPhase: 0,
    root: null,
    pivot: null,
    mesh: null
  };

  const monsters = [];
  const particles = [];
  let clickMarker = null;
  let fireflies = null;
  const keysDown = {};
  let activeInteraction = null;
  let activePestPlot = null;
  let activeCombatTarget = null;
  let labelDomNodes = [];
  let promptDomNode = null;
  let stepSoundAccum = 0;

  function getStageDims() {
    const w = Math.max(320, stageEl?.clientWidth || 800);
    const h = Math.max(180, stageEl?.clientHeight || 600);
    return { w, h };
  }

  function getSnapshot() {
    return {
      hp: state.hp,
      maxHp: state.maxHp,
      souls: state.souls,
      maxSouls: state.maxSouls,
      gold: state.gold,
      level: state.level,
      exp: state.exp,
      expMax: state.expMax,
      wordsLearned: state.wordsLearned,
      sceneMode: state.sceneMode,
      arcadeTab: state.arcadeTab,
      arcadeReturnScene: state.arcadeReturnScene,
      arcadeContext: state.arcadeContext,
      waveText: state.waveText,
      battleCleared: state.battleCleared,
      isPoisoned: state.isPoisoned,
      bossHud: state.bossHud,
      battleCombat: state.battleCombat,
      activeDirKey: state.activeDirKey,
      lightingMode: state.lightingMode,
      cameraPreset: state.cameraPreset,
      controllingRanger: state.controllingRanger,
      rangerFollowing: state.rangerFollowing,
      sheathedTool: state.sheathedTool,
      turntableMode: state.turntableMode,
      soundEnabled: audioFX.enabled,
      selectedHotbar: state.selectedHotbar,
      seeds: { ...state.seeds },
      cropsBag: { ...state.cropsBag },
      fertilizer: state.fertilizer,
      pesticide: state.pesticide,
      scarecrowCharges: state.scarecrowCharges,
      enchantments: { ...state.enchantments },
      enchantTomes: state.enchantTomes,
      farmBuffs: { ...state.farmBuffs },
      missedWords: state.missedWords.slice(),
      spriteDataUrls
    };
  }

  function emitState() {
    callbacks?.onStateChange?.(getSnapshot());
  }

  function showToast(msg) {
    callbacks?.onToast?.(msg);
  }

  function create25DBillboard(texture, widthWorld, heightWorld) {
    const root = new THREE.Group();
    const shadowGeo = new THREE.CircleGeometry(widthWorld * 0.36, 16);
    const shadowMat = new THREE.MeshBasicMaterial({
      color: 0x050806,
      transparent: true,
      opacity: 0.42,
      depthWrite: false
    });
    const shadowMesh = new THREE.Mesh(shadowGeo, shadowMat);
    shadowMesh.rotation.x = -Math.PI / 2;
    shadowMesh.position.y = 0.025;
    root.add(shadowMesh);

    const pivot = new THREE.Group();
    const planeGeo = new THREE.PlaneGeometry(widthWorld, heightWorld);
    planeGeo.translate(0, heightWorld / 2, 0);

    const mat = new THREE.MeshStandardMaterial({
      map: texture,
      transparent: true,
      alphaTest: 0.32,
      roughness: 0.85,
      metalness: 0.02,
      side: THREE.DoubleSide
    });

    const mesh = new THREE.Mesh(planeGeo, mat);
    mesh.castShadow = true;
    mesh.receiveShadow = false;

    if (THREE.MeshDepthMaterial && THREE.RGBADepthPacking) {
      mesh.customDepthMaterial = new THREE.MeshDepthMaterial({
        depthPacking: THREE.RGBADepthPacking,
        map: texture,
        alphaTest: 0.35
      });
    }

    pivot.add(mesh);
    root.add(pivot);
    return { root, pivot, mesh, mat, shadowMesh };
  }

  function computeCameraRelativeDirection(faceX, faceZ, cameraYaw) {
    const screenX = faceX * Math.cos(cameraYaw) - faceZ * Math.sin(cameraYaw);
    const screenY = faceX * Math.sin(cameraYaw) + faceZ * Math.cos(cameraYaw);
    const deg = (Math.atan2(screenX, screenY) * 180) / Math.PI;
    if (deg >= -22.5 && deg < 22.5) {
      return state.sheathedTool ? 'south 2' : 'south';
    }
    if (deg >= 22.5 && deg < 67.5) return 'south-east';
    if (deg >= 67.5 && deg < 112.5) return 'east';
    if (deg >= 112.5 && deg < 157.5) return 'north-east';
    if (deg >= 157.5 || deg < -157.5) return 'north';
    if (deg >= -157.5 && deg < -112.5) return 'north-west';
    if (deg >= -112.5 && deg < -67.5) return 'west';
    return 'south-west';
  }

  function applyHeroTexture(dirKey) {
    const targetKey = state.controllingRanger ? 'image' : dirKey;
    const spriteObj = worldTextures.modelSprites[targetKey];
    if (!spriteObj || !player.mat) return;

    if (player.mat.map !== spriteObj.texture) {
      player.mat.map = spriteObj.texture;
      player.mat.needsUpdate = true;
      if (player.mesh.customDepthMaterial) {
        player.mesh.customDepthMaterial.map = spriteObj.texture;
        player.mesh.customDepthMaterial.needsUpdate = true;
      }
    }

    if (state.activeDirKey !== targetKey) {
      state.activeDirKey = targetKey;
      emitState();
    }
  }

  function spawnDustPuff(x, y, z, color = 0xd8c39e, count = 2) {
    if (!scene) return;
    for (let i = 0; i < count; i++) {
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.14, 0.14, 0.14),
        new THREE.MeshBasicMaterial({ color, transparent: true, opacity: 0.75 })
      );
      m.position.set(x + (Math.random() - 0.5) * 0.35, y + 0.12, z + (Math.random() - 0.5) * 0.35);
      scene.add(m);
      particles.push({
        mesh: m,
        vx: (Math.random() - 0.5) * 1.2,
        vy: 0.9 + Math.random() * 1.1,
        vz: (Math.random() - 0.5) * 1.2,
        gravity: -2.0,
        life: 0.45,
        maxLife: 0.45
      });
    }
  }

  function spawnHarvestBurst(x, y, z, cropColor) {
    if (!scene) return;
    for (let i = 0; i < 12; i++) {
      const isGold = i % 2 === 0;
      const m = new THREE.Mesh(
        new THREE.BoxGeometry(0.22, 0.22, 0.22),
        new THREE.MeshStandardMaterial({
          color: isGold ? 0xf1c40f : cropColor,
          emissive: isGold ? 0x6e5200 : 0x000000,
          roughness: 0.4
        })
      );
      m.position.set(x, y + 0.45, z);
      scene.add(m);
      const ang = (i / 12) * Math.PI * 2;
      const spd = 2.0 + Math.random() * 1.8;
      particles.push({
        mesh: m,
        vx: Math.cos(ang) * spd,
        vy: 3.8 + Math.random() * 2.2,
        vz: Math.sin(ang) * spd,
        gravity: -9.8,
        spin: true,
        life: 0.95,
        maxLife: 0.95
      });
    }
  }

  function spawnFloatingWorldText(worldX, worldY, worldZ, text, color = '#ffeaa7') {
    if (!worldLabelsEl || !camera) return;
    const { w, h } = getStageDims();
    const v = new THREE.Vector3(worldX, worldY, worldZ);
    v.project(camera);
    if (v.z > 1) return;
    const sx = (v.x * 0.5 + 0.5) * w;
    const sy = (-v.y * 0.5 + 0.5) * h;

    const el = document.createElement('div');
    el.className = 'floating-dmg';
    el.style.left = `${sx}px`;
    el.style.top = `${sy}px`;
    el.style.color = color;
    el.textContent = text;
    worldLabelsEl.appendChild(el);
    setTimeout(() => el.remove(), 1150);
  }

  function gainExp(amount) {
    state.exp += amount;
    while (state.exp >= state.expMax) {
      state.exp -= state.expMax;
      state.level += 1;
      state.expMax = Math.round(state.expMax * 1.25);
      audioFX.harvest();
      spawnHarvestBurst(player.x, player.y + 0.5, player.z, 0x55efc4);
      showToast(`🎉 THĂNG CẤP! Nông Dân đạt Level ${state.level}!`);
    }
    emitState();
  }

  function initMonsters() {
    const defs = [
      {
        id: 'slime',
        name: 'Sát Thủ Chanh',
        hp: 2,
        maxHp: 2,
        x: 9.2,
        z: -4.6,
        tex: worldTextures.entityTex.lemonSlime,
        w: 1.55,
        h: 1.35,
        goldReward: 35
      },
      {
        id: 'melon',
        name: 'Dưa Hấu Nổ',
        hp: 3,
        maxHp: 3,
        x: 13.8,
        z: -5.8,
        tex: worldTextures.entityTex.bombMelon,
        w: 1.75,
        h: 1.55,
        goldReward: 55
      },
      {
        id: 'boss',
        name: 'Vua Bí Ngô Canh Cổng',
        hp: 4,
        maxHp: 4,
        x: 12.5,
        z: -9.8,
        tex: worldTextures.entityTex.pumpkinBoss,
        w: 2.35,
        h: 2.15,
        goldReward: 95
      }
    ];

    defs.forEach((d, idx) => {
      const b = create25DBillboard(d.tex, d.w, d.h);
      const gy = worldBuilder.getGroundHeight(d.x, d.z);
      b.root.position.set(d.x, gy, d.z);
      scene.add(b.root);
      monsters.push({
        ...d,
        homeX: d.x,
        homeZ: d.z,
        y: gy,
        phase: idx * 2.1,
        respawnTimer: 0,
        ...b
      });
    });
  }

  function initFireflies() {
    const count = 55;
    const geo = new THREE.BufferGeometry();
    const pos = new Float32Array(count * 3);
    for (let i = 0; i < count; i++) {
      pos[i * 3] = (Math.random() - 0.5) * 38;
      pos[i * 3 + 1] = 0.6 + Math.random() * 2.8;
      pos[i * 3 + 2] = (Math.random() - 0.5) * 36;
    }
    geo.setAttribute('position', new THREE.BufferAttribute(pos, 3));
    const mat = new THREE.PointsMaterial({
      color: 0xffeaa7,
      size: 0.24,
      transparent: true,
      opacity: 0.0
    });
    fireflies = new THREE.Points(geo, mat);
    scene.add(fireflies);
  }

  function applyLightingMode(mode) {
    state.lightingMode = mode;
    if (scene && hemiLight && sunLight) {
      if (mode === 'day') {
        scene.background = new THREE.Color(0x87ceeb);
        scene.fog = new THREE.FogExp2(0x9bd7f0, 0.014);
        hemiLight.color.setHex(0xdff9fb);
        hemiLight.groundColor.setHex(0x4b6b3c);
        hemiLight.intensity = 0.72;
        sunLight.color.setHex(0xfff5d6);
        sunLight.intensity = 1.22;
        sunLight.position.set(16, 26, 14);
        if (fireflies) fireflies.material.opacity = 0.0;
      } else if (mode === 'sunset') {
        scene.background = new THREE.Color(0xd36b47);
        scene.fog = new THREE.FogExp2(0xc96c50, 0.017);
        hemiLight.color.setHex(0xffbe76);
        hemiLight.groundColor.setHex(0x3c2722);
        hemiLight.intensity = 0.62;
        sunLight.color.setHex(0xff793f);
        sunLight.intensity = 1.15;
        sunLight.position.set(-22, 13, 16);
        if (fireflies) fireflies.material.opacity = 0.55;
      } else {
        scene.background = new THREE.Color(0x0c1426);
        scene.fog = new THREE.FogExp2(0x0c1528, 0.02);
        hemiLight.color.setHex(0x4a69bd);
        hemiLight.groundColor.setHex(0x141d26);
        hemiLight.intensity = 0.45;
        sunLight.color.setHex(0x82ccdd);
        sunLight.intensity = 0.52;
        sunLight.position.set(-14, 22, -12);
        if (fireflies) fireflies.material.opacity = 0.92;
      }
    }
    emitState();
  }

  function setCameraPreset(preset) {
    state.cameraPreset = preset;
    if (preset === 'hd2d') {
      camCtrl.targetPitch = 0.55;
      camCtrl.targetDistance = 13.5;
    } else if (preset === 'iso') {
      camCtrl.targetPitch = 0.78;
      camCtrl.targetDistance = 17.5;
      camCtrl.targetYaw = Math.PI / 4;
    } else if (preset === 'close') {
      camCtrl.targetPitch = 0.42;
      camCtrl.targetDistance = 8.8;
    }
    emitState();
  }

  function findNearestInteraction() {
    let best = null;
    let bestDist = 2.35;

    for (let i = 0; i < worldBuilder.plotObjects.length; i++) {
      const pl = worldBuilder.plotObjects[i];
      const d = Math.hypot(player.x - pl.x, player.z - pl.z);
      if (d < 1.95 && d < bestDist) {
        bestDist = d;
        let actionLabel = 'Gieo Hạt';
        if (pl.crop) {
          if (pl.pest) actionLabel = '🐛 Bắt Sâu (Quiz)';
          else if (pl.elapsed >= pl.growSec) actionLabel = `🧺 Thu Hoạch ${CROP_DEFS[pl.crop].name}`;
          else actionLabel = `✨ Bón Phân (${Math.ceil(pl.growSec - pl.elapsed)}s)`;
        }
        best = { type: 'plot', plot: pl, x: pl.x, y: 1.05, z: pl.z, label: `[E] Ô #${i + 1}: ${actionLabel}` };
      }
    }

    const dMarket = Math.hypot(player.x - -12.5, player.z - 2.2);
    if (dMarket < 3.4 && dMarket < bestDist + 1.0) {
      best = { type: 'market', x: -12.5, y: 2.9, z: 2.2, label: '[E] Mở Chợ Quê Nông Sản 🏪' };
    }

    const dGameLab = Math.hypot(player.x - -2.2, player.z - 0.2);
    if (dGameLab < 2.6) {
      best = {
        type: 'gamelab',
        x: -2.2,
        y: 2.65,
        z: 0.2,
        label: '[E] Mở Phòng Giải Đố 6 Mini-Games 🎮'
      };
    }

    if (!state.controllingRanger) {
      const dRanger = Math.hypot(player.x - ranger.x, player.z - ranger.z);
      if (dRanger < 2.3) {
        best = { type: 'ranger', x: ranger.x, y: ranger.y + 2.1, z: ranger.z, label: '[E] Trò Chuyện Xạ Thủ (image.png) 🏹' };
      }
    }

    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (m.hp <= 0) continue;
      const d = Math.hypot(player.x - m.x, player.z - m.z);
      if (d < 2.8) {
        best = { type: 'monster', monster: m, x: m.x, y: m.y + m.h + 0.35, z: m.z, label: `[E] Đánh ${m.name} (${m.hp}/${m.maxHp} HP) ⚔️` };
      }
    }

    const dCave = Math.hypot(player.x - 12.5, player.z - -11.6);
    if (dCave < 3.1) {
      best = { type: 'portal', x: 12.5, y: 3.2, z: -12.2, label: '⚔️ Bước Vào Cửa Hang Chiến Trường!' };
    }

    return best;
  }

  function recordMissedWord(word, meaning) {
    if (!word) return;
    if (!state.missedWords.some((item) => item.word === word)) {
      state.missedWords.push({ word, correct: meaning || 'Nông sản trang trại' });
      emitState();
    }
  }

  function openMarketModal(tabOverride = 'seeds') {
    modalOpen = true;
    clearAllHeldInputs();
    callbacks?.onOpenModal?.({ type: 'market', initialTab: tabOverride });
  }

  function openPestQuizModal(plot) {
    activePestPlot = plot;
    let q;
    let isReviewMistake = false;

    if (state.missedWords.length > 0) {
      isReviewMistake = true;
      const missed = state.missedWords[0];
      const decoys = ['Củ Khoai Tây', 'Đám Mây Đen', 'Ngọn Đuốc Sáng', 'Hòn Đá Tảng', 'Cành Cây Khô']
        .filter((d) => d !== missed.correct)
        .slice(0, 3);
      q = { word: missed.word, correct: missed.correct, wrongs: decoys };
    } else {
      q = PEST_QUIZZES[Math.floor(Math.random() * PEST_QUIZZES.length)];
    }

    const options = [q.correct, ...q.wrongs].sort(() => Math.random() - 0.5);
    audioFX.speakWord(q.word);
    modalOpen = true;
    clearAllHeldInputs();
    callbacks?.onOpenModal?.({
      type: 'pest',
      word: q.word,
      correct: q.correct,
      options,
      isReviewMistake
    });
  }

  function openWordCombatModal(mon) {
    activeCombatTarget = mon;
    const challenge = WORD_BANK[Math.floor(Math.random() * WORD_BANK.length)];
    const bank = scrambleString(challenge.w);
    modalOpen = true;
    clearAllHeldInputs();
    callbacks?.onOpenModal?.({
      type: 'combat',
      monsterId: mon.id,
      monsterName: mon.name,
      monsterHp: mon.hp,
      monsterMaxHp: mon.maxHp,
      word: challenge.w,
      meaning: challenge.m,
      clue: challenge.clue,
      bank
    });
  }

  function openRangerModal() {
    modalOpen = true;
    clearAllHeldInputs();
    callbacks?.onOpenModal?.({ type: 'ranger' });
  }

  function openMiniGame(tabKey = 'wordle', monsterRef = null, extraCtx = null) {
    state.arcadeReturnScene = state.sceneMode === 'battlefield' ? 'battlefield' : 'overworld';
    state.arcadeTab = tabKey || 'wordle';
    state.arcadeContext =
      extraCtx ||
      (monsterRef
        ? { kind: 'overworld-monster', monsterId: monsterRef.id, monsterName: monsterRef.name }
        : null);
    closeModals();
    switchSceneMode('arcade');
  }

  function switchSceneMode(targetMode) {
    if (isControlLocked()) return;
    clearAllHeldInputs();

    if (targetMode === 'arcade') {
      if (canvasContainerEl) canvasContainerEl.style.display = 'none';
      if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'none';
      state.sceneMode = 'arcade';
      emitState();
      return;
    }

    if (targetMode === 'battlefield') {
      state.arcadeContext = null;
      if (canvasContainerEl) canvasContainerEl.style.display = 'none';
      if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'block';
      state.sceneMode = 'battlefield';
      if (battlefield?.isActive?.()) {
        battlefield.resize?.();
        showToast('⚔️ Quay lại Hang Động tiếp tục chiến đấu!');
      } else {
        battlefield?.enter?.();
        showToast('⚔️ Đã vào Hang Động 2D! WASD di chuyển, Space lăn né, 1–3 Cổ Vật.');
      }
      emitState();
      return;
    }

    // targetMode === 'overworld'
    state.arcadeContext = null;
    if (battlefield?.isActive?.()) {
      battlefield.exit?.();
      state.bossHud = null;
      state.isPoisoned = false;
      player.moveTarget = null;
      player.x = CAVE_EXIT_RETURN.x;
      player.z = CAVE_EXIT_RETURN.z;
      player.y = worldBuilder.getGroundHeight(player.x, player.z);
    }
    if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'none';
    if (canvasContainerEl) canvasContainerEl.style.display = 'block';
    state.sceneMode = 'overworld';
    resize();
    if (renderer && scene && camera) {
      renderer.render(scene, camera);
    }
    emitState();
  }

  function recomputeMaxHp() {
    const prevMax = state.maxHp;
    const bonusLeech = (state.enchantments?.leeching || 0) >= 3 ? 2 : 0;
    const bonusPumpkin = state.farmBuffs?.pumpkinGuard ? 4 : 0;
    state.maxHp = (state.baseMaxHp || 12) + bonusLeech + bonusPumpkin;
    if (state.maxHp > prevMax) {
      state.hp = Math.min(state.maxHp, state.hp + (state.maxHp - prevMax));
    } else if (state.hp > state.maxHp) {
      state.hp = state.maxHp;
    }
  }

  function maybeGrantWordTome(prevWords, nextWords) {
    if (Math.floor(nextWords / 3) > Math.floor(prevWords / 3)) {
      state.enchantTomes = (state.enchantTomes || 0) + 1;
      showToast('📖 Tích lũy đủ 3 từ mới! Nhận +1 Sách Phù Phép [B]!');
    }
  }

  function openEnchantDraftModal(sourceLabel = '🎁 Kho Báu', consumeTome = false) {
    const pool = Object.values(ENCHANTMENT_DEFS).filter(
      (def) => (state.enchantments[def.id] || 0) < (def.maxLevel || 3)
    );
    if (pool.length === 0) {
      if (consumeTome && state.enchantTomes > 0) state.enchantTomes -= 1;
      state.gold += 120;
      state.baseMaxHp += 2;
      recomputeMaxHp();
      audioFX.harvest();
      showToast('👑 Toàn bộ Phù Phép đã tối đa! Quy đổi +120 Vàng & +2 Max HP!');
      emitState();
      return;
    }
    const shuffled = [...pool].sort(() => Math.random() - 0.5).slice(0, 3);
    const choices = shuffled.map((def) => {
      const curLv = state.enchantments[def.id] || 0;
      const nextLv = curLv + 1;
      return {
        id: def.id,
        icon: def.icon,
        name: def.name,
        tag: def.tag,
        currentLevel: curLv,
        nextLevel: nextLv,
        desc: def.desc(nextLv)
      };
    });
    modalOpen = true;
    clearAllHeldInputs();
    callbacks?.onOpenModal?.({
      type: 'enchant-draft',
      sourceLabel,
      consumeTome,
      choices
    });
  }

  function closeModals() {
    modalOpen = false;
    callbacks?.onCloseModals?.();
  }

  function interactWithPlot(pl) {
    player.swingTimer = 0.32;
    const selectedItem = HOTBAR_ITEMS[state.selectedHotbar].key;

    if (pl.crop && pl.pest) {
      if (selectedItem === 'pesticide' && state.pesticide > 0) {
        state.pesticide -= 1;
        pl.pest = false;
        worldBuilder.rebuildPlotCropMesh(pl);
        audioFX.harvest();
        spawnHarvestBurst(pl.x, 0.4, pl.z, 0x2ecc71);
        spawnFloatingWorldText(pl.x, 1.3, pl.z, '🧪 Đã Xịt Thuốc Trừ Sâu!', '#55efc4');
        emitState();
        return;
      }
      activePestPlot = pl;
      openMiniGame('cloze', null, { kind: 'pest-plot', plotIndex: pl.index });
      return;
    }

    if (pl.crop && pl.elapsed >= pl.growSec) {
      const cropKey = pl.crop;
      const def = CROP_DEFS[cropKey];
      const qty = 2 + (Math.random() < 0.35 ? 1 : 0);
      state.cropsBag[cropKey] = (state.cropsBag[cropKey] || 0) + qty;
      pl.crop = null;
      pl.elapsed = 0;
      pl.growSec = 0;
      pl.pest = false;
      worldBuilder.rebuildPlotCropMesh(pl);

      audioFX.harvest();
      spawnHarvestBurst(pl.x, 0.3, pl.z, def.color);
      spawnFloatingWorldText(pl.x, 1.3, pl.z, `+${qty} ${def.icon} ${def.name}`, '#f1c40f');
      state.souls = Math.min(state.maxSouls, (state.souls || 0) + 10);
      gainExp(28);
      emitState();
      return;
    }

    if (pl.crop && pl.elapsed < pl.growSec) {
      if (state.fertilizer > 0) {
        state.fertilizer -= 1;
        pl.elapsed = pl.growSec;
        worldBuilder.rebuildPlotCropMesh(pl);
        audioFX.plant();
        spawnHarvestBurst(pl.x, 0.25, pl.z, 0xf1c40f);
        spawnFloatingWorldText(pl.x, 1.2, pl.z, '✨ Chín Thần Tốc!', '#55efc4');
        emitState();
      } else {
        const left = Math.ceil(pl.growSec - pl.elapsed);
        showToast(`⏳ ${CROP_DEFS[pl.crop].name} còn ${left}s nữa mới chín! (Mua Phân Bón ở Chợ Quê)`);
      }
      return;
    }

    let seedToPlant = CROP_DEFS[selectedItem] ? selectedItem : null;
    if (!seedToPlant || (state.seeds[seedToPlant] || 0) <= 0) {
      seedToPlant = Object.keys(CROP_DEFS).find((k) => (state.seeds[k] || 0) > 0) || null;
    }

    if (!seedToPlant) {
      audioFX.error();
      showToast('🌱 Đã hết hạt giống! Hãy ghé Chợ Quê Nông Sản để mua thêm.');
      return;
    }

    state.seeds[seedToPlant] -= 1;
    pl.crop = seedToPlant;
    pl.elapsed = 0;
    pl.growSec = CROP_DEFS[seedToPlant].growSec;
    pl.pest = false;
    worldBuilder.rebuildPlotCropMesh(pl);

    audioFX.plant();
    spawnDustPuff(pl.x, 0.28, pl.z, 0x8d5524, 6);
    spawnFloatingWorldText(pl.x, 1.1, pl.z, `🌱 Gieo ${CROP_DEFS[seedToPlant].name}`, '#82e0aa');
    emitState();
  }

  function triggerInteraction() {
    if (modalOpen) return;
    const inter = activeInteraction || findNearestInteraction();
    if (!inter) {
      player.swingTimer = 0.28;
      audioFX.step();
      return;
    }
    if (inter.type === 'plot') interactWithPlot(inter.plot);
    else if (inter.type === 'market') openMarketModal('seeds');
    else if (inter.type === 'gamelab') openMiniGame('wordle');
    else if (inter.type === 'ranger') openRangerModal();
    else if (inter.type === 'monster') {
      if (inter.monster.id === 'boss') {
        openMiniGame('boss-search', inter.monster);
      } else if (inter.monster.id === 'melon') {
        openMiniGame('cloze', inter.monster);
      } else {
        openMiniGame('search', inter.monster);
      }
    } else if (inter.type === 'portal') {
      enterCaveBattlefield();
    }
  }

  function drawMinimap() {
    const c = minimapCanvasEl;
    if (!c) return;
    const ctx = c.getContext('2d');
    const w = c.width;
    const h = c.height;
    ctx.fillStyle = '#12354a';
    ctx.fillRect(0, 0, w, h);

    const toX = (wx) => ((wx + 25) / 50) * w;
    const toY = (wz) => ((wz + 24) / 48) * h;

    ctx.fillStyle = '#4e8c35';
    ctx.fillRect(toX(-24), toY(-23), (48 / 50) * w, (46 / 48) * h);

    ctx.fillStyle = '#c0392b';
    ctx.fillRect(toX(-12.8), toY(-12.2), 22, 16);

    ctx.fillStyle = '#f39c12';
    ctx.fillRect(toX(-14.5), toY(1.0), 16, 10);

    ctx.fillStyle = '#2980b9';
    ctx.beginPath();
    ctx.ellipse(toX(-10), toY(12), 18, 10, 0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#8e44ad';
    ctx.fillRect(toX(9.5), toY(-15), 24, 16);

    worldBuilder.plotObjects.forEach((pl) => {
      ctx.fillStyle = pl.pest
        ? '#e74c3c'
        : pl.crop
          ? pl.elapsed >= pl.growSec
            ? '#f1c40f'
            : '#2ecc71'
          : '#6d4c41';
      ctx.fillRect(toX(pl.x) - 3, toY(pl.z) - 3, 6, 6);
    });

    monsters.forEach((m) => {
      if (m.hp <= 0) return;
      ctx.fillStyle = '#ff4757';
      ctx.beginPath();
      ctx.arc(toX(m.x), toY(m.z), 3.2, 0, Math.PI * 2);
      ctx.fill();
    });

    ctx.fillStyle = '#00d2d3';
    ctx.beginPath();
    ctx.arc(toX(-2.2), toY(0.2), 4.0, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#55efc4';
    ctx.beginPath();
    ctx.arc(toX(ranger.x), toY(ranger.z), 3.5, 0, Math.PI * 2);
    ctx.fill();

    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.arc(toX(player.x), toY(player.z), 4.5, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#000';
    ctx.lineWidth = 1.5;
    ctx.stroke();
  }

  function initFloatingLabels() {
    if (!worldLabelsEl) return;
    worldLabelsEl.innerHTML = '';
    labelDomNodes = [];
    STATIC_LABELS.forEach((lbl) => {
      const el = document.createElement('div');
      el.className = 'world-tag';
      el.textContent = lbl.title;
      worldLabelsEl.appendChild(el);
      labelDomNodes.push({ el, ...lbl });
    });

    promptDomNode = document.createElement('div');
    promptDomNode.className = 'world-tag prompt';
    promptDomNode.style.display = 'none';
    worldLabelsEl.appendChild(promptDomNode);
  }

  function updateFloatingLabels() {
    if (!camera || !promptDomNode) return;
    const { w, h } = getStageDims();
    const tmp = new THREE.Vector3();

    labelDomNodes.forEach((item) => {
      tmp.set(item.x, item.y, item.z).project(camera);
      if (tmp.z > 1) {
        item.el.style.opacity = '0';
      } else {
        const dist = Math.hypot(player.x - item.x, player.z - item.z);
        item.el.style.opacity = dist < 24 ? '0.92' : '0.35';
        item.el.style.left = `${(tmp.x * 0.5 + 0.5) * w}px`;
        item.el.style.top = `${(-tmp.y * 0.5 + 0.5) * h}px`;
      }
    });

    activeInteraction = findNearestInteraction();
    if (activeInteraction && !modalOpen) {
      tmp.set(activeInteraction.x, activeInteraction.y, activeInteraction.z).project(camera);
      if (tmp.z <= 1) {
        promptDomNode.style.display = 'block';
        promptDomNode.textContent = activeInteraction.label;
        promptDomNode.style.left = `${(tmp.x * 0.5 + 0.5) * w}px`;
        promptDomNode.style.top = `${(-tmp.y * 0.5 + 0.5) * h}px`;
      } else {
        promptDomNode.style.display = 'none';
      }
    } else {
      promptDomNode.style.display = 'none';
    }
  }

  function clearAllHeldInputs() {
    Object.keys(keysDown).forEach((k) => {
      keysDown[k] = false;
    });
    player.moveTarget = null;
  }

  function isControlLocked() {
    return Boolean(state.transitionLocked || pixelFX.isTransitioning());
  }

  function getOverworldPlayerScreenNorm() {
    if (!camera) return { x: 0.5, y: 0.5 };
    const v = new THREE.Vector3(player.x, player.y + 0.9, player.z).project(camera);
    return {
      x: Math.max(0.12, Math.min(0.88, v.x * 0.5 + 0.5)),
      y: Math.max(0.12, Math.min(0.88, -v.y * 0.5 + 0.5))
    };
  }

  function enterCaveBattlefield() {
    if (state.sceneMode !== 'overworld' || isControlLocked()) return;
    state.transitionLocked = true;
    state.caveTriggerArmed = false;
    clearAllHeldInputs();
    closeModals();

    const focus = getOverworldPlayerScreenNorm();
    const doSwap = () => {
      state.sceneMode = 'battlefield';
      if (canvasContainerEl) canvasContainerEl.style.display = 'none';
      if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'block';
      battlefield?.enter?.();
      emitState();
    };

    const doFinish = () => {
      state.transitionLocked = false;
      clearAllHeldInputs();
      showToast('⚔️ Đã vào Chiến Trường Hang Động! Giữ nguyên HP & Vàng — đi xuống Lối Ra để quay về.');
    };

    pixelFX.playIrisTransition({
      canvas: transitionCanvasEl,
      focusXNorm: focus.x,
      focusYNorm: focus.y,
      onMidpoint: doSwap,
      onComplete: doFinish
    });
  }

  function returnToOverworldFromCave() {
    if (state.sceneMode !== 'battlefield' || isControlLocked()) return;
    state.transitionLocked = true;
    clearAllHeldInputs();

    const focus = battlefield?.getHeroScreenNorm?.() || { x: 0.5, y: 0.72 };
    const doSwap = () => {
      battlefield?.exit?.();
      state.sceneMode = 'overworld';
      state.isPoisoned = false;
      state.bossHud = null;
      if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'none';
      if (canvasContainerEl) canvasContainerEl.style.display = 'block';

      player.moveTarget = null;
      player.vy = 0;
      player.onGround = true;
      player.x = CAVE_EXIT_RETURN.x;
      player.z = CAVE_EXIT_RETURN.z;
      player.y = worldBuilder.getGroundHeight(player.x, player.z);
      player.facingX = 0;
      player.facingZ = 1;
      camCtrl.focusPos.set(player.x, player.y + 1.05, player.z);

      state.caveTriggerArmed = false;
      state.caveTriggerCooldown = 0.7;
      emitState();
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
    };

    const doFinish = () => {
      state.transitionLocked = false;
      clearAllHeldInputs();
      showToast('🏝️ Đã quay về trước cửa Hang Động trên Đảo Nông Trại!');
    };

    pixelFX.playIrisTransition({
      canvas: transitionCanvasEl,
      focusXNorm: focus.x,
      focusYNorm: focus.y,
      onMidpoint: doSwap,
      onComplete: doFinish
    });
  }

  function toggleSheathePitchfork() {
    state.controllingRanger = false;
    state.sheathedTool = !state.sheathedTool;
    player.facingX = Math.sin(camCtrl.yaw);
    player.facingZ = Math.cos(camCtrl.yaw);
    audioFX.step();
    showToast(
      state.sheathedTool
        ? '🙌 Đã cất Đinh Ba (Đang dùng sprite Model/south 2.png)'
        : '🔱 Đã cầm Đinh Ba (Đang dùng sprite Model/south.png)'
    );
    emitState();
  }

  // Event handlers stored for clean removal on dispose()
  function onKeyDown(e) {
    const activeTag = document.activeElement?.tagName;
    if (activeTag === 'INPUT' || activeTag === 'TEXTAREA' || activeTag === 'SELECT') {
      if (e.code === 'Escape' && modalOpen) {
        e.preventDefault();
        closeModals();
      }
      return;
    }

    if (isControlLocked()) {
      e.preventDefault();
      clearAllHeldInputs();
      return;
    }

    const code = e.code;
    keysDown[code] = true;

    if (modalOpen) {
      if (code === 'Escape') {
        e.preventDefault();
        closeModals();
      }
      return;
    }

    if (state.sceneMode === 'arcade') {
      return;
    }

    if (state.sceneMode === 'battlefield') {
      if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight' || code === 'Space') {
        e.preventDefault();
      }
      if (!e.repeat) {
        battlefield?.handleKeyDown?.(code);
      }
      return;
    }

    if (code === 'ArrowUp' || code === 'ArrowDown' || code === 'ArrowLeft' || code === 'ArrowRight') {
      e.preventDefault();
    }

    if (code === 'Space') {
      e.preventDefault();
      if (player.onGround) {
        player.vy = 6.2;
        player.onGround = false;
        audioFX.jump();
        spawnDustPuff(player.x, player.y, player.z, 0xd8c39e, 4);
      }
    } else if (code === 'KeyE' || (code === 'Enter' && e.target?.tagName !== 'BUTTON')) {
      triggerInteraction();
    } else if (code === 'KeyG') {
      openMiniGame('wordle');
    } else if (code === 'KeyF') {
      toggleSheathePitchfork();
    } else if (code === 'KeyB') {
      if (state.enchantTomes > 0) {
        openEnchantDraftModal('📖 Sách Phù Phép Từ Vựng', true);
      } else {
        showToast('🔮 Chưa có Sách Phù Phép! Mở Rương Hang Động hoặc học thêm từ vựng để nhận.');
      }
    } else if (code >= 'Digit1' && code <= 'Digit9') {
      const idx = parseInt(code.slice(5), 10) - 1;
      if (idx < HOTBAR_ITEMS.length) {
        state.selectedHotbar = idx;
        emitState();
      }
    } else if (code === 'Digit0') {
      if (HOTBAR_ITEMS.length >= 10) {
        state.selectedHotbar = 9;
        emitState();
      }
    }
  }

  function onKeyUp(e) {
    keysDown[e.code] = false;
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  function onCanvasPointerDown(e) {
    if (isControlLocked() || state.sceneMode !== 'overworld' || modalOpen || !renderer) return;
    stageEl?.focus?.({ preventScroll: true });
    if (e.button === 2 || e.button === 1) {
      camCtrl.dragging = true;
      camCtrl.lastMouseX = e.clientX;
      camCtrl.lastMouseY = e.clientY;
      return;
    }

    const dom = renderer.domElement;
    const rect = dom.getBoundingClientRect();
    mouseNDC.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    mouseNDC.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
    raycaster.setFromCamera(mouseNDC, camera);

    const plotMeshes = worldBuilder.plotObjects.map((p) => p.soilMesh);
    const hitPlot = raycaster.intersectObjects(plotMeshes, false);
    if (hitPlot.length > 0) {
      const pIdx = hitPlot[0].object.userData.plotIndex;
      const pl = worldBuilder.plotObjects[pIdx];
      const dist = Math.hypot(player.x - pl.x, player.z - pl.z);
      if (dist <= 2.3) {
        interactWithPlot(pl);
      } else {
        player.moveTarget = { x: pl.x, z: pl.z + 1.2, autoPlot: pl };
      }
      return;
    }

    const hitGround = raycaster.intersectObject(worldBuilder.groundMesh, false);
    if (hitGround.length > 0) {
      const pt = hitGround[0].point;
      if (!worldBuilder.isBlocked(pt.x, pt.z, 0.4)) {
        player.moveTarget = { x: pt.x, z: pt.z };
        if (clickMarker) {
          clickMarker.position.set(pt.x, worldBuilder.getGroundHeight(pt.x, pt.z) + 0.05, pt.z);
          clickMarker.material.opacity = 0.85;
        }
      }
    }
  }

  function onWindowPointerMove(e) {
    if (!camCtrl.dragging) return;
    const dx = e.clientX - camCtrl.lastMouseX;
    const dy = e.clientY - camCtrl.lastMouseY;
    camCtrl.lastMouseX = e.clientX;
    camCtrl.lastMouseY = e.clientY;
    camCtrl.targetYaw -= dx * 0.0075;
    camCtrl.targetPitch = Math.max(0.28, Math.min(1.15, camCtrl.targetPitch + dy * 0.005));
  }

  function onWindowPointerUp() {
    camCtrl.dragging = false;
  }

  function onCanvasWheel(e) {
    e.preventDefault();
    camCtrl.targetDistance = Math.max(6.5, Math.min(24.0, camCtrl.targetDistance + e.deltaY * 0.01));
  }

  function resize() {
    if (isDisposed) return;
    const { w, h } = getStageDims();
    if (camera && renderer) {
      camera.aspect = w / h;
      camera.updateProjectionMatrix();
      renderer.setSize(w, h);
    }
    battlefield?.resize?.();
  }

  function bindInputs() {
    window.addEventListener('keydown', onKeyDown);
    window.addEventListener('keyup', onKeyUp);
    window.addEventListener('pointermove', onWindowPointerMove);
    window.addEventListener('pointerup', onWindowPointerUp);

    const dom = renderer.domElement;
    dom.addEventListener('contextmenu', onContextMenu);
    dom.addEventListener('pointerdown', onCanvasPointerDown);
    dom.addEventListener('wheel', onCanvasWheel, { passive: false });
  }

  function unbindInputs() {
    window.removeEventListener('keydown', onKeyDown);
    window.removeEventListener('keyup', onKeyUp);
    window.removeEventListener('pointermove', onWindowPointerMove);
    window.removeEventListener('pointerup', onWindowPointerUp);
    if (renderer?.domElement) {
      renderer.domElement.removeEventListener('contextmenu', onContextMenu);
      renderer.domElement.removeEventListener('pointerdown', onCanvasPointerDown);
      renderer.domElement.removeEventListener('wheel', onCanvasWheel);
    }
  }

  function updateSimulation(dt, elapsedSec) {
    if (isControlLocked()) {
      clearAllHeldInputs();
      return;
    }

    if (!modalOpen) {
      if (keysDown.KeyQ) camCtrl.targetYaw += 1.9 * dt;
      if (keysDown.KeyR) camCtrl.targetYaw -= 1.9 * dt;
    }

    if (state.turntableMode) {
      const ang = elapsedSec * 1.8;
      player.facingX = Math.sin(ang);
      player.facingZ = Math.cos(ang);
    }

    camCtrl.yaw += (camCtrl.targetYaw - camCtrl.yaw) * Math.min(1, dt * 10);
    camCtrl.pitch += (camCtrl.targetPitch - camCtrl.pitch) * Math.min(1, dt * 10);
    camCtrl.distance += (camCtrl.targetDistance - camCtrl.distance) * Math.min(1, dt * 10);

    let moveInX = 0;
    let moveInZ = 0;
    if (!modalOpen) {
      if (keysDown.KeyW || keysDown.ArrowUp) moveInZ -= 1;
      if (keysDown.KeyS || keysDown.ArrowDown) moveInZ += 1;
      if (keysDown.KeyA || keysDown.ArrowLeft) moveInX -= 1;
      if (keysDown.KeyD || keysDown.ArrowRight) moveInX += 1;
    }

    let worldDX = 0;
    let worldDZ = 0;
    const isSprinting = keysDown.ShiftLeft || keysDown.ShiftRight;

    if (moveInX !== 0 || moveInZ !== 0) {
      player.moveTarget = null;
      const len = Math.hypot(moveInX, moveInZ);
      moveInX /= len;
      moveInZ /= len;

      const cosY = Math.cos(camCtrl.yaw);
      const sinY = Math.sin(camCtrl.yaw);
      worldDX = moveInX * cosY + moveInZ * sinY;
      worldDZ = -moveInX * sinY + moveInZ * cosY;
      if (state.turntableMode) {
        state.turntableMode = false;
        emitState();
      }
    } else if (player.moveTarget) {
      const tx = player.moveTarget.x - player.x;
      const tz = player.moveTarget.z - player.z;
      const dist = Math.hypot(tx, tz);
      if (dist < 0.25) {
        const autoPl = player.moveTarget.autoPlot;
        player.moveTarget = null;
        if (autoPl) interactWithPlot(autoPl);
      } else {
        worldDX = tx / dist;
        worldDZ = tz / dist;
      }
    }

    const moving = Math.hypot(worldDX, worldDZ) > 0.01;
    const spd = player.moveSpeed * (isSprinting ? 1.48 : 1.0);

    if (moving) {
      player.facingX = worldDX;
      player.facingZ = worldDZ;

      const nextX = player.x + worldDX * spd * dt;
      const nextZ = player.z + worldDZ * spd * dt;
      if (!worldBuilder.isBlocked(nextX, player.z, 0.44)) {
        player.x = nextX;
      }
      if (!worldBuilder.isBlocked(player.x, nextZ, 0.44)) {
        player.z = nextZ;
      }

      player.walkPhase += dt * (isSprinting ? 16 : 11.5);
      stepSoundAccum += dt * (isSprinting ? 1.5 : 1.0);
      if (stepSoundAccum > 0.32 && player.onGround) {
        stepSoundAccum = 0;
        audioFX.step();
        if (isSprinting) spawnDustPuff(player.x, player.y, player.z, 0xcbb58b, 1);
      }
    } else {
      player.walkPhase = 0;
    }

    if (state.sceneMode === 'overworld' && !isControlLocked()) {
      const dCave = Math.hypot(player.x - CAVE_TRIGGER.x, player.z - CAVE_TRIGGER.z);
      if (!state.caveTriggerArmed) {
        if (state.caveTriggerCooldown > 0) {
          state.caveTriggerCooldown = Math.max(0, state.caveTriggerCooldown - dt);
        }
        if (state.caveTriggerCooldown <= 0 && dCave > CAVE_TRIGGER.rearmRadius) {
          state.caveTriggerArmed = true;
        }
      } else if (dCave < CAVE_TRIGGER.enterRadius && !modalOpen) {
        enterCaveBattlefield();
        return;
      }
    }

    const groundY = worldBuilder.getGroundHeight(player.x, player.z);
    if (!player.onGround || player.y > groundY + 0.01) {
      player.vy -= 17.5 * dt;
      player.y += player.vy * dt;
      if (player.y <= groundY) {
        player.y = groundY;
        player.vy = 0;
        player.onGround = true;
      }
    } else {
      player.y = groundY;
    }

    const dirKey = computeCameraRelativeDirection(player.facingX, player.facingZ, camCtrl.yaw);
    applyHeroTexture(dirKey);

    player.root.position.set(player.x, player.y, player.z);
    player.root.rotation.y = camCtrl.yaw;

    const hopY = moving && player.onGround ? Math.abs(Math.sin(player.walkPhase)) * 0.14 : 0;
    const waddleTilt = moving ? Math.sin(player.walkPhase) * 0.085 : Math.sin(elapsedSec * 2.2) * 0.012;
    let swingRot = 0;
    if (player.swingTimer > 0) {
      player.swingTimer = Math.max(0, player.swingTimer - dt);
      swingRot = Math.sin((player.swingTimer / 0.35) * Math.PI) * 0.38;
    }

    player.spritePivot.position.y = hopY;
    player.spritePivot.rotation.z = waddleTilt - swingRot;
    const breathScale = moving ? 1.0 : 1.0 + Math.sin(elapsedSec * 3.0) * 0.018;
    player.spritePivot.scale.set(1, breathScale, 1);

    const shadowShrink = Math.max(0.45, 1.0 - (player.y - groundY + hopY) * 0.35);
    player.shadowMesh.scale.setScalar(shadowShrink);

    ranger.root.visible = !state.controllingRanger;
    if (!state.controllingRanger) {
      const targetRX = state.rangerFollowing ? player.x - player.facingX * 1.85 + 0.7 : ranger.homeX;
      const targetRZ = state.rangerFollowing ? player.z - player.facingZ * 1.85 - 0.5 : ranger.homeZ;
      const rdx = targetRX - ranger.x;
      const rdz = targetRZ - ranger.z;
      const rDist = Math.hypot(rdx, rdz);
      if (rDist > 0.35) {
        const step = Math.min(rDist, 5.4 * dt);
        const nx = ranger.x + (rdx / rDist) * step;
        const nz = ranger.z + (rdz / rDist) * step;
        if (!worldBuilder.isBlocked(nx, nz, 0.35)) {
          ranger.x = nx;
          ranger.z = nz;
        }
        ranger.walkPhase += dt * 12;
      } else {
        ranger.walkPhase = 0;
      }
      ranger.y = worldBuilder.getGroundHeight(ranger.x, ranger.z);
      ranger.root.position.set(ranger.x, ranger.y, ranger.z);
      ranger.root.rotation.y = camCtrl.yaw;
      ranger.pivot.position.y = ranger.walkPhase > 0 ? Math.abs(Math.sin(ranger.walkPhase)) * 0.11 : 0;
      const rScreenX = rdx * Math.cos(camCtrl.yaw) - rdz * Math.sin(camCtrl.yaw);
      if (Math.abs(rScreenX) > 0.08) {
        ranger.mesh.scale.x = rScreenX < 0 ? -1 : 1;
      }
    }

    const sTargetX = player.x - player.facingX * 1.3 - 0.65;
    const sTargetZ = player.z - player.facingZ * 1.3 + 0.55;
    const sdx = sTargetX - shiba.x;
    const sdz = sTargetZ - shiba.z;
    const sDist = Math.hypot(sdx, sdz);
    if (sDist > 0.25) {
      shiba.x += (sdx / sDist) * Math.min(sDist, 5.8 * dt);
      shiba.z += (sdz / sDist) * Math.min(sDist, 5.8 * dt);
      shiba.walkPhase += dt * 15;
    } else {
      shiba.walkPhase = 0;
    }
    shiba.y = worldBuilder.getGroundHeight(shiba.x, shiba.z);
    shiba.root.position.set(shiba.x, shiba.y, shiba.z);
    shiba.root.rotation.y = camCtrl.yaw;
    shiba.pivot.position.y = shiba.walkPhase > 0 ? Math.abs(Math.sin(shiba.walkPhase)) * 0.1 : 0;

    for (let i = 0; i < worldBuilder.plotObjects.length; i++) {
      const pl = worldBuilder.plotObjects[i];
      if (pl.crop && !pl.pest && pl.elapsed < pl.growSec) {
        pl.elapsed = Math.min(pl.growSec, pl.elapsed + dt);
        const ratio = pl.elapsed / pl.growSec;
        const desiredStage = ratio >= 1 ? 3 : ratio >= 0.45 ? 2 : 1;
        if (desiredStage !== pl.visualStage) {
          worldBuilder.rebuildPlotCropMesh(pl);
        }
      }
    }

    monsters.forEach((m) => {
      if (m.hp <= 0) {
        m.respawnTimer -= dt;
        if (m.respawnTimer <= 0) {
          m.hp = m.maxHp;
          m.root.visible = true;
        }
        return;
      }
      if (m.id !== 'boss') {
        m.x = m.homeX + Math.sin(elapsedSec * 0.9 + m.phase) * 1.15;
        m.z = m.homeZ + Math.cos(elapsedSec * 0.7 + m.phase) * 0.85;
      }
      m.y = worldBuilder.getGroundHeight(m.x, m.z);
      m.root.position.set(m.x, m.y, m.z);
      m.root.rotation.y = camCtrl.yaw;
      m.pivot.position.y = Math.abs(Math.sin(elapsedSec * 3.2 + m.phase)) * 0.12;
    });

    for (let i = particles.length - 1; i >= 0; i--) {
      const p = particles[i];
      p.life -= dt;
      if (p.life <= 0) {
        scene.remove(p.mesh);
        particles.splice(i, 1);
        continue;
      }
      p.vy += p.gravity * dt;
      p.mesh.position.x += p.vx * dt;
      p.mesh.position.y = Math.max(0.08, p.mesh.position.y + p.vy * dt);
      p.mesh.position.z += p.vz * dt;
      if (p.spin) {
        p.mesh.rotation.x += 6 * dt;
        p.mesh.rotation.y += 8 * dt;
      }
      if (p.mesh.material.transparent) {
        p.mesh.material.opacity = (p.life / p.maxLife) * 0.85;
      }
    }

    if (clickMarker && clickMarker.material.opacity > 0) {
      clickMarker.material.opacity = Math.max(0, clickMarker.material.opacity - dt * 1.4);
      clickMarker.scale.setScalar(1 + (1 - clickMarker.material.opacity) * 0.5);
    }

    if (fireflies && fireflies.material.opacity > 0.05) {
      fireflies.rotation.y = elapsedSec * 0.04;
    }

    camCtrl.focusPos.lerp(new THREE.Vector3(player.x, player.y + 1.05, player.z), Math.min(1, dt * 8.5));
    const horizDist = Math.cos(camCtrl.pitch) * camCtrl.distance;
    const vertDist = Math.sin(camCtrl.pitch) * camCtrl.distance;
    camera.position.set(
      camCtrl.focusPos.x + Math.sin(camCtrl.yaw) * horizDist,
      camCtrl.focusPos.y + vertDist,
      camCtrl.focusPos.z + Math.cos(camCtrl.yaw) * horizDist
    );
    camera.lookAt(camCtrl.focusPos);

    worldBuilder.updateEnvironment(elapsedSec, dt, state.lightingMode);
    updateFloatingLabels();
    drawMinimap();
  }

  return {
    async boot() {
      const { w, h } = getStageDims();
      scene = new THREE.Scene();
      camera = new THREE.PerspectiveCamera(42, w / h, 0.1, 180);

      renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
      renderer.setPixelRatio(Math.min(window.devicePixelRatio || 1, 2));
      renderer.setSize(w, h);
      renderer.shadowMap.enabled = true;
      renderer.shadowMap.type = THREE.PCFSoftShadowMap;
      if ('outputColorSpace' in renderer && THREE.SRGBColorSpace) {
        renderer.outputColorSpace = THREE.SRGBColorSpace;
      }

      raycaster = new THREE.Raycaster();
      mouseNDC = new THREE.Vector2();

      hemiLight = new THREE.HemisphereLight(0xdff9fb, 0x4b6b3c, 0.72);
      scene.add(hemiLight);

      ambientLight = new THREE.AmbientLight(0xffffff, 0.22);
      scene.add(ambientLight);

      sunLight = new THREE.DirectionalLight(0xfff5d6, 1.22);
      sunLight.position.set(16, 26, 14);
      sunLight.castShadow = true;
      sunLight.shadow.mapSize.width = 2048;
      sunLight.shadow.mapSize.height = 2048;
      sunLight.shadow.camera.near = 2;
      sunLight.shadow.camera.far = 70;
      const d = 24;
      sunLight.shadow.camera.left = -d;
      sunLight.shadow.camera.right = d;
      sunLight.shadow.camera.top = d;
      sunLight.shadow.camera.bottom = -d;
      scene.add(sunLight);

      await worldTextures.initAll();
      if (isDisposed) {
        renderer.dispose();
        worldTextures.dispose();
        return;
      }

      const urls = {};
      Object.entries(worldTextures.modelSprites).forEach(([k, v]) => {
        urls[k] = v.dataUrl;
      });
      spriteDataUrls = urls;

      if (canvasContainerEl) {
        canvasContainerEl.innerHTML = '';
        canvasContainerEl.appendChild(renderer.domElement);
      }

      worldBuilder.build(scene, worldTextures);

      const heroSpr = create25DBillboard(worldTextures.modelSprites.south.texture, 1.75, 2.1);
      player.root = heroSpr.root;
      player.spritePivot = heroSpr.pivot;
      player.mesh = heroSpr.mesh;
      player.mat = heroSpr.mat;
      player.shadowMesh = heroSpr.shadowMesh;
      scene.add(player.root);

      const rangerSpr = create25DBillboard(worldTextures.modelSprites.image.texture, 1.55, 1.55);
      ranger.root = rangerSpr.root;
      ranger.pivot = rangerSpr.pivot;
      ranger.mesh = rangerSpr.mesh;
      ranger.mat = rangerSpr.mat;
      scene.add(ranger.root);

      const shibaSpr = create25DBillboard(worldTextures.entityTex.shibaPet, 0.95, 0.78);
      shiba.root = shibaSpr.root;
      shiba.pivot = shibaSpr.pivot;
      shiba.mesh = shibaSpr.mesh;
      scene.add(shiba.root);

      clickMarker = new THREE.Mesh(
        new THREE.RingGeometry(0.28, 0.44, 20),
        new THREE.MeshBasicMaterial({ color: 0x55efc4, side: THREE.DoubleSide, transparent: true, opacity: 0 })
      );
      clickMarker.rotation.x = -Math.PI / 2;
      scene.add(clickMarker);

      initMonsters();
      initFireflies();
      initFloatingLabels();
      applyLightingMode('day');
      setCameraPreset('hd2d');
      bindInputs();

      battlefield = createBattlefieldScene({
        canvas: battlefieldCanvasEl,
        stageEl,
        pixelFX,
        worldTextures,
        host: {
          getState: () => state,
          getKeysDown: () => keysDown,
          isLocked: () => isControlLocked() || modalOpen,
          onRequestExit: () => returnToOverworldFromCave(),
          onHeroDefeated: () => {
            state.hp = Math.max(1, Math.ceil(state.maxHp / 2));
            showToast('💀 Bạn đã kiệt sức! Hồi 50% HP và rút lui về trước cửa hang...');
            returnToOverworldFromCave();
          },
          grantBattleReward: ({ exp = 0 } = {}) => {
            if (exp > 0) gainExp(exp);
          },
          onOpenEnchantDraft: (sourceLabel) => {
            openEnchantDraftModal(sourceLabel || '🎁 Rương Thưởng Hang Động', false);
          },
          openBattleCharge: () => {
            openMiniGame('speed', null, { kind: 'battlefield-charge' });
          },
          onBattleHudChange: ({ waveText, battleCleared, isPoisoned, battleCombat, bossHud }) => {
            state.waveText = waveText;
            state.battleCleared = Boolean(battleCleared);
            state.isPoisoned = Boolean(isPoisoned);
            state.bossHud = bossHud || null;
            if (battleCombat) state.battleCombat = battleCombat;
            emitState();
          },
          togglePlayRanger: () => {
            state.controllingRanger = !state.controllingRanger;
            audioFX.jump();
            showToast(
              state.controllingRanger
                ? '🏹 Đã chuyển sang Xạ Thủ (Bắn cung + Trickbow sau khi lăn)!'
                : '🔱 Đã chuyển sang Nông Dân (Combo 3 nhịp + Xoáy)!'
            );
            emitState();
          },
          playSound: (fnName) => {
            if (typeof audioFX[fnName] === 'function') audioFX[fnName]();
          },
          showToast,
          refreshHUD: emitState
        }
      });

      callbacks?.onLoadingChange?.(false, '');
      if (renderer && scene && camera) {
        renderer.render(scene, camera);
      }
      if (state.sceneMode === 'arcade') {
        if (canvasContainerEl) canvasContainerEl.style.display = 'none';
        if (battlefieldCanvasEl) battlefieldCanvasEl.style.display = 'none';
      }
      emitState();
      callbacks?.onReady?.();

      let lastTime = performance.now();
      function animate(now) {
        if (isDisposed) return;
        animFrameId = requestAnimationFrame(animate);
        const dt = Math.min(0.05, (now - lastTime) / 1000);
        lastTime = now;
        if (state.sceneMode === 'battlefield') {
          battlefield?.tick?.(dt, now / 1000);
        } else if (state.sceneMode === 'overworld') {
          updateSimulation(dt, now / 1000);
          renderer.render(scene, camera);
        }
      }
      animFrameId = requestAnimationFrame(animate);
    },

    resize,
    setModalOpen(open) {
      modalOpen = Boolean(open);
    },
    setLighting(mode) {
      if (state.sceneMode === 'arcade') switchSceneMode('overworld');
      applyLightingMode(mode);
    },
    setCameraPreset(preset) {
      if (state.sceneMode === 'arcade') switchSceneMode('overworld');
      setCameraPreset(preset);
    },
    rotateCam(delta) {
      camCtrl.targetYaw += delta;
    },
    toggleSheathe() {
      if (state.sceneMode === 'arcade') switchSceneMode('overworld');
      toggleSheathePitchfork();
    },
    toggleTurntable() {
      state.turntableMode = !state.turntableMode;
      showToast(state.turntableMode ? '🔄 Đã bật chế độ xoay trình diễn 8 hướng!' : '⏹️ Đã tắt xoay tự động.');
      emitState();
    },
    togglePlayRanger() {
      state.controllingRanger = !state.controllingRanger;
      audioFX.jump();
      showToast(
        state.controllingRanger
          ? '🏹 Đã chuyển sang điều khiển Xạ Thủ (Model/image.png)!'
          : '👨‍🌾 Đã quay lại điều khiển Nông Dân 8 hướng!'
      );
      emitState();
    },
    toggleRangerFollow() {
      state.rangerFollowing = !state.rangerFollowing;
      showToast(
        state.rangerFollowing
          ? '🤝 Xạ Thủ đã gia nhập đội hình đi theo hộ tống!'
          : '🛡️ Xạ Thủ quay về gác cổng Hang Động.'
      );
      emitState();
    },
    toggleSound() {
      audioFX.setEnabled(!audioFX.enabled);
      emitState();
    },
    selectHotbar(idx) {
      state.selectedHotbar = idx;
      emitState();
    },
    selectCompassDirection(dirKey) {
      const cell = COMPASS_CELLS.find((c) => c.key === dirKey && !c.center);
      if (!cell) return;
      state.controllingRanger = false;
      state.sheathedTool = false;
      state.turntableMode = false;
      const cosY = Math.cos(camCtrl.yaw);
      const sinY = Math.sin(camCtrl.yaw);
      player.facingX = cell.fx * cosY + cell.fz * sinY;
      player.facingZ = -cell.fx * sinY + cell.fz * cosY;
      emitState();
    },
    faceDirection(dirKey) {
      if (state.sceneMode === 'arcade') switchSceneMode('overworld');
      const vecMap = {
        north: { fx: 0, fz: -1 },
        'north-east': { fx: 0.707, fz: -0.707 },
        east: { fx: 1, fz: 0 },
        'south-east': { fx: 0.707, fz: 0.707 },
        south: { fx: 0, fz: 1 },
        'south 2': { fx: 0, fz: 1 },
        'south-west': { fx: -0.707, fz: 0.707 },
        west: { fx: -1, fz: 0 },
        'north-west': { fx: -0.707, fz: -0.707 }
      };
      if (dirKey === 'image') {
        state.controllingRanger = true;
        emitState();
        showToast('🏹 Đang hiển thị Sprite Model/image.png (Xạ Thủ)!');
        return;
      }
      const v = vecMap[dirKey];
      if (!v) return;
      state.controllingRanger = false;
      state.turntableMode = false;
      state.sheathedTool = dirKey === 'south 2';
      const cosY = Math.cos(camCtrl.yaw);
      const sinY = Math.sin(camCtrl.yaw);
      player.facingX = v.fx * cosY + v.fz * sinY;
      player.facingZ = -v.fx * sinY + v.fz * cosY;
      emitState();
      showToast(`🧭 Đang xoay sang hướng: Model/${dirKey}.png`);
    },
    teleport(zone) {
      if (isControlLocked()) return;
      if (state.sceneMode === 'battlefield') {
        showToast('⚔️ Hãy đi qua Lối Ra Hang Động để quay về Đảo Nông Trại trước khi dịch chuyển!');
        return;
      }
      if (state.sceneMode === 'arcade') {
        switchSceneMode('overworld');
      }
      player.moveTarget = null;
      player.vy = 0;
      if (zone === 'farm') {
        player.x = 1.2;
        player.z = 4.5;
      } else if (zone === 'market') {
        player.x = -9.5;
        player.z = 3.2;
      } else if (zone === 'bridge') {
        player.x = -10.0;
        player.z = 12.0;
      } else if (zone === 'gamelab') {
        player.x = -1.5;
        player.z = 2.0;
      } else if (zone === 'cave') {
        player.x = 9.5;
        player.z = -7.2;
      }
      player.y = worldBuilder.getGroundHeight(player.x, player.z);
      spawnDustPuff(player.x, player.y, player.z, 0xf1c40f, 6);
      audioFX.jump();
      showToast(
        zone === 'farm'
          ? '🌾 Đã dịch chuyển tới Ruộng 12 Ô!'
          : zone === 'market'
            ? '🏪 Đã dịch chuyển tới Chợ Quê Nông Sản!'
            : zone === 'bridge'
              ? '🌉 Đã dịch chuyển tới Cầu Gỗ Hồ Sen!'
              : zone === 'gamelab'
                ? '🎮 Đã dịch chuyển tới Đài Giải Đố 6 Mini-Games!'
                : '👑 Đã dịch chuyển tới Hang Động Từ Vựng!'
      );
    },
    enterBattlefield() {
      if (state.sceneMode === 'arcade') {
        switchSceneMode('battlefield');
      } else {
        enterCaveBattlefield();
      }
    },
    switchSceneMode,
    setArcadeTab(tabKey) {
      state.arcadeTab = tabKey || 'wordle';
      emitState();
    },
    returnFromArcade() {
      const dest = state.arcadeReturnScene === 'battlefield' && battlefield?.isActive?.() ? 'battlefield' : 'overworld';
      state.arcadeContext = null;
      switchSceneMode(dest);
    },
    usePesticideFromArcade() {
      if (!activePestPlot || !activePestPlot.pest || state.pesticide <= 0) {
        audioFX.error();
        showToast('❌ Không có Thuốc Trừ Sâu khả dụng!');
        return;
      }
      state.pesticide -= 1;
      activePestPlot.pest = false;
      worldBuilder.rebuildPlotCropMesh(activePestPlot);
      state.arcadeContext = null;
      audioFX.harvest();
      spawnHarvestBurst(activePestPlot.x, 0.4, activePestPlot.z, 0x2ecc71);
      showToast('🧪 Đã xịt Thuốc Trừ Sâu cứu cây!');
      switchSceneMode('overworld');
    },
    useBattleArtifact(idx) {
      battlefield?.useArtifact?.(idx);
    },
    triggerBattleDodge() {
      battlefield?.triggerDodge?.();
    },
    openMarket: openMarketModal,
    openMiniGame(tabKey = 'wordle', monsterId = null, extraCtx = null) {
      const mon = monsterId ? monsters.find((m) => m.id === monsterId) : null;
      openMiniGame(tabKey, mon, extraCtx);
    },
    closeModals,

    // Market Modal Actions
    buySeed(key) {
      const def = CROP_DEFS[key];
      if (!def) return;
      if (def.rare || def.buyCost <= 0) {
        audioFX.error();
        showToast('🌱 Hạt giống hiếm không bán ở chợ — chỉ rớt trong Hang Động!');
        return;
      }
      if (state.gold < def.buyCost) {
        audioFX.error();
        showToast('❌ Không đủ Vàng để mua hạt giống!');
        return;
      }
      state.gold -= def.buyCost;
      state.seeds[key] = (state.seeds[key] || 0) + 1;
      audioFX.plant();
      emitState();
    },
    sellCrop(key) {
      const def = CROP_DEFS[key];
      if (!def) return;
      if ((state.cropsBag[key] || 0) <= 0) {
        audioFX.error();
        showToast('❌ Kho chưa có nông sản này để bán!');
        return;
      }
      state.cropsBag[key] -= 1;
      state.gold += def.sellGold;
      audioFX.harvest();
      emitState();
    },
    buyTool(toolId) {
      const costs = { fert: 30, pest: 20, scarecrow: 80 };
      const cost = costs[toolId];
      if (!cost) return;
      if (state.gold < cost) {
        audioFX.error();
        showToast(`❌ Không đủ ${cost} Vàng!`);
        return;
      }
      state.gold -= cost;
      if (toolId === 'fert') state.fertilizer += 1;
      else if (toolId === 'pest') state.pesticide += 1;
      else if (toolId === 'scarecrow') state.scarecrowCharges += 2;
      audioFX.plant();
      emitState();
    },

    // Enchantment & Farm Kitchen Loop Actions
    pickEnchantment(enchantId, consumeTome = false) {
      const def = ENCHANTMENT_DEFS[enchantId];
      if (!def) return;
      const curLv = state.enchantments[enchantId] || 0;
      if (curLv >= (def.maxLevel || 3)) return;
      if (consumeTome && state.enchantTomes > 0) {
        state.enchantTomes -= 1;
      }
      state.enchantments[enchantId] = curLv + 1;
      recomputeMaxHp();
      closeModals();
      audioFX.harvest();
      spawnHarvestBurst(player.x, player.y + 0.6, player.z, 0xa29bfe);
      showToast(`🔮 Đã khắc ${def.icon} ${def.name} Lv.${curLv + 1}!`);
      emitState();
    },
    openEnchantModalFromHud() {
      if (state.enchantTomes > 0) {
        openEnchantDraftModal('📖 Sách Phù Phép Từ Vựng', true);
      } else {
        showToast('🔮 Mở Rương Hang Động hoặc thắng Mini-Game/Boss 10s để nhận Sách Phù Phép!');
      }
    },
    cookFarmBuff(recipeId) {
      const recipe = FARM_BUFF_RECIPES.find((r) => r.id === recipeId);
      if (!recipe) return;
      if (state.farmBuffs[recipe.buffKey]) {
        showToast(`✅ Buff ${recipe.name} đã kích hoạt sẵn!`);
        return;
      }
      const missing = Object.entries(recipe.cost).find(([k, qty]) => (state.cropsBag[k] || 0) < qty);
      if (missing) {
        audioFX.error();
        const def = CROP_DEFS[missing[0]];
        showToast(`❌ Thiếu ${missing[1]} ${def?.icon || ''} ${def?.name || missing[0]} trong kho nông sản!`);
        return;
      }
      Object.entries(recipe.cost).forEach(([k, qty]) => {
        state.cropsBag[k] -= qty;
      });
      state.farmBuffs[recipe.buffKey] = true;
      if (recipe.buffKey === 'swiftSoup') {
        recomputeMaxHp();
        state.hp = state.maxHp;
      } else if (recipe.buffKey === 'pumpkinGuard') {
        recomputeMaxHp();
      } else if (recipe.buffKey === 'frostFocus') {
        state.souls = state.maxSouls;
      }
      audioFX.harvest();
      spawnHarvestBurst(player.x, player.y + 0.6, player.z, 0x55efc4);
      showToast(`🍲 Đã chế biến ${recipe.icon} ${recipe.name}! Buff sẵn sàng cho Hang Động!`);
      emitState();
    },

    // Pest Quiz Actions
    solvePestQuiz(isReviewMistake) {
      if (isReviewMistake && state.missedWords.length > 0) {
        state.missedWords.shift();
      }
      if (activePestPlot) {
        activePestPlot.pest = false;
        worldBuilder.rebuildPlotCropMesh(activePestPlot);
        spawnHarvestBurst(activePestPlot.x, 0.4, activePestPlot.z, 0x2ecc71);
        spawnFloatingWorldText(activePestPlot.x, 1.3, activePestPlot.z, '🐛 Đã Diệt Sâu! +25 EXP', '#55efc4');
      }
      closeModals();
      audioFX.harvest();
      state.souls = Math.min(state.maxSouls, (state.souls || 0) + 20);
      gainExp(25);
      emitState();
    },
    usePesticide() {
      if (!activePestPlot || state.pesticide <= 0) {
        audioFX.error();
        showToast('❌ Đã hết Thuốc Trừ Sâu! Hãy mua ở Chợ Quê (Tab Vật Phẩm).');
        return;
      }
      state.pesticide -= 1;
      activePestPlot.pest = false;
      worldBuilder.rebuildPlotCropMesh(activePestPlot);
      closeModals();
      audioFX.harvest();
      spawnHarvestBurst(activePestPlot.x, 0.4, activePestPlot.z, 0x2ecc71);
      spawnFloatingWorldText(activePestPlot.x, 1.3, activePestPlot.z, '🧪 Đã Diệt Sâu Lập Tức!', '#55efc4');
      emitState();
    },

    // Word Combat Actions
    completeWordCombat(word) {
      closeModals();
      const m = activeCombatTarget;
      audioFX.hit();
      audioFX.speakWord(word);
      const prevW = state.wordsLearned;
      state.wordsLearned += 1;
      state.souls = Math.min(state.maxSouls, (state.souls || 0) + 20);
      maybeGrantWordTome(prevW, state.wordsLearned);
      player.swingTimer = 0.42;

      if (m) {
        const dmg = state.rangerFollowing || state.controllingRanger ? 2 : 1;
        m.hp = Math.max(0, m.hp - dmg);
        spawnHarvestBurst(m.x, m.y + 0.8, m.z, 0xff4757);
        spawnFloatingWorldText(m.x, m.y + 2.1, m.z, `💥 ${word}! -${dmg} HP`, '#ff6b6b');

        if (m.hp <= 0) {
          m.root.visible = false;
          m.respawnTimer = 14;
          state.gold += m.goldReward;
          spawnHarvestBurst(m.x, m.y + 0.5, m.z, 0xf1c40f);
          showToast(`🏆 Hạ gục ${m.name}! Nhận +${m.goldReward} Vàng & thuộc từ "${word}"!`);
          gainExp(45);
        } else {
          showToast(`⚔️ Chém chuẩn "${word}"! ${m.name} còn ${m.hp} HP!`);
          gainExp(20);
        }
      }
      emitState();
    },
    switchCombatToMiniGame(mode) {
      const mon = activeCombatTarget;
      openMiniGame(mode, mon);
    },

    // Mini-Game Bridge Actions
    recordMissedWord,
    grantMiniGameReward({ gold = 0, exp = 0, words = 0, wordSpoken = null, toast = null, gameKey = null }) {
      state.gold += gold;
      const prevW = state.wordsLearned;
      state.wordsLearned += words;
      if (words > 0) {
        state.souls = Math.min(state.maxSouls, (state.souls || 0) + 20);
        maybeGrantWordTome(prevW, state.wordsLearned);
      }

      let linkToast = toast;
      if (gameKey === 'wordle') {
        state.seeds.frost_berry = (state.seeds.frost_berry || 0) + 1;
        state.souls = Math.min(state.maxSouls, (state.souls || 0) + 25);
        linkToast = `${toast || '🍏 Thắng Wordle!'} • +1 🫐 Hạt Băng & +25✨`;
      } else if (gameKey === 'cloze') {
        state.fertilizer += 1;
        if (state.arcadeContext?.kind === 'pest-plot' && activePestPlot && activePestPlot.pest) {
          activePestPlot.pest = false;
          activePestPlot.elapsed = Math.min(
            activePestPlot.growSec,
            activePestPlot.elapsed + activePestPlot.growSec * 0.5
          );
          worldBuilder.rebuildPlotCropMesh(activePestPlot);
          state.arcadeContext = null;
          linkToast = '🐛 Diệt sạch sâu ô ruộng + tăng tốc chín 50% & +1 ✨ Phân Bón!';
        } else {
          linkToast = `${toast || '🥕 Chuẩn ngữ cảnh!'} • +1 ✨ Phân Bón`;
        }
      } else if (gameKey === 'speed') {
        state.souls = Math.min(state.maxSouls, (state.souls || 0) + 35);
        linkToast = `${toast || '⚡ Speed Scramble!'} • +35✨ Linh Hồn`;
      } else if (gameKey === 'memory') {
        state.pesticide += 1;
        state.cropsBag.carrot = (state.cropsBag.carrot || 0) + 1;
        linkToast = `${toast || '🎴 Thắng Lật Thẻ!'} • +1 🧪 Trừ Sâu & +1 🥕`;
      } else if (gameKey === 'search') {
        state.souls = Math.min(state.maxSouls, (state.souls || 0) + 20);
        if (state.arcadeContext?.kind === 'overworld-monster' && state.arcadeContext.monsterId) {
          const mon = monsters.find((m) => m.id === state.arcadeContext.monsterId && m.hp > 0);
          if (mon) {
            const dmg = state.rangerFollowing || state.controllingRanger ? 2 : 1;
            mon.hp = Math.max(0, mon.hp - dmg);
            if (mon.hp <= 0) {
              mon.root.visible = false;
              mon.respawnTimer = 14;
              state.gold += mon.goldReward;
              state.arcadeContext = null;
              linkToast = `🏆 Hạ gục ${mon.name} bằng Săn Chữ! +${mon.goldReward} Vàng & +20✨`;
            } else {
              linkToast = `⚔️ Chém ${mon.name} (-${dmg} HP, còn ${mon.hp})! +20✨`;
            }
          }
        }
      } else if (gameKey === 'boss-search') {
        state.seeds.dragon_fruit = (state.seeds.dragon_fruit || 0) + 1;
        linkToast = `${toast || '👑 Hạ Boss Bí Ngô!'} • +1 🐉 Hạt Rồng`;
      }

      if (state.arcadeContext?.kind === 'battlefield-charge') {
        state.hp = Math.min(state.maxHp, state.hp + 3);
        linkToast = '⚡ Tiếp tế thành công! +3 HP & Linh Hồn — bấm Quay Lại Hang Động chiến tiếp!';
      }

      if (wordSpoken) audioFX.speakWord(wordSpoken);
      else audioFX.harvest();
      spawnHarvestBurst(player.x, player.y + 0.6, player.z, 0xf1c40f);
      if (linkToast) showToast(linkToast);
      gainExp(exp);
      emitState();
    },
    damageMonsterFromMiniGame(monsterId, solvedWord) {
      const mon = monsters.find((m) => m.id === monsterId && m.hp > 0);
      if (!mon) return;
      const dmg = state.rangerFollowing || state.controllingRanger ? 2 : 1;
      mon.hp = Math.max(0, mon.hp - dmg);
      player.swingTimer = 0.42;
      spawnHarvestBurst(mon.x, mon.y + 0.8, mon.z, 0xff4757);
      spawnFloatingWorldText(mon.x, mon.y + 2.1, mon.z, `💥 ${solvedWord}! -${dmg} HP`, '#ff6b6b');
      if (mon.hp <= 0) {
        mon.root.visible = false;
        mon.respawnTimer = 14;
        state.gold += mon.goldReward;
        showToast(`🏆 Hạ gục ${mon.name}! Nhận thêm +${mon.goldReward} Vàng!`);
        emitState();
      }
    },
    onBossSearchVictory() {
      const boss = monsters.find((m) => m.id === 'boss' && m.hp > 0);
      if (boss) {
        boss.hp = 0;
        boss.root.visible = false;
        boss.respawnTimer = 18;
        spawnHarvestBurst(boss.x, boss.y + 0.8, boss.z, 0xf1c40f);
      }
      state.enchantTomes = (state.enchantTomes || 0) + 1;
      showToast('👑 Thắng Boss Bí Ngô 10s! Nhận +1 📖 Sách Phù Phép [B]!');
      emitState();
    },

    playSound(fnName) {
      if (typeof audioFX[fnName] === 'function') audioFX[fnName]();
    },
    speakWord(w) {
      audioFX.speakWord(w);
    },

    dispose() {
      if (isDisposed) return;
      isDisposed = true;
      if (animFrameId !== null) {
        cancelAnimationFrame(animFrameId);
        animFrameId = null;
      }
      unbindInputs();
      pixelFX.cancelTransition();
      battlefield?.dispose?.();
      audioFX.dispose();
      worldTextures.dispose();
      if (worldLabelsEl) worldLabelsEl.innerHTML = '';
      if (renderer) {
        try {
          renderer.dispose();
          const gl = renderer.getContext?.();
          const loseExt = gl?.getExtension?.('WEBGL_lose_context');
          loseExt?.loseContext?.();
        } catch (_) {}
        if (renderer.domElement?.parentNode) {
          renderer.domElement.parentNode.removeChild(renderer.domElement);
        }
      }
    }
  };
}
