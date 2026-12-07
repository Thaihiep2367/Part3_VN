import { BattlefieldConfig } from '../data/battlefieldConfig.js';
import { LootDrop, RewardChest, BattleProjectile } from './battlefieldMonsterBase.js';
import { createBattlefieldMonster } from './battlefieldMonsters.js';

const TILE = 32;
const COLS = 30;
const ROWS = 22;
const MAP_W = COLS * TILE;
const MAP_H = ROWS * TILE;

const EXIT_ZONE = {
  minX: 13.3 * TILE,
  maxX: 16.7 * TILE,
  minY: 19.75 * TILE
};

const SPAWN_POS = {
  x: 15 * TILE,
  y: 17.5 * TILE
};

const TREES = [
  { x: 165, y: 170, variant: 0, r: 12 },
  { x: 785, y: 175, variant: 1, r: 12 },
  { x: 145, y: 505, variant: 1, r: 12 },
  { x: 815, y: 500, variant: 0, r: 12 }
];

const ROCKS = [
  { x: 280, y: 245, r: 14 },
  { x: 685, y: 245, r: 14 },
  { x: 265, y: 445, r: 13 },
  { x: 700, y: 445, r: 13 }
];

const BUSHES = [
  { x: 215, y: 315, r: 10 },
  { x: 745, y: 325, r: 10 },
  { x: 385, y: 140, r: 10 },
  { x: 575, y: 140, r: 10 }
];

const PUDDLES = [
  { x: 350, y: 395, rx: 22, ry: 13 },
  { x: 615, y: 265, rx: 20, ry: 12 }
];

const MUSHROOMS = [
  { x: 195, y: 230, glow: '#55efc4' },
  { x: 760, y: 235, glow: '#a29bfe' },
  { x: 225, y: 530, glow: '#55efc4' },
  { x: 735, y: 535, glow: '#fdcb6e' },
  { x: 405, y: 555, glow: '#a29bfe' },
  { x: 555, y: 555, glow: '#55efc4' }
];

const TORCHES = [
  { x: 12.6 * TILE, y: 19.3 * TILE },
  { x: 17.4 * TILE, y: 19.3 * TILE }
];

const CAMPFIRE = { x: 480, y: 210, r: 12 };

function hashTile(x, y) {
  let n = Math.imul(x * 374761393 + y * 668265263, 1274126177);
  n = (n ^ (n >>> 13)) >>> 0;
  return (n % 1000) / 1000;
}

function compute8DirKey(fx, fy, st) {
  if (st?.controllingRanger) return 'image';
  const deg = (Math.atan2(fx, fy) * 180) / Math.PI;
  if (deg >= -22.5 && deg < 22.5) return st?.sheathedTool ? 'south 2' : 'south';
  if (deg >= 22.5 && deg < 67.5) return 'south-east';
  if (deg >= 67.5 && deg < 112.5) return 'east';
  if (deg >= 112.5 && deg < 157.5) return 'north-east';
  if (deg >= 157.5 || deg < -157.5) return 'north';
  if (deg >= -157.5 && deg < -112.5) return 'north-west';
  if (deg >= -112.5 && deg < -67.5) return 'west';
  return 'south-west';
}

export function createBattlefieldScene({ canvas, stageEl, host, pixelFX, worldTextures }) {
  let ctx = canvas ? canvas.getContext('2d') : null;
  let active = false;
  let scale = 3;
  let viewW = 320;
  let viewH = 180;

  let camX = 0;
  let camY = 0;
  let animTime = 0;
  let exitTriggered = false;
  let exitUnlocked = false;

  let vfxLayer = null;
  let hitStopTimer = 0;
  let shakeTimer = 0;
  let shakeAmp = 0;
  let fpsSmooth = 60;

  let currentWaveIdx = 0;
  let waveBannerTimer = 0;
  let waveBannerText = '';
  let nextWaveDelay = 0;
  let battlefieldCleared = false;
  let rewardChest = null;

  const monsters = [];
  const projectiles = [];
  const hazards = [];
  const lootDrops = [];
  const floatingTexts = [];
  const pendingSwings = [];
  const pendingEffects = [];
  const dodgeTrails = [];
  const artifactCooldowns = [0, 0, 0];
  let dodgeTrailAccum = 0;
  let hudSyncAccum = 0;
  const ambientFxHandles = [];
  const spriteImgCache = {};

  const hero = {
    x: SPAWN_POS.x,
    y: SPAWN_POS.y,
    facingX: 0,
    facingY: -1,
    dirKey: 'north',
    speed: 112,
    walkPhase: 0,
    knockVx: 0,
    knockVy: 0,
    attackCooldown: 0,
    attackAnimTimer: 0,
    invulnTimer: 0,
    damageFlickerTimer: 0,
    dodgeTimer: 0,
    dodgeCooldown: 0,
    dodgeDirX: 0,
    dodgeDirY: -1,
    postRollBuffTimer: 0,
    comboStep: 0,
    comboResetTimer: 0,
    shotCounter: 0,
    hasteTimer: 0,
    hasteFxEntry: null,
    shieldHp: 0,
    shieldTimer: 0,
    shieldFxEntry: null,
    poisonTimer: 0,
    poisonTickTimer: 0,
    poisonFxEntry: null
  };

  function getCachedSpriteImg(key, dataUrl) {
    if (!dataUrl) return null;
    const cached = spriteImgCache[key];
    if (cached && cached.src === dataUrl) return cached;
    const img = new Image();
    img.src = dataUrl;
    spriteImgCache[key] = img;
    return img;
  }

  function preloadHeroSprites() {
    const sprites = worldTextures?.modelSprites;
    if (!sprites) return;
    Object.keys(sprites).forEach((k) => {
      if (sprites[k]?.dataUrl) {
        getCachedSpriteImg(k, sprites[k].dataUrl);
      }
    });
  }

  function resizeViewport() {
    if (!canvas || !stageEl) return;
    const winW = Math.max(320, stageEl.clientWidth || 800);
    const winH = Math.max(180, stageEl.clientHeight || 600);

    scale = Math.max(2, Math.floor(Math.min(winW / 320, winH / 180)));
    viewW = Math.ceil(winW / scale);
    viewH = Math.ceil(winH / scale);

    canvas.width = viewW;
    canvas.height = viewH;
    canvas.style.width = `${viewW * scale}px`;
    canvas.style.height = `${viewH * scale}px`;

    if (ctx) {
      ctx.imageSmoothingEnabled = false;
    }
    vfxLayer?.resize?.(viewW, viewH);
  }

  function isSolidTile(tx, ty) {
    if (tx < 0 || ty < 0 || tx >= COLS || ty >= ROWS) return true;
    if (ty >= ROWS - 2 && tx >= 13 && tx <= 16) {
      return !exitUnlocked;
    }
    if (tx === 0 || tx === COLS - 1 || ty === 0 || ty === ROWS - 1) {
      return true;
    }
    return false;
  }

  function isBlocked2D(px, py, radius = 9) {
    const hw = Math.max(4, radius - 1);
    const samplePoints = [
      [px - hw, py - hw * 0.7],
      [px + hw, py - hw * 0.7],
      [px - hw, py + 2],
      [px + hw, py + 2]
    ];
    for (let i = 0; i < samplePoints.length; i++) {
      const tx = Math.floor(samplePoints[i][0] / TILE);
      const ty = Math.floor(samplePoints[i][1] / TILE);
      if (isSolidTile(tx, ty)) return true;
    }
    if (px < 20 || px > MAP_W - 20 || py < 24 || py > MAP_H - 12) return true;

    const obstacles = [...TREES, ...ROCKS, ...BUSHES, CAMPFIRE];
    for (let i = 0; i < obstacles.length; i++) {
      const o = obstacles[i];
      const minD = o.r + radius * 0.85;
      const dx = px - o.x;
      const dy = py - o.y;
      if (dx * dx + dy * dy < minD * minD) return true;
    }
    return false;
  }

  function spawnFloatingText(x, y, text, color = '#ffffff', big = false) {
    floatingTexts.push({
      x,
      y,
      vy: -28,
      text,
      color,
      big,
      life: 0.78,
      maxLife: 0.78
    });
  }

  function spawnAmbientEnvironmentVFX() {
    ambientFxHandles.length = 0;
    if (!vfxLayer) return;

    ambientFxHandles.push(
      vfxLayer.spawn('fire/campfire', { x: CAMPFIRE.x, y: CAMPFIRE.y + 4, seed: 11 }, { layer: 'front' })
    );
    TORCHES.forEach((t, idx) => {
      ambientFxHandles.push(
        vfxLayer.spawn('fire/torch', { x: Math.round(t.x), y: Math.round(t.y - 6), seed: 21 + idx }, { layer: 'front' })
      );
    });
    ambientFxHandles.push(
      vfxLayer.spawn('weather/fireflies', { seed: 77 }, { layer: 'front', screenSpace: true })
    );
  }

  function isSafeSpawnPoint(x, y, radius = 14) {
    if (x < TILE * 2.5 || x > MAP_W - TILE * 2.5 || y < TILE * 2.5 || y > MAP_H - TILE * 3.5) {
      return false;
    }
    if (isBlocked2D(x, y, radius + 4)) return false;

    const minHeroDist = BattlefieldConfig.MAP.minSpawnPlayerDist || 112;
    if (Math.hypot(x - hero.x, y - hero.y) < minHeroDist) return false;

    const minMonGap = BattlefieldConfig.MAP.minSpawnMonsterGap || 36;
    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (!m.isAlive()) continue;
      if (Math.hypot(x - m.x, y - m.y) < minMonGap) return false;
    }
    return true;
  }

  function findSafeSpawnPoint(radius = 14) {
    for (let tries = 0; tries < 60; tries++) {
      const x = TILE * 3 + Math.random() * (MAP_W - TILE * 6);
      const y = TILE * 3 + Math.random() * (MAP_H - TILE * 7);
      if (isSafeSpawnPoint(x, y, radius)) return { x, y };
    }
    return { x: 240, y: 160 };
  }

  function findSafeSpawnNear(ax, ay, spread, radius = 12) {
    for (let tries = 0; tries < 30; tries++) {
      const ang = Math.random() * Math.PI * 2;
      const dist = 18 + Math.random() * spread;
      const x = ax + Math.cos(ang) * dist;
      const y = ay + Math.sin(ang) * dist;
      if (isSafeSpawnPoint(x, y, radius)) return { x, y };
    }
    return findSafeSpawnPoint(radius);
  }

  function getBattleCombatSnapshot() {
    const dodgeCfg = BattlefieldConfig.DODGE;
    const artifactsCfg = BattlefieldConfig.ARTIFACTS || [];
    const st = host?.getState?.();
    const souls = st?.souls ?? 0;
    return {
      dodgeCd: Number(hero.dodgeCooldown.toFixed(2)),
      dodgeMaxCd: dodgeCfg.cooldown,
      dodging: hero.dodgeTimer > 0,
      postRollReady: hero.postRollBuffTimer > 0,
      comboStep: hero.comboStep,
      hasteTimer: Number(hero.hasteTimer.toFixed(1)),
      shieldHp: hero.shieldHp,
      shieldTimer: Number(hero.shieldTimer.toFixed(1)),
      artifacts: artifactsCfg.map((art, idx) => ({
        id: art.id,
        keyNum: art.keyNum,
        icon: art.icon,
        name: art.name,
        cost: art.cost,
        cd: Number((artifactCooldowns[idx] || 0).toFixed(2)),
        maxCd: art.cooldown,
        canAfford: souls >= art.cost,
        activeTimer:
          art.id === 'death_cap'
            ? Number(hero.hasteTimer.toFixed(1))
            : art.id === 'divine_shield'
              ? Number(hero.shieldTimer.toFixed(1))
              : 0
      }))
    };
  }

  function updateBattleHUD() {
    const alive = monsters.filter((m) => m.isAlive()).length;
    const totalWaves = BattlefieldConfig.WAVES.length;
    const boss = monsters.find((m) => m.isAlive() && m.cfg.isBoss);
    const waveText = battlefieldCleared
      ? '🏆 Đã dọn sạch hang • Lối ra mở'
      : `⚔️ Đợt ${currentWaveIdx + 1}/${totalWaves} • Còn ${alive} quái`;
    host?.onBattleHudChange?.({
      waveText,
      battleCleared: battlefieldCleared,
      isPoisoned: hero.poisonTimer > 0,
      battleCombat: getBattleCombatSnapshot(),
      bossHud: boss
        ? {
            name: boss.name,
            hp: boss.hp,
            maxHp: boss.maxHp,
            phase: boss.phase || 1,
            slowed: boss.slowTimer > 0
          }
        : null
    });
  }

  function startWave(idx) {
    const waves = BattlefieldConfig.WAVES;
    if (idx >= waves.length) {
      battlefieldCleared = true;
      exitUnlocked = true;
      rewardChest = new RewardChest(480, 320);
      waveBannerText = '🏆 CHIẾN THẮNG! MỞ RƯƠNG THƯỞNG & LỐI RA';
      waveBannerTimer = 3.2;
      host?.showToast?.(`🏆 Đã dọn sạch ${waves.length} đợt quái! Hãy mở Rương Thưởng giữa sân hoặc đi về Đảo.`);
      updateBattleHUD();
      return;
    }

    currentWaveIdx = idx;
    const waveDef = waves[idx];
    waveBannerText = waveDef.title || `Đợt ${idx + 1}/${waves.length}`;
    waveBannerTimer = 2.4;
    let spawnedBoss = false;

    waveDef.groups.forEach((grp) => {
      const mCfg = BattlefieldConfig.MONSTERS[grp.type];
      if (!mCfg) return;
      let anchor;
      if (mCfg.isBoss) {
        spawnedBoss = true;
        anchor = isSafeSpawnPoint(480, 220, mCfg.radius || 22)
          ? { x: 480, y: 220 }
          : isSafeSpawnPoint(480, 260, mCfg.radius || 22)
            ? { x: 480, y: 260 }
            : findSafeSpawnPoint(mCfg.radius || 22);
      } else {
        anchor = findSafeSpawnPoint(mCfg.radius || 12);
      }
      for (let i = 0; i < grp.count; i++) {
        const pt = i === 0 ? anchor : findSafeSpawnNear(anchor.x, anchor.y, grp.groupRadius || 40, mCfg.radius || 12);
        const mon = createBattlefieldMonster(grp.type, pt.x, pt.y, mCfg);
        monsters.push(mon);
        vfxLayer?.spawn(
          'spawn/spawn-portal',
          { x: Math.round(pt.x), y: Math.round(pt.y), seed: ((Math.random() * 9999) | 0) + 1 },
          { layer: 'back' }
        );
      }
    });

    if (spawnedBoss) {
      host?.playSound?.('roar');
    }
    host?.showToast?.(`⚔️ ${waveBannerText} xuất hiện!`);
    updateBattleHUD();
  }

  function getCombatCtx() {
    return {
      hero,
      monsters,
      projectiles,
      hazards,
      vfx: vfxLayer,
      isBlocked: isBlocked2D,
      damageHero,
      applyPoisonToHero,
      grantMonsterKillRewards,
      collectLoot,
      grantChestRewards,
      spawnFloatingText,
      triggerShake: (dur, amp) => {
        shakeTimer = Math.max(shakeTimer, dur);
        shakeAmp = Math.max(shakeAmp, amp);
      },
      playSound: (fn) => host?.playSound?.(fn),
      showToast: (msg) => host?.showToast?.(msg)
    };
  }

  function getEnch(id) {
    return host?.getState?.()?.enchantments?.[id] || 0;
  }

  function getFarmBuffs() {
    return host?.getState?.()?.farmBuffs || {};
  }

  function gainSouls(amount, showFloat = false) {
    const st = host?.getState?.();
    if (!st || amount <= 0) return;
    const soulLv = getEnch('soul_siphon');
    const boosted = Math.max(1, Math.round(amount * (1 + soulLv * 0.5)));
    const maxSouls = BattlefieldConfig.PLAYER_COMBAT.maxSouls || 100;
    const prev = st.souls || 0;
    st.souls = Math.min(maxSouls, prev + boosted);
    if (showFloat && st.souls > prev) {
      spawnFloatingText(hero.x, hero.y - 34, `+${st.souls - prev} ✨`, '#74b9ff');
    }
    host?.refreshHUD?.();
  }

  function triggerSwirlingPulse(ox, oy, bonusDmg) {
    if (bonusDmg <= 0) return;
    const worldCtx = getCombatCtx();
    vfxLayer?.spawn(
      'melee/spin-slash',
      { x: Math.round(ox), y: Math.round(oy), radius: 52, seed: ((Math.random() * 999) | 0) + 1 },
      { layer: 'both' }
    );
    spawnFloatingText(ox, oy - 30, '🌀 XOÁY!', '#74b9ff', true);
    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (!m.isAlive()) continue;
      const dx = m.x - ox;
      const dy = m.y - oy;
      const d = Math.hypot(dx, dy);
      if (d <= 62 + m.radius) {
        const nx = d > 0.01 ? dx / d : 0;
        const ny = d > 0.01 ? dy / d : 1;
        const res = m.takeDamage(bonusDmg, nx * 130, ny * 130, false, worldCtx);
        if (res.hit) {
          spawnFloatingText(m.x, m.y - 22, `🌀 -${res.dmg}`, '#74b9ff');
        }
      }
    }
  }

  function spawnRicochetArrow(originX, originY, excludeIds, bouncesLeft, baseDmg) {
    if (bouncesLeft <= 0) return;
    let best = null;
    let bestDist = 128;
    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (!m.isAlive() || excludeIds.has(m.id)) continue;
      const d = Math.hypot(m.x - originX, (m.y - 8) - originY);
      if (d < bestDist) {
        bestDist = d;
        best = m;
      }
    }
    if (!best) return;

    const dx = best.x - originX;
    const dy = best.y - 8 - originY;
    const len = Math.max(1, Math.hypot(dx, dy));
    const dirX = dx / len;
    const dirY = dy / len;
    const ang = Math.atan2(dirY, dirX);

    projectiles.push(
      new BattleProjectile({
        owner: 'player',
        isArrow: true,
        x: originX,
        y: originY,
        vx: dirX * 330,
        vy: dirY * 330,
        radius: 4,
        damage: baseDmg,
        maxDist: 145,
        core: '#f1c40f',
        onHitMonster: (m, hx, hy, worldCtx) => {
          const res = m.takeDamage(baseDmg, dirX * 75, dirY * 75, false, worldCtx);
          if (res.hit) {
            vfxLayer?.spawn('impacts/hit-spark', {
              x: Math.round(hx),
              y: Math.round(hy),
              angle: ang
            });
            spawnFloatingText(m.x, m.y - 24, `🏹 NẢY -${res.dmg}`, '#ffeaa7');
            host?.playSound?.('hit');
            gainSouls(2);
            const nextExclude = new Set(excludeIds);
            nextExclude.add(m.id);
            spawnRicochetArrow(hx, hy, nextExclude, bouncesLeft - 1, Math.max(1, baseDmg));
          }
        }
      })
    );
  }

  function buildHeroActorForFX() {
    const spr = worldTextures?.modelSprites?.[hero.dirKey];
    const img = spr ? getCachedSpriteImg(hero.dirKey, spr.dataUrl) : null;
    const isRanger = hero.dirKey === 'image';
    return pixelFX?.buildActorFromImage?.(img, isRanger ? 32 : 34, isRanger ? 32 : 41, hero.dirKey) || null;
  }

  function stopHasteEffect() {
    hero.hasteTimer = 0;
    if (hero.hasteFxEntry) {
      hero.hasteFxEntry.fx?.stop?.();
      hero.hasteFxEntry = null;
    }
  }

  function stopShieldEffect() {
    hero.shieldHp = 0;
    hero.shieldTimer = 0;
    if (hero.shieldFxEntry) {
      hero.shieldFxEntry.fx?.stop?.();
      hero.shieldFxEntry = null;
    }
  }

  function performDodgeRoll() {
    const dodgeCfg = BattlefieldConfig.DODGE;
    if (!active || exitTriggered || (host?.isLocked && host.isLocked())) return;
    if (hero.dodgeCooldown > 0 || hero.dodgeTimer > 0) return;

    const keys = host?.getKeysDown ? host.getKeysDown() : {};
    let dx = 0;
    let dy = 0;
    if (keys.KeyW || keys.ArrowUp) dy -= 1;
    if (keys.KeyS || keys.ArrowDown) dy += 1;
    if (keys.KeyA || keys.ArrowLeft) dx -= 1;
    if (keys.KeyD || keys.ArrowRight) dx += 1;

    const len = Math.hypot(dx, dy);
    if (len > 0.01) {
      dx /= len;
      dy /= len;
    } else {
      const fLen = Math.hypot(hero.facingX, hero.facingY) || 1;
      dx = hero.facingX / fLen;
      dy = hero.facingY / fLen;
    }

    hero.dodgeDirX = dx;
    hero.dodgeDirY = dy;
    hero.facingX = dx;
    hero.facingY = dy;
    hero.dodgeTimer = dodgeCfg.duration;
    hero.dodgeCooldown = dodgeCfg.cooldown;
    hero.invulnTimer = Math.max(hero.invulnTimer, dodgeCfg.invulnSec);
    hero.postRollBuffTimer = dodgeCfg.postRollBuffSec + getEnch('dynamo') * 0.6;
    dodgeTrailAccum = 0;

    vfxLayer?.spawn('spawn/poof', {
      x: Math.round(hero.x),
      y: Math.round(hero.y),
      seed: ((Math.random() * 9999) | 0) + 1
    });
    host?.playSound?.('dodge');
    updateBattleHUD();
  }

  function useArtifact(slotIdx) {
    const art = BattlefieldConfig.ARTIFACTS?.[slotIdx];
    const st = host?.getState?.();
    if (!art || !st || !active || exitTriggered) return;
    if (host?.isLocked && host.isLocked()) return;

    if (artifactCooldowns[slotIdx] > 0) {
      spawnFloatingText(hero.x, hero.y - 30, `⏳ ${artifactCooldowns[slotIdx].toFixed(1)}s`, '#b2bec3');
      host?.playSound?.('error');
      return;
    }

    const souls = st.souls || 0;
    if (souls < art.cost) {
      spawnFloatingText(hero.x, hero.y - 30, `Cần ${art.cost} ✨`, '#74b9ff');
      host?.playSound?.('error');
      return;
    }

    st.souls = souls - art.cost;
    const soulLv = getEnch('soul_siphon');
    const buffs = getFarmBuffs();
    const cdReduce = Math.max(
      0.45,
      1 - (soulLv > 0 ? 0.12 + (soulLv - 1) * 0.1 : 0) - (buffs.frostFocus ? 0.2 : 0)
    );
    artifactCooldowns[slotIdx] = Number((art.cooldown * cdReduce).toFixed(2));

    if (art.id === 'frost_nova') {
      vfxLayer?.spawn(
        'ice/frost-nova',
        { x: Math.round(hero.x), y: Math.round(hero.y), reach: 92, seed: ((Math.random() * 9999) | 0) + 1 },
        { layer: 'both' }
      );
      host?.playSound?.('frost');
      spawnFloatingText(hero.x, hero.y - 32, '❄️ BÙA BĂNG!', '#a6ecff', true);

      const originX = hero.x;
      const originY = hero.y;
      pendingEffects.push({
        timer: art.delaySec || 0.38,
        run: () => {
          const worldCtx = getCombatCtx();
          let frozenCount = 0;
          for (let i = 0; i < monsters.length; i++) {
            const m = monsters[i];
            if (!m.isAlive()) continue;
            const dx = m.x - originX;
            const dy = m.y - originY;
            const dist = Math.hypot(dx, dy);
            if (dist <= art.radius + m.radius) {
              const nx = dist > 0.01 ? dx / dist : 0;
              const ny = dist > 0.01 ? dy / dist : 1;
              const res = m.takeDamage(art.damage, nx * 165, ny * 165, false, worldCtx);
              if (res.hit) {
                frozenCount += 1;
                m.applySlow?.(art.slowSec);
                spawnFloatingText(m.x, m.y - 24, `❄️ -${res.dmg}`, '#74b9ff', true);
              }
            }
          }
          shakeTimer = Math.max(shakeTimer, 0.24);
          shakeAmp = Math.max(shakeAmp, 2.4);
          if (frozenCount > 0) {
            host?.playSound?.('hit');
          }
          updateBattleHUD();
        }
      });
    } else if (art.id === 'death_cap') {
      hero.hasteTimer = art.duration;
      host?.playSound?.('artifact');
      spawnFloatingText(hero.x, hero.y - 32, '🍄 NẤM TỐC!', '#a29bfe', true);
      if (!hero.hasteFxEntry && vfxLayer) {
        const actor = buildHeroActorForFX();
        hero.hasteFxEntry = vfxLayer.spawn(
          'status/haste',
          {
            x: Math.round(hero.x),
            y: Math.round(hero.y),
            flip: hero.facingX < -0.15,
            ...(actor ? { actor } : {})
          },
          { layer: 'both' }
        );
      }
    } else if (art.id === 'divine_shield') {
      hero.shieldHp = art.shieldHp;
      hero.shieldTimer = art.duration;
      stopPoisonEffect();
      host?.playSound?.('artifact');
      spawnFloatingText(hero.x, hero.y - 32, `🛡️ KHIÊN +${art.shieldHp}!`, '#ffeaa7', true);
      if (!hero.shieldFxEntry && vfxLayer) {
        const actor = buildHeroActorForFX();
        hero.shieldFxEntry = vfxLayer.spawn(
          'holy/divine-shield',
          {
            x: Math.round(hero.x),
            y: Math.round(hero.y),
            radius: 26,
            ...(actor ? { actor } : {})
          },
          { layer: 'both' }
        );
      }
    }

    host?.refreshHUD?.();
    updateBattleHUD();
  }

  function performHeroAttack(aimX, aimY) {
    const combatCfg = BattlefieldConfig.PLAYER_COMBAT;
    if (hero.attackCooldown > 0 || hero.dodgeTimer > 0 || !active || exitTriggered) return;

    const len = Math.hypot(aimX, aimY);
    if (len > 0.01) {
      hero.facingX = aimX / len;
      hero.facingY = aimY / len;
    }

    const hasteArt = BattlefieldConfig.ARTIFACTS?.find((a) => a.id === 'death_cap');
    const buffs = getFarmBuffs();
    const cdMult = (hero.hasteTimer > 0 ? hasteArt?.atkCooldownMult || 0.58 : 1.0) * (buffs.swiftSoup ? 0.78 : 1.0);
    const isRanger = Boolean(host?.getState?.()?.controllingRanger);
    const dynamoLv = getEnch('dynamo');
    const swirlingLv = getEnch('swirling');
    const ricochetLv = getEnch('ricochet');
    const critLv = getEnch('crit_harvest');

    if (isRanger) {
      const rCfg = combatCfg.ranger;
      hero.attackCooldown = rCfg.cooldown * cdMult;
      hero.attackAnimTimer = 0.18;
      hero.shotCounter += 1;

      const isTrickbow = hero.postRollBuffTimer > 0;
      if (isTrickbow) hero.postRollBuffTimer = 0;

      const baseAng = Math.atan2(hero.facingY, hero.facingX);
      const angles = isTrickbow
        ? [baseAng - rCfg.trickbowSpreadRad, baseAng, baseAng + rCfg.trickbowSpreadRad]
        : [baseAng];

      host?.playSound?.('arrow');
      if (isTrickbow) {
        spawnFloatingText(hero.x, hero.y - 30, '🏹 TRICKBOW!', '#55efc4', true);
      }

      if (swirlingLv > 0 && hero.shotCounter % 3 === 0) {
        triggerSwirlingPulse(hero.x, hero.y, swirlingLv * 2);
      }

      const critChanceBonus = (critLv > 0 ? 0.12 + (critLv - 1) * 0.1 : 0) + (buffs.dragonMight ? 0.15 : 0);
      const critMult = combatCfg.critMultiplier + critLv * 0.25;
      const flatBonus = (buffs.dragonMight ? 2 : 0) + (isTrickbow ? 1 + dynamoLv : 0);

      angles.forEach((ang) => {
        const dirX = Math.cos(ang);
        const dirY = Math.sin(ang);
        projectiles.push(
          new BattleProjectile({
            owner: 'player',
            isArrow: true,
            pierce: isTrickbow && dynamoLv >= 2 ? 1 : 0,
            x: hero.x + dirX * 10,
            y: hero.y - 10 + dirY * 8,
            vx: dirX * rCfg.arrowSpeed,
            vy: dirY * rCfg.arrowSpeed,
            radius: 4,
            damage: rCfg.damage + flatBonus,
            maxDist: rCfg.arrowRange,
            core: isTrickbow ? '#f1c40f' : '#fff6d6',
            onHitMonster: (m, hx, hy, worldCtx) => {
              const isCrit = Math.random() < rCfg.critChance + critChanceBonus;
              const base = rCfg.damage + flatBonus;
              const dmg = Math.max(1, Math.round(base * (isCrit ? critMult : 1)));
              const res = m.takeDamage(dmg, dirX * 95, dirY * 95, isCrit, worldCtx);
              if (res.hit) {
                vfxLayer?.spawn(isCrit ? 'impacts/crit-hit' : 'impacts/hit-spark', {
                  x: Math.round(hx),
                  y: Math.round(hy),
                  angle: ang
                });
                spawnFloatingText(
                  m.x,
                  m.y - 24,
                  isCrit ? `CRIT -${res.dmg}!` : `-${res.dmg}`,
                  isCrit ? '#f1c40f' : '#55efc4',
                  isCrit
                );
                host?.playSound?.('hit');
                gainSouls(combatCfg.soulPerHit || 4);
                if (ricochetLv > 0) {
                  spawnRicochetArrow(hx, hy, new Set([m.id]), ricochetLv, Math.max(2, Math.round(base * 0.75)));
                }
                updateBattleHUD();
              }
            }
          })
        );
      });
      return;
    }

    const comboList = combatCfg.meleeCombo || [
      { fxId: combatCfg.meleeFxId || 'melee/sword-slash', dmgMult: 1, range: combatCfg.attackRange, arcRad: combatCfg.attackArcRad, cooldown: combatCfg.attackCooldown, pushMult: 1, fullCircle: false }
    ];
    const stepIdx = hero.comboStep % comboList.length;
    const stepCfg = comboList[stepIdx];
    hero.comboStep = (stepIdx + 1) % comboList.length;
    hero.comboResetTimer = combatCfg.comboResetSec || 0.95;

    const dynamoActive = hero.postRollBuffTimer > 0;
    if (dynamoActive) {
      hero.postRollBuffTimer = 0;
      spawnFloatingText(hero.x, hero.y - 30, '⚡ ĐỘNG NĂNG!', '#f1c40f', true);
    }

    hero.attackCooldown = (stepCfg.cooldown || combatCfg.attackCooldown) * cdMult;
    hero.attackAnimTimer = 0.24;
    host?.playSound?.('step');

    const fxId = stepCfg.fxId || 'melee/sword-slash';
    const flip = hero.facingX < -0.15;
    const rawAng = Math.atan2(hero.facingY, hero.facingX);
    const fxAngle = flip ? rawAng - Math.PI : rawAng;

    if (stepCfg.fullCircle) {
      vfxLayer?.spawn(
        fxId,
        {
          x: Math.round(hero.x),
          y: Math.round(hero.y),
          radius: 46 + swirlingLv * 4,
          seed: ((Math.random() * 999) | 0) + 1
        },
        { layer: 'both' }
      );
    } else {
      vfxLayer?.spawn(fxId, {
        x: Math.round(hero.x + hero.facingX * 8),
        y: Math.round(hero.y - 4 + hero.facingY * 6),
        flip,
        angle: fxAngle,
        seed: ((Math.random() * 999) | 0) + 1
      });
    }

    const actHits = pixelFX?.getActHits?.(fxId) || [];
    const hitData = actHits[0] || { t: 0.06, freeze: 0.12, shake: 0.16, amp: 2, push: 2.6 };

    pendingSwings.push({
      timer: Math.max(0.01, hitData.t || 0.06),
      dirX: hero.facingX,
      dirY: hero.facingY,
      hitData,
      stepCfg,
      dynamoMult: dynamoActive ? 1.35 + dynamoLv * 0.3 : 1.0,
      swirlingBonus: stepCfg.fullCircle && swirlingLv > 0 ? swirlingLv * 2 : 0
    });
  }

  function resolvePendingSwing(sw) {
    const combatCfg = BattlefieldConfig.PLAYER_COMBAT;
    const stepCfg = sw.stepCfg || {};
    const buffs = getFarmBuffs();
    const critLv = getEnch('crit_harvest');
    const ricochetLv = getEnch('ricochet');
    const range = (stepCfg.range || combatCfg.attackRange) + (sw.swirlingBonus > 0 ? 12 : 0);
    const minDot = Math.cos((stepCfg.arcRad || combatCfg.attackArcRad || 1.6) * 0.5);
    const worldCtx = getCombatCtx();
    let hitAny = false;
    let totalSouls = 0;
    let firstHitMonster = null;

    const critChance = combatCfg.critChance + (critLv > 0 ? 0.12 + (critLv - 1) * 0.1 : 0) + (buffs.dragonMight ? 0.15 : 0);
    const critMult = combatCfg.critMultiplier + critLv * 0.25;
    const baseDmg = combatCfg.attackDamage + (buffs.dragonMight ? 2 : 0);

    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      if (!m.isAlive()) continue;
      const dx = m.x - hero.x;
      const dy = m.y - hero.y;
      const dist = Math.hypot(dx, dy);
      if (dist > range + m.radius) continue;

      const nx = dist > 0.01 ? dx / dist : sw.dirX;
      const ny = dist > 0.01 ? dy / dist : sw.dirY;
      if (!stepCfg.fullCircle) {
        const dot = nx * sw.dirX + ny * sw.dirY;
        if (dist > 18 && dot < minDot) continue;
      }

      const isCrit = Math.random() < critChance;
      const dmg = Math.max(
        1,
        Math.round(
          (baseDmg * (stepCfg.dmgMult || 1) * (sw.dynamoMult || 1) + (sw.swirlingBonus || 0)) *
            (isCrit ? critMult : 1)
        )
      );
      const pushScale = (sw.hitData.push || 2.5) * (stepCfg.pushMult || 1) * 58;
      const res = m.takeDamage(dmg, nx * pushScale, ny * pushScale, isCrit, worldCtx);

      if (res.hit) {
        hitAny = true;
        if (!firstHitMonster) firstHitMonster = m;
        totalSouls += combatCfg.soulPerHit || 4;
        vfxLayer?.spawn(isCrit ? 'impacts/crit-hit' : 'impacts/hit-spark', {
          x: Math.round(m.x),
          y: Math.round(m.y - 10),
          angle: Math.atan2(ny, nx)
        });
        spawnFloatingText(
          m.x,
          m.y - 24,
          isCrit ? `CRIT -${res.dmg}!` : stepCfg.label ? `${stepCfg.label} -${res.dmg}` : `-${res.dmg}`,
          isCrit ? '#f1c40f' : stepCfg.fullCircle ? '#74b9ff' : '#ffffff',
          isCrit || Boolean(stepCfg.fullCircle)
        );
      }
    }

    if (hitAny) {
      host?.playSound?.('hit');
      if (totalSouls > 0) gainSouls(totalSouls);
      if (ricochetLv > 0 && firstHitMonster && Math.random() < 0.3 + (ricochetLv - 1) * 0.2) {
        spawnRicochetArrow(firstHitMonster.x, firstHitMonster.y - 8, new Set([firstHitMonster.id]), 1, 2 + ricochetLv);
      }
      hitStopTimer = Math.max(hitStopTimer, Math.min(0.14, sw.hitData.freeze || 0.1));
      shakeTimer = Math.max(shakeTimer, sw.hitData.shake || 0.15);
      shakeAmp = Math.max(shakeAmp, sw.hitData.amp || 2);
      updateBattleHUD();
    }
  }

  function damageHero(amount, kbX = 0, kbY = 0, label = '') {
    const st = host?.getState?.();
    if (!st || !active || exitTriggered) return false;
    const isPoison = label === 'ĐỘC';
    if (!isPoison && (hero.dodgeTimer > 0 || hero.invulnTimer > 0)) return false;

    if (!isPoison && hero.shieldHp > 0) {
      const absorbed = Math.min(hero.shieldHp, amount);
      hero.shieldHp -= absorbed;
      amount -= absorbed;
      hero.invulnTimer = 0.35;
      host?.playSound?.('shieldBlock');
      vfxLayer?.spawn('impacts/shield-block', {
        x: Math.round(hero.x),
        y: Math.round(hero.y - 10),
        angle: Math.atan2(hero.facingY, hero.facingX)
      });
      spawnFloatingText(hero.x, hero.y - 30, `🛡️ CHẮN!`, '#ffeaa7', true);

      const shieldArt = BattlefieldConfig.ARTIFACTS?.find((a) => a.id === 'divine_shield');
      const pushR = shieldArt?.pushRadius || 68;
      for (let i = 0; i < monsters.length; i++) {
        const m = monsters[i];
        if (!m.isAlive()) continue;
        const dx = m.x - hero.x;
        const dy = m.y - hero.y;
        const d = Math.hypot(dx, dy);
        if (d > 0.01 && d <= pushR) {
          m.knockVx += (dx / d) * 180;
          m.knockVy += (dy / d) * 180;
        }
      }

      if (hero.shieldHp <= 0) {
        stopShieldEffect();
      }
      updateBattleHUD();
      if (amount <= 0) return false;
    }

    st.hp = Math.max(0, st.hp - amount);
    if (!isPoison) {
      hero.invulnTimer = BattlefieldConfig.PLAYER_COMBAT.invulnDuration;
      hero.damageFlickerTimer = BattlefieldConfig.PLAYER_COMBAT.invulnDuration;
      hero.knockVx += kbX;
      hero.knockVy += kbY;
      shakeTimer = Math.max(shakeTimer, 0.2);
      shakeAmp = Math.max(shakeAmp, 2.5);
      host?.playSound?.('error');
    }

    spawnFloatingText(
      hero.x,
      hero.y - 28,
      label ? `-${amount} ${label}` : `-${amount}`,
      isPoison ? '#8eea3f' : '#ff4757',
      !isPoison
    );
    host?.refreshHUD?.();
    updateBattleHUD();

    if (st.hp <= 0) {
      exitTriggered = true;
      stopPoisonEffect();
      stopHasteEffect();
      stopShieldEffect();
      host?.onHeroDefeated?.();
    }
    return true;
  }

  function applyPoisonToHero() {
    const combatCfg = BattlefieldConfig.PLAYER_COMBAT;
    hero.poisonTimer = combatCfg.poisonDuration;
    if (hero.poisonTickTimer <= 0) {
      hero.poisonTickTimer = combatCfg.poisonTickInterval;
    }

    if (!hero.poisonFxEntry && vfxLayer) {
      const spr = worldTextures?.modelSprites?.[hero.dirKey];
      const img = spr ? getCachedSpriteImg(hero.dirKey, spr.dataUrl) : null;
      const actor = pixelFX?.buildActorFromImage?.(img, 34, 41, hero.dirKey);
      if (actor) {
        hero.poisonFxEntry = vfxLayer.spawn('status/poisoned', {
          x: Math.round(hero.x),
          y: Math.round(hero.y),
          flip: hero.facingX < -0.15,
          actor
        });
      }
    }
    updateBattleHUD();
  }

  function stopPoisonEffect() {
    hero.poisonTimer = 0;
    if (hero.poisonFxEntry) {
      hero.poisonFxEntry.fx?.stop?.();
      hero.poisonFxEntry = null;
    }
  }

  function grantMonsterKillRewards(mon) {
    const st = host?.getState?.();
    if (!st) return;
    const cfg = mon.cfg;
    const drops = cfg.dropRates || {};
    const critLv = getEnch('crit_harvest');
    const leechLv = getEnch('leeching');
    const goldAmt = cfg.goldMin + Math.floor(Math.random() * (cfg.goldMax - cfg.goldMin + 1));

    if (Math.random() <= (drops.gold ?? 1)) {
      lootDrops.push(new LootDrop('gold', mon.x, mon.y, goldAmt));
    }
    if (Math.random() <= (drops.heart ?? 0.25)) {
      lootDrops.push(new LootDrop('heart', mon.x + 6, mon.y, 2));
    }
    if (Math.random() <= (drops.seed ?? 0.15) + critLv * 0.12) {
      lootDrops.push(new LootDrop('seed', mon.x - 6, mon.y, 1));
    }

    if (leechLv > 0 && Math.random() < 0.35 + (leechLv - 1) * 0.25) {
      const healAmt = leechLv >= 2 ? 2 : 1;
      st.hp = Math.min(st.maxHp, st.hp + healAmt);
      spawnFloatingText(hero.x, hero.y - 38, `❤️ HÚT +${healAmt}`, '#ff6b81');
    }

    if (cfg.isBoss) {
      st.seeds.dragon_fruit = (st.seeds.dragon_fruit || 0) + 1;
      st.seeds.frost_berry = (st.seeds.frost_berry || 0) + 1;
      spawnFloatingText(mon.x, mon.y - 36, '🐉 +1 HẠT RỒNG & BĂNG!', '#ff9f43', true);
      host?.showToast?.('🌱 Boss Rồng Đá rớt +1 Hạt Thanh Long Rồng Đá & +1 Hạt Quả Băng!');
    } else if ((mon.type === 'shadow_mage' || mon.type === 'explosive_shroom') && Math.random() < 0.3) {
      st.seeds.frost_berry = (st.seeds.frost_berry || 0) + 1;
      spawnFloatingText(mon.x, mon.y - 32, '🫐 +1 HẠT BĂNG!', '#48dbfb');
    }

    host?.grantBattleReward?.({ exp: cfg.expReward || 20 });
    gainSouls(BattlefieldConfig.PLAYER_COMBAT.soulPerKill || 15, true);
    updateBattleHUD();
  }

  function collectLoot(drop) {
    const st = host?.getState?.();
    if (!st) return;
    if (drop.type === 'gold') {
      st.gold += drop.amount;
      host?.playSound?.('harvest');
      spawnFloatingText(hero.x, hero.y - 24, `+${drop.amount} 🪙`, '#f1c40f');
    } else if (drop.type === 'heart') {
      const healed = Math.min(st.maxHp - st.hp, drop.amount);
      st.hp = Math.min(st.maxHp, st.hp + drop.amount);
      host?.playSound?.('plant');
      spawnFloatingText(hero.x, hero.y - 24, `+${healed || drop.amount} ❤️`, '#ff6b81');
    } else if (drop.type === 'seed') {
      const keys = ['carrot', 'tomato', 'potato'];
      const rk = keys[Math.floor(Math.random() * keys.length)];
      st.seeds[rk] = (st.seeds[rk] || 0) + drop.amount;
      host?.playSound?.('plant');
      spawnFloatingText(hero.x, hero.y - 24, `+${drop.amount} Hạt giống`, '#55efc4');
    }
    host?.refreshHUD?.();
    updateBattleHUD();
  }

  function grantChestRewards() {
    const rc = BattlefieldConfig.REWARD_CHEST;
    const st = host?.getState?.();
    if (!st) return;
    st.gold += rc.goldBonus;
    if (rc.healFull) st.hp = st.maxHp;
    if (rc.seedReward) {
      st.seeds[rc.seedReward.key] = (st.seeds[rc.seedReward.key] || 0) + rc.seedReward.qty;
    }
    if (Array.isArray(rc.rareSeeds)) {
      rc.rareSeeds.forEach((rs) => {
        st.seeds[rs.key] = (st.seeds[rs.key] || 0) + rs.qty;
      });
    }
    host?.grantBattleReward?.({ exp: rc.expBonus });
    host?.playSound?.('harvest');
    host?.refreshHUD?.();
    host?.showToast?.(
      `🎁 Mở Rương Thưởng! +${rc.goldBonus} Vàng, +${rc.expBonus} EXP, hồi đầy HP, +Hạt Bí Ngô & Hạt Giống Hiếm!`
    );
    spawnFloatingText(480, 295, `+${rc.goldBonus} 🪙 RƯƠNG!`, '#f1c40f', true);
    updateBattleHUD();
    if (rc.grantEnchantDraft) {
      host?.onOpenEnchantDraft?.('🎁 Rương Thưởng Hang Động');
    }
  }

  function drawMapFloor(c) {
    const startCol = Math.max(0, Math.floor(camX / TILE));
    const endCol = Math.min(COLS - 1, Math.ceil((camX + viewW) / TILE));
    const startRow = Math.max(0, Math.floor(camY / TILE));
    const endRow = Math.min(ROWS - 1, Math.ceil((camY + viewH) / TILE));

    for (let ty = startRow; ty <= endRow; ty++) {
      for (let tx = startCol; tx <= endCol; tx++) {
        const px = tx * TILE;
        const py = ty * TILE;
        const h = hashTile(tx, ty);

        if (tx >= 13 && tx <= 16 && ty >= 19) {
          c.fillStyle = ty >= 20 ? '#5c4b3b' : '#b88b58';
          c.fillRect(px, py, TILE, TILE);
          c.fillStyle = '#3b2d22';
          c.fillRect(px, py, TILE, 2);
          continue;
        }

        if (tx === 0 || tx === COLS - 1 || ty === 0 || ty === ROWS - 1) {
          c.fillStyle = '#4a413b';
          c.fillRect(px, py, TILE, TILE);
          c.fillStyle = '#685b52';
          c.fillRect(px + 2, py + 2, TILE - 4, TILE - 8);
          c.fillStyle = '#312b27';
          c.fillRect(px, py + TILE - 6, TILE, 6);
          continue;
        }

        const isPath = (tx >= 14 && tx <= 15 && ty >= 6) || (ty >= 9 && ty <= 10 && tx >= 6 && tx <= 23);
        const isArena = tx >= 10 && tx <= 19 && ty >= 7 && ty <= 14;
        if (isPath || (isArena && h > 0.3)) {
          c.fillStyle = h > 0.5 ? '#c4955e' : '#b58652';
          c.fillRect(px, py, TILE, TILE);
          if (h > 0.72) {
            c.fillStyle = '#9c6f3e';
            c.fillRect(px + 6, py + 10, 3, 2);
            c.fillRect(px + 21, py + 22, 2, 2);
          }
        } else {
          c.fillStyle = h < 0.33 ? '#5f9e3c' : h < 0.7 ? '#68a942' : '#569135';
          c.fillRect(px, py, TILE, TILE);
          if (h > 0.76) {
            c.fillStyle = '#82c755';
            c.fillRect(px + 9, py + 14, 2, 3);
            c.fillRect(px + 13, py + 15, 2, 2);
          }
          if (h > 0.93) {
            c.fillStyle = '#ffeaa7';
            c.fillRect(px + 22, py + 8, 2, 2);
          }
        }
      }
    }

    PUDDLES.forEach((pd) => {
      c.fillStyle = '#3b6d4c';
      c.beginPath();
      c.ellipse(pd.x, pd.y, pd.rx + 2, pd.ry + 2, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#2e86c1';
      c.beginPath();
      c.ellipse(pd.x, pd.y, pd.rx, pd.ry, 0, 0, Math.PI * 2);
      c.fill();
      c.fillStyle = '#85c1e9';
      c.fillRect(pd.x - 7, pd.y - 4, 8, 2);
    });

    MUSHROOMS.forEach((ms) => {
      c.fillStyle = '#dfe6e9';
      c.fillRect(ms.x - 2, ms.y - 4, 4, 5);
      c.fillStyle = ms.glow;
      c.fillRect(ms.x - 5, ms.y - 8, 10, 5);
      c.fillStyle = '#ffffff';
      c.fillRect(ms.x - 3, ms.y - 7, 2, 2);
      c.fillRect(ms.x + 1, ms.y - 6, 2, 1);
    });

    const exX = 13 * TILE;
    const exY = 20 * TILE;
    const exW = 4 * TILE;
    const pulse = 0.55 + Math.sin(animTime * 4) * 0.25;

    c.fillStyle = '#3b332d';
    c.fillRect(exX - 10, exY - 8, 12, TILE * 2);
    c.fillRect(exX + exW - 2, exY - 8, 12, TILE * 2);
    c.fillStyle = '#736559';
    c.fillRect(exX - 8, exY - 6, 8, TILE * 2 - 4);
    c.fillRect(exX + exW, exY - 6, 8, TILE * 2 - 4);

    if (exitUnlocked) {
      c.fillStyle = `rgba(241, 196, 15, ${pulse * 0.38})`;
      c.fillRect(exX + 4, exY + 4, exW - 8, TILE + 18);
      c.strokeStyle = '#f1c40f';
      c.lineWidth = 2;
      c.strokeRect(exX + 5, exY + 5, exW - 10, TILE + 16);
      c.fillStyle = 'rgba(20, 14, 9, 0.85)';
      c.fillRect(exX + 12, exY - 18, exW - 24, 14);
      c.fillStyle = '#f1c40f';
      c.font = 'bold 9px monospace';
      c.textAlign = 'center';
      c.fillText('↓ LỐI RA ĐẢO ↓', exX + exW / 2, exY - 8);
    } else {
      c.fillStyle = `rgba(142, 68, 173, ${pulse * 0.35})`;
      c.fillRect(exX + 2, exY - 4, exW - 4, 8);
      c.fillStyle = '#e056fd';
      c.fillRect(exX + 2, exY - 1, exW - 4, 2);
      c.fillStyle = 'rgba(20, 14, 9, 0.88)';
      c.fillRect(exX - 16, exY - 19, exW + 32, 13);
      c.fillStyle = '#e056fd';
      c.font = 'bold 8px monospace';
      c.textAlign = 'center';
      c.fillText(`🔒 HẠ HẾT ${BattlefieldConfig.WAVES.length} ĐỢT MỞ LỐI RA`, exX + exW / 2, exY - 10);
    }
  }

  function drawTreeProp(c, tr) {
    const px = Math.round(tr.x);
    const py = Math.round(tr.y);
    c.fillStyle = 'rgba(0,0,0,0.34)';
    c.fillRect(px - 18, py - 2, 36, 9);
    c.fillStyle = '#5c381c';
    c.fillRect(px - 6, py - 18, 12, 20);
    c.fillStyle = '#7d4d27';
    c.fillRect(px - 4, py - 16, 5, 16);
    const cDark = tr.variant === 0 ? '#1e5725' : '#235e30';
    const cMid = tr.variant === 0 ? '#2e7d32' : '#358845';
    const cLight = tr.variant === 0 ? '#4caf50' : '#58a85e';
    c.fillStyle = cDark;
    c.fillRect(px - 20, py - 46, 40, 30);
    c.fillRect(px - 15, py - 53, 30, 8);
    c.fillStyle = cMid;
    c.fillRect(px - 18, py - 48, 36, 24);
    c.fillStyle = cLight;
    c.fillRect(px - 12, py - 50, 22, 12);
  }

  function drawRockProp(c, rk) {
    const px = Math.round(rk.x);
    const py = Math.round(rk.y);
    c.fillStyle = 'rgba(0,0,0,0.32)';
    c.fillRect(px - 13, py, 26, 6);
    c.fillStyle = '#484e54';
    c.fillRect(px - 12, py - 14, 24, 16);
    c.fillStyle = '#6c757d';
    c.fillRect(px - 10, py - 16, 20, 12);
    c.fillStyle = '#adb5bd';
    c.fillRect(px - 7, py - 15, 10, 4);
  }

  function drawBushProp(c, bs) {
    const px = Math.round(bs.x);
    const py = Math.round(bs.y);
    c.fillStyle = 'rgba(0,0,0,0.28)';
    c.fillRect(px - 11, py - 1, 22, 5);
    c.fillStyle = '#1e5725';
    c.fillRect(px - 10, py - 12, 20, 13);
    c.fillStyle = '#388e3c';
    c.fillRect(px - 8, py - 14, 16, 10);
    c.fillStyle = '#e74c3c';
    c.fillRect(px - 5, py - 10, 2, 2);
    c.fillRect(px + 3, py - 8, 2, 2);
  }

  function drawCampfireLogs(c) {
    const px = CAMPFIRE.x;
    const py = CAMPFIRE.y;
    c.fillStyle = 'rgba(0,0,0,0.38)';
    c.fillRect(px - 13, py - 2, 26, 7);
    c.fillStyle = '#4a2c14';
    c.fillRect(px - 10, py - 4, 20, 5);
    c.fillRect(px - 6, py - 7, 12, 8);
    c.fillStyle = '#d35400';
    c.fillRect(px - 4, py - 4, 8, 3);
  }

  function drawTorchPost(c, t) {
    const px = Math.round(t.x);
    const py = Math.round(t.y);
    c.fillStyle = 'rgba(0,0,0,0.32)';
    c.fillRect(px - 4, py - 1, 8, 4);
    c.fillStyle = '#4a2c14';
    c.fillRect(px - 2, py - 16, 4, 16);
    c.fillStyle = '#95a5a6';
    c.fillRect(px - 3, py - 18, 6, 3);
  }

  function drawHero(c) {
    for (let i = 0; i < dodgeTrails.length; i++) {
      const tr = dodgeTrails[i];
      const sprTr = worldTextures?.modelSprites?.[tr.dirKey];
      const imgTr = sprTr ? getCachedSpriteImg(tr.dirKey, sprTr.dataUrl) : null;
      const alpha = Math.max(0, Math.min(0.45, (tr.life / tr.maxLife) * 0.45));
      c.save();
      c.globalAlpha = alpha;
      if (imgTr && imgTr.complete && imgTr.naturalWidth > 0) {
        const isR = tr.dirKey === 'image';
        const dw = isR ? 32 : 34;
        const dh = isR ? 32 : 41;
        c.drawImage(imgTr, Math.round(tr.x - dw / 2), Math.round(tr.y - dh + 2), dw, dh);
      } else {
        c.fillStyle = '#74b9ff';
        c.fillRect(Math.round(tr.x - 7), Math.round(tr.y - 22), 14, 20);
      }
      c.restore();
    }

    if (hero.damageFlickerTimer > 0 && Math.floor(hero.damageFlickerTimer * 18) % 2 === 1) {
      return;
    }
    const st = host?.getState ? host.getState() : {};
    const key = compute8DirKey(hero.facingX, hero.facingY, st);
    hero.dirKey = key;

    const spr = worldTextures?.modelSprites?.[key];
    const img = spr ? getCachedSpriteImg(key, spr.dataUrl) : null;
    const bob = hero.walkPhase > 0 && hero.dodgeTimer <= 0 ? Math.round(Math.abs(Math.sin(hero.walkPhase)) * 2) : 0;

    c.fillStyle = hero.dodgeTimer > 0 ? 'rgba(116, 185, 255, 0.42)' : 'rgba(0, 0, 0, 0.36)';
    c.fillRect(Math.round(hero.x - 10), Math.round(hero.y - 3), 20, 5);

    if (hero.poisonFxEntry && hero.poisonTimer > 0) {
      return;
    }

    c.save();
    if (hero.dodgeTimer > 0) {
      const rollFrac = 1 - hero.dodgeTimer / (BattlefieldConfig.DODGE.duration || 0.24);
      const tilt = (hero.dodgeDirX >= 0 ? 1 : -1) * rollFrac * Math.PI * 0.45;
      c.translate(Math.round(hero.x), Math.round(hero.y - 12));
      c.rotate(tilt);
      c.scale(1.12, 0.84);
      c.translate(-Math.round(hero.x), -Math.round(hero.y - 12));
    }

    if (img && img.complete && img.naturalWidth > 0) {
      const isRanger = key === 'image';
      const drawW = isRanger ? 32 : 34;
      const drawH = isRanger ? 32 : 41;
      const dx = Math.round(hero.x - drawW / 2);
      const dy = Math.round(hero.y - drawH - bob + 2);
      c.drawImage(img, dx, dy, drawW, drawH);
    } else {
      c.fillStyle = '#f1c40f';
      c.fillRect(Math.round(hero.x - 8), Math.round(hero.y - 26 - bob), 16, 24);
    }
    c.restore();
  }

  function update(dt) {
    animTime += dt;
    if (!active || exitTriggered) return;

    if (dt > 0) {
      const instFps = 1 / dt;
      fpsSmooth = fpsSmooth * 0.9 + instFps * 0.1;
    }

    if (waveBannerTimer > 0) waveBannerTimer = Math.max(0, waveBannerTimer - dt);
    if (shakeTimer > 0) shakeTimer = Math.max(0, shakeTimer - dt);

    if (hitStopTimer > 0) {
      hitStopTimer = Math.max(0, hitStopTimer - dt);
      return;
    }

    vfxLayer?.update(dt);

    for (let i = floatingTexts.length - 1; i >= 0; i--) {
      const ft = floatingTexts[i];
      ft.life -= dt;
      ft.y += ft.vy * dt;
      if (ft.life <= 0) floatingTexts.splice(i, 1);
    }

    for (let i = dodgeTrails.length - 1; i >= 0; i--) {
      dodgeTrails[i].life -= dt;
      if (dodgeTrails[i].life <= 0) dodgeTrails.splice(i, 1);
    }

    if (host?.isLocked && host.isLocked()) return;

    if (hero.attackCooldown > 0) hero.attackCooldown = Math.max(0, hero.attackCooldown - dt);
    if (hero.attackAnimTimer > 0) hero.attackAnimTimer = Math.max(0, hero.attackAnimTimer - dt);
    if (hero.invulnTimer > 0) hero.invulnTimer = Math.max(0, hero.invulnTimer - dt);
    if (hero.damageFlickerTimer > 0) hero.damageFlickerTimer = Math.max(0, hero.damageFlickerTimer - dt);
    if (hero.dodgeCooldown > 0) hero.dodgeCooldown = Math.max(0, hero.dodgeCooldown - dt);
    if (hero.postRollBuffTimer > 0) hero.postRollBuffTimer = Math.max(0, hero.postRollBuffTimer - dt);
    if (hero.comboResetTimer > 0) {
      hero.comboResetTimer = Math.max(0, hero.comboResetTimer - dt);
      if (hero.comboResetTimer <= 0) hero.comboStep = 0;
    }
    for (let i = 0; i < artifactCooldowns.length; i++) {
      if (artifactCooldowns[i] > 0) artifactCooldowns[i] = Math.max(0, artifactCooldowns[i] - dt);
    }

    if (hero.hasteTimer > 0) {
      hero.hasteTimer = Math.max(0, hero.hasteTimer - dt);
      if (hero.hasteFxEntry) {
        hero.hasteFxEntry.fx.options.x = Math.round(hero.x);
        hero.hasteFxEntry.fx.options.y = Math.round(hero.y);
        hero.hasteFxEntry.fx.options.flip = hero.facingX < -0.15;
      }
      if (hero.hasteTimer <= 0) {
        stopHasteEffect();
      }
    }

    if (hero.shieldTimer > 0) {
      hero.shieldTimer = Math.max(0, hero.shieldTimer - dt);
      if (hero.shieldFxEntry) {
        hero.shieldFxEntry.fx.options.x = Math.round(hero.x);
        hero.shieldFxEntry.fx.options.y = Math.round(hero.y);
      }
      if (hero.shieldTimer <= 0 || hero.shieldHp <= 0) {
        stopShieldEffect();
      }
    }

    for (let i = pendingEffects.length - 1; i >= 0; i--) {
      pendingEffects[i].timer -= dt;
      if (pendingEffects[i].timer <= 0) {
        const eff = pendingEffects.splice(i, 1)[0];
        eff.run?.();
      }
    }

    const hasActiveTimers =
      hero.dodgeCooldown > 0 ||
      hero.dodgeTimer > 0 ||
      hero.postRollBuffTimer > 0 ||
      hero.hasteTimer > 0 ||
      hero.shieldTimer > 0 ||
      artifactCooldowns.some((c) => c > 0);
    if (hasActiveTimers) {
      hudSyncAccum += dt;
      if (hudSyncAccum >= 0.1) {
        hudSyncAccum = 0;
        updateBattleHUD();
      }
    } else if (hudSyncAccum > 0) {
      hudSyncAccum = 0;
      updateBattleHUD();
    }

    if (hero.poisonTimer > 0) {
      hero.poisonTimer = Math.max(0, hero.poisonTimer - dt);
      hero.poisonTickTimer -= dt;
      if (hero.poisonTickTimer <= 0) {
        hero.poisonTickTimer = BattlefieldConfig.PLAYER_COMBAT.poisonTickInterval;
        damageHero(BattlefieldConfig.PLAYER_COMBAT.poisonTickDamage, 0, 0, 'ĐỘC');
      }
      if (hero.poisonFxEntry) {
        hero.poisonFxEntry.fx.options.x = Math.round(hero.x);
        hero.poisonFxEntry.fx.options.y = Math.round(hero.y);
        hero.poisonFxEntry.fx.options.flip = hero.facingX < -0.15;
      }
      if (hero.poisonTimer <= 0) {
        stopPoisonEffect();
        updateBattleHUD();
      }
    }

    if (Math.hypot(hero.knockVx, hero.knockVy) > 2) {
      const kx = hero.knockVx * dt;
      const ky = hero.knockVy * dt;
      if (!isBlocked2D(hero.x + kx, hero.y, 9)) hero.x += kx;
      if (!isBlocked2D(hero.x, hero.y + ky, 9)) hero.y += ky;
      const damp = Math.pow(0.002, dt);
      hero.knockVx *= damp;
      hero.knockVy *= damp;
    }

    const keys = host?.getKeysDown ? host.getKeysDown() : {};
    if (hero.dodgeTimer > 0) {
      hero.dodgeTimer = Math.max(0, hero.dodgeTimer - dt);
      const dodgeSpd = BattlefieldConfig.DODGE.speed || 275;
      const nx = hero.x + hero.dodgeDirX * dodgeSpd * dt;
      const ny = hero.y + hero.dodgeDirY * dodgeSpd * dt;
      if (!isBlocked2D(nx, hero.y, 9)) hero.x = nx;
      if (!isBlocked2D(hero.x, ny, 9)) hero.y = ny;

      dodgeTrailAccum += dt;
      if (dodgeTrailAccum >= 0.042) {
        dodgeTrailAccum = 0;
        dodgeTrails.push({
          x: hero.x,
          y: hero.y,
          dirKey: hero.dirKey,
          life: 0.22,
          maxLife: 0.22
        });
      }
    } else {
      let mx = 0;
      let my = 0;
      if (keys.KeyW || keys.ArrowUp) my -= 1;
      if (keys.KeyS || keys.ArrowDown) my += 1;
      if (keys.KeyA || keys.ArrowLeft) mx -= 1;
      if (keys.KeyD || keys.ArrowRight) mx += 1;

      const sprinting = keys.ShiftLeft || keys.ShiftRight;
      const hasteArt = BattlefieldConfig.ARTIFACTS?.find((a) => a.id === 'death_cap');
      const hasteMult = hero.hasteTimer > 0 ? hasteArt?.speedMult || 1.38 : 1.0;
      const spd = hero.speed * (sprinting ? 1.35 : 1.0) * hasteMult;

      if (mx !== 0 || my !== 0) {
        const len = Math.hypot(mx, my);
        mx /= len;
        my /= len;
        hero.facingX = mx;
        hero.facingY = my;

        const nx = hero.x + mx * spd * dt;
        const ny = hero.y + my * spd * dt;
        if (!isBlocked2D(nx, hero.y, 9)) hero.x = nx;
        if (!isBlocked2D(hero.x, ny, 9)) hero.y = ny;

        hero.walkPhase += dt * (sprinting || hero.hasteTimer > 0 ? 16 : 11.5);
      } else {
        hero.walkPhase = 0;
      }
    }

    for (let i = pendingSwings.length - 1; i >= 0; i--) {
      pendingSwings[i].timer -= dt;
      if (pendingSwings[i].timer <= 0) {
        const sw = pendingSwings.splice(i, 1)[0];
        resolvePendingSwing(sw);
      }
    }

    const worldCtx = getCombatCtx();
    for (let i = monsters.length - 1; i >= 0; i--) {
      monsters[i].update(dt, worldCtx);
      if (monsters[i].removed) monsters.splice(i, 1);
    }
    for (let i = projectiles.length - 1; i >= 0; i--) {
      projectiles[i].update(dt, worldCtx);
      if (projectiles[i].removed) projectiles.splice(i, 1);
    }
    for (let i = hazards.length - 1; i >= 0; i--) {
      hazards[i].update(dt, worldCtx);
      if (hazards[i].removed) hazards.splice(i, 1);
    }
    for (let i = lootDrops.length - 1; i >= 0; i--) {
      lootDrops[i].update(dt, worldCtx);
      if (lootDrops[i].removed) lootDrops.splice(i, 1);
    }
    if (rewardChest) {
      rewardChest.update(dt, worldCtx);
    }

    if (!battlefieldCleared) {
      const livingCount = monsters.filter((m) => m.isAlive()).length;
      if (livingCount === 0) {
        if (nextWaveDelay <= 0) {
          nextWaveDelay = 1.4;
          updateBattleHUD();
        } else {
          nextWaveDelay -= dt;
          if (nextWaveDelay <= 0) {
            startWave(currentWaveIdx + 1);
          }
        }
      }
    }

    const targetCamX = Math.max(0, Math.min(Math.max(0, MAP_W - viewW), hero.x - viewW / 2));
    const targetCamY = Math.max(0, Math.min(Math.max(0, MAP_H - viewH), hero.y - viewH / 2));
    camX += (targetCamX - camX) * Math.min(1, dt * 10);
    camY += (targetCamY - camY) * Math.min(1, dt * 10);

    if (exitUnlocked && hero.y >= EXIT_ZONE.minY && hero.x >= EXIT_ZONE.minX && hero.x <= EXIT_ZONE.maxX) {
      exitTriggered = true;
      stopPoisonEffect();
      stopHasteEffect();
      stopShieldEffect();
      host?.onRequestExit?.();
    }
  }

  function render() {
    if (!ctx || !active) return;
    ctx.imageSmoothingEnabled = false;
    ctx.fillStyle = '#181412';
    ctx.fillRect(0, 0, viewW, viewH);

    let shakeX = 0;
    let shakeY = 0;
    if (shakeTimer > 0) {
      shakeX = Math.round((Math.random() - 0.5) * 2 * shakeAmp);
      shakeY = Math.round((Math.random() - 0.5) * 2 * shakeAmp);
    }

    const rCamX = Math.round(camX) + shakeX;
    const rCamY = Math.round(camY) + shakeY;

    ctx.save();
    ctx.translate(-rCamX, -rCamY);
    drawMapFloor(ctx);
    for (let i = 0; i < hazards.length; i++) {
      hazards[i].render(ctx);
    }
    ctx.restore();

    vfxLayer?.renderLayer(ctx, 'back', rCamX, rCamY);

    ctx.save();
    ctx.translate(-rCamX, -rCamY);

    const drawables = [];
    TREES.forEach((tr) => drawables.push({ sortY: tr.y, fn: () => drawTreeProp(ctx, tr) }));
    ROCKS.forEach((rk) => drawables.push({ sortY: rk.y, fn: () => drawRockProp(ctx, rk) }));
    BUSHES.forEach((bs) => drawables.push({ sortY: bs.y, fn: () => drawBushProp(ctx, bs) }));
    TORCHES.forEach((tc) => drawables.push({ sortY: tc.y, fn: () => drawTorchPost(ctx, tc) }));
    drawables.push({ sortY: CAMPFIRE.y, fn: () => drawCampfireLogs(ctx) });

    if (rewardChest) {
      drawables.push({ sortY: rewardChest.y, fn: () => rewardChest.render(ctx) });
    }
    for (let i = 0; i < lootDrops.length; i++) {
      const ld = lootDrops[i];
      drawables.push({ sortY: ld.y, fn: () => ld.render(ctx) });
    }
    for (let i = 0; i < monsters.length; i++) {
      const m = monsters[i];
      drawables.push({ sortY: m.y, fn: () => m.render(ctx) });
    }
    drawables.push({ sortY: hero.y, fn: () => drawHero(ctx) });

    drawables.sort((a, b) => a.sortY - b.sortY);
    for (let i = 0; i < drawables.length; i++) {
      drawables[i].fn();
    }

    for (let i = 0; i < projectiles.length; i++) {
      projectiles[i].render(ctx);
    }
    ctx.restore();

    vfxLayer?.renderLayer(ctx, 'front', rCamX, rCamY);

    ctx.save();
    ctx.translate(-rCamX, -rCamY);
    for (let i = 0; i < floatingTexts.length; i++) {
      const ft = floatingTexts[i];
      ctx.globalAlpha = Math.max(0, Math.min(1, ft.life / ft.maxLife));
      ctx.font = ft.big ? 'bold 10px monospace' : 'bold 8px monospace';
      ctx.textAlign = 'center';
      ctx.fillStyle = '#000000';
      ctx.fillText(ft.text, Math.round(ft.x) + 1, Math.round(ft.y) + 1);
      ctx.fillStyle = ft.color;
      ctx.fillText(ft.text, Math.round(ft.x), Math.round(ft.y));
    }
    ctx.globalAlpha = 1;
    ctx.restore();

    if (waveBannerTimer > 0) {
      const bw = 220;
      const bx = Math.round((viewW - bw) / 2);
      const by = Math.round(viewH * 0.24);
      ctx.fillStyle = 'rgba(14, 18, 16, 0.85)';
      ctx.fillRect(bx, by, bw, 22);
      ctx.strokeStyle = '#f1c40f';
      ctx.lineWidth = 1;
      ctx.strokeRect(bx, by, bw, 22);
      ctx.fillStyle = '#f1c40f';
      ctx.font = 'bold 9px monospace';
      ctx.textAlign = 'center';
      ctx.fillText(waveBannerText, Math.round(viewW / 2), by + 14);
    }

    ctx.fillStyle = 'rgba(12, 16, 12, 0.76)';
    ctx.fillRect(viewW - 156, viewH - 22, 150, 16);
    ctx.fillStyle = '#55efc4';
    ctx.font = 'bold 8px monospace';
    ctx.textAlign = 'right';
    ctx.fillText(`2D (${scale}x) • ${Math.round(fpsSmooth)} FPS`, viewW - 10, viewH - 11);
  }

  function onPointerDown(e) {
    if (!active) return;
    if (host?.isLocked && host.isLocked()) return;
    if (e.button === 2) {
      e.preventDefault();
      performDodgeRoll();
      return;
    }
    if (e.button !== 0) return;
    const rect = canvas.getBoundingClientRect();
    const clickWorldX = ((e.clientX - rect.left) / rect.width) * viewW + camX;
    const clickWorldY = ((e.clientY - rect.top) / rect.height) * viewH + camY;
    performHeroAttack(clickWorldX - hero.x, clickWorldY - (hero.y - 8));
  }

  function onContextMenu(e) {
    e.preventDefault();
  }

  if (canvas) {
    canvas.addEventListener('pointerdown', onPointerDown);
    canvas.addEventListener('contextmenu', onContextMenu);
  }

  return {
    enter() {
      if (!canvas) return;
      ctx = canvas.getContext('2d');
      preloadHeroSprites();

      if (!vfxLayer && pixelFX?.createBattleVFXLayer) {
        vfxLayer = pixelFX.createBattleVFXLayer(viewW, viewH);
      }
      resizeViewport();
      vfxLayer?.clear?.();

      monsters.length = 0;
      projectiles.length = 0;
      hazards.length = 0;
      lootDrops.length = 0;
      floatingTexts.length = 0;
      pendingSwings.length = 0;
      pendingEffects.length = 0;
      dodgeTrails.length = 0;
      artifactCooldowns[0] = 0;
      artifactCooldowns[1] = 0;
      artifactCooldowns[2] = 0;
      dodgeTrailAccum = 0;
      hudSyncAccum = 0;

      hero.x = SPAWN_POS.x;
      hero.y = SPAWN_POS.y;
      hero.facingX = 0;
      hero.facingY = -1;
      hero.walkPhase = 0;
      hero.knockVx = 0;
      hero.knockVy = 0;
      hero.attackCooldown = 0;
      hero.attackAnimTimer = 0;
      hero.invulnTimer = 0;
      hero.damageFlickerTimer = 0;
      hero.dodgeTimer = 0;
      hero.dodgeCooldown = 0;
      hero.postRollBuffTimer = 0;
      hero.comboStep = 0;
      hero.comboResetTimer = 0;
      hero.shotCounter = 0;
      stopPoisonEffect();
      stopHasteEffect();
      stopShieldEffect();

      const st = host?.getState?.();
      const buffs = st?.farmBuffs || {};
      if (buffs.pumpkinGuard) {
        hero.shieldHp = Math.max(hero.shieldHp, 3);
        hero.shieldTimer = Math.max(hero.shieldTimer, 18);
        spawnFloatingText(hero.x, hero.y - 30, '🎃 GIÁP BÍ NGÔ +3!', '#f39c12', true);
      }
      if (buffs.frostFocus && st) {
        st.souls = st.maxSouls || 100;
      }

      exitTriggered = false;
      exitUnlocked = false;
      battlefieldCleared = false;
      rewardChest = null;
      currentWaveIdx = 0;
      nextWaveDelay = 0;
      hitStopTimer = 0;
      shakeTimer = 0;

      camX = Math.max(0, Math.min(Math.max(0, MAP_W - viewW), hero.x - viewW / 2));
      camY = Math.max(0, Math.min(Math.max(0, MAP_H - viewH), hero.y - viewH / 2));

      active = true;
      spawnAmbientEnvironmentVFX();
      startWave(0);
      render();
    },
    exit() {
      active = false;
      exitTriggered = false;
      stopPoisonEffect();
      stopHasteEffect();
      stopShieldEffect();
      vfxLayer?.clear?.();
    },
    isActive: () => active,
    handleKeyDown(code) {
      if (!active || exitTriggered) return;
      if (code === 'KeyJ') {
        performHeroAttack(hero.facingX, hero.facingY);
      } else if (code === 'Space' || code === 'KeyK') {
        performDodgeRoll();
      } else if (code === 'Digit1') {
        useArtifact(0);
      } else if (code === 'Digit2') {
        useArtifact(1);
      } else if (code === 'Digit3') {
        useArtifact(2);
      } else if (code === 'KeyQ') {
        host?.togglePlayRanger?.();
        updateBattleHUD();
      } else if (code === 'KeyG') {
        host?.openBattleCharge?.();
      } else if (code === 'KeyE' && rewardChest && !rewardChest.opened) {
        if (Math.hypot(hero.x - rewardChest.x, hero.y - rewardChest.y) <= 44) {
          rewardChest.open(getCombatCtx());
        }
      }
    },
    useArtifact(slotIdx) {
      useArtifact(slotIdx);
    },
    triggerDodge() {
      performDodgeRoll();
    },
    resize() {
      if (!active) return;
      resizeViewport();
      render();
    },
    tick(dt) {
      if (!active) return;
      update(dt);
      render();
    },
    getHeroScreenNorm() {
      const sx = (hero.x - camX) / Math.max(1, viewW);
      const sy = (hero.y - 16 - camY) / Math.max(1, viewH);
      return {
        x: Math.max(0.1, Math.min(0.9, sx)),
        y: Math.max(0.1, Math.min(0.9, sy))
      };
    },
    dispose() {
      active = false;
      stopPoisonEffect();
      stopHasteEffect();
      stopShieldEffect();
      vfxLayer?.clear?.();
      if (canvas) {
        canvas.removeEventListener('pointerdown', onPointerDown);
        canvas.removeEventListener('contextmenu', onContextMenu);
      }
    }
  };
}
