import * as THREE from 'three';
import { MODEL_ASSET_PATHS, MODEL_ASSET_FALLBACKS } from '../data/assets.js';

function configurePixelTexture(tex, repeatX, repeatY) {
  tex.magFilter = THREE.NearestFilter;
  tex.minFilter = THREE.NearestFilter;
  tex.generateMipmaps = false;
  if ('colorSpace' in tex && THREE.SRGBColorSpace) {
    tex.colorSpace = THREE.SRGBColorSpace;
  }
  if (repeatX && repeatY) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeatX, repeatY);
  }
  tex.needsUpdate = true;
  return tex;
}

function canvasToPixelTexture(canvas, repeatX, repeatY) {
  const ctx = canvas.getContext('2d');
  const w = canvas.width;
  const h = canvas.height;
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = new Uint8Array(imgData.data.buffer.slice(0));
  const tex = new THREE.DataTexture(data, w, h, THREE.RGBAFormat, THREE.UnsignedByteType);
  tex.flipY = true;
  return configurePixelTexture(tex, repeatX, repeatY);
}

function loadSingleImage(url) {
  return new Promise((resolve, reject) => {
    const img = new Image();
    if (!url.startsWith('data:')) {
      img.crossOrigin = 'anonymous';
    }
    img.onload = () => resolve(img);
    img.onerror = (err) => reject(err);
    img.src = url;
  });
}

function removeBorderWhiteBackground(ctx, w, h) {
  const imgData = ctx.getImageData(0, 0, w, h);
  const data = imgData.data;
  const visited = new Uint8Array(w * h);
  const queue = [];

  function isBgLike(idx) {
    const r = data[idx];
    const g = data[idx + 1];
    const b = data[idx + 2];
    const a = data[idx + 3];
    if (a === 0) return true;
    const maxC = Math.max(r, g, b);
    const minC = Math.min(r, g, b);
    return r >= 220 && g >= 224 && b >= 220 && maxC - minC <= 28;
  }

  function pushIfCandidate(x, y) {
    if (x < 0 || x >= w || y < 0 || y >= h) return;
    const p = y * w + x;
    if (visited[p]) return;
    const idx = p * 4;
    if (isBgLike(idx)) {
      visited[p] = 1;
      queue.push(p);
    }
  }

  for (let x = 0; x < w; x++) {
    pushIfCandidate(x, 0);
    pushIfCandidate(x, h - 1);
  }
  for (let y = 0; y < h; y++) {
    pushIfCandidate(0, y);
    pushIfCandidate(w - 1, y);
  }

  let head = 0;
  while (head < queue.length) {
    const p = queue[head++];
    const idx = p * 4;
    data[idx + 3] = 0;
    const x = p % w;
    const y = (p / w) | 0;
    pushIfCandidate(x + 1, y);
    pushIfCandidate(x - 1, y);
    pushIfCandidate(x, y + 1);
    pushIfCandidate(x, y - 1);
  }

  for (let y = 0; y < h; y++) {
    for (let x = 0; x < w; x++) {
      const p = y * w + x;
      const idx = p * 4;
      if (data[idx + 3] === 0) continue;
      const r = data[idx];
      const g = data[idx + 1];
      const b = data[idx + 2];
      if (r > 232 && g > 235 && b > 232) {
        const hasTransNeighbor =
          (x > 0 && data[(p - 1) * 4 + 3] === 0) ||
          (x < w - 1 && data[(p + 1) * 4 + 3] === 0) ||
          (y > 0 && data[(p - w) * 4 + 3] === 0) ||
          (y < h - 1 && data[(p + w) * 4 + 3] === 0);
        if (hasTransNeighbor) {
          data[idx + 3] = 0;
        }
      }
    }
  }

  ctx.putImageData(imgData, 0, 0);
}

function normalizeSpriteBottom(srcCanvas, removeBakedShadow) {
  const w = srcCanvas.width;
  const h = srcCanvas.height;
  const sctx = srcCanvas.getContext('2d');
  const imgData = sctx.getImageData(0, 0, w, h);
  const d = imgData.data;

  if (removeBakedShadow) {
    for (let y = Math.floor(h * 0.78); y < h; y++) {
      for (let x = 0; x < w; x++) {
        const idx = (y * w + x) * 4;
        const r = d[idx];
        const g = d[idx + 1];
        const b = d[idx + 2];
        const a = d[idx + 3];
        if (a > 0 && r <= 12 && g <= 12 && b <= 12) {
          d[idx + 3] = Math.min(a, 95);
        }
      }
    }
    sctx.putImageData(imgData, 0, 0);
  }

  let maxY = h - 1;
  let found = false;
  for (let y = h - 1; y >= 0; y--) {
    for (let x = 0; x < w; x++) {
      const a = d[(y * w + x) * 4 + 3];
      if (a > 30) {
        maxY = y;
        found = true;
        break;
      }
    }
    if (found) break;
  }

  const out = document.createElement('canvas');
  out.width = w;
  out.height = h;
  const octx = out.getContext('2d');
  octx.imageSmoothingEnabled = false;
  const shiftDown = h - 2 - maxY;
  octx.drawImage(srcCanvas, 0, shiftDown);
  return out;
}

async function loadModelSprite(key, opts = {}) {
  const isFileProtocol = window.location.protocol === 'file:';
  const primaryPath = MODEL_ASSET_PATHS[key] || `/Model/${key}.png`;
  const fallbackData = MODEL_ASSET_FALLBACKS[key];

  const rawCanvas = document.createElement('canvas');
  let loadedFrom = primaryPath;

  async function drawAndVerify(srcUrl) {
    const img = await loadSingleImage(srcUrl);
    rawCanvas.width = img.naturalWidth || img.width;
    rawCanvas.height = img.naturalHeight || img.height;
    const ctx = rawCanvas.getContext('2d', { willReadFrequently: true });
    ctx.imageSmoothingEnabled = false;
    ctx.clearRect(0, 0, rawCanvas.width, rawCanvas.height);
    ctx.drawImage(img, 0, 0);
    ctx.getImageData(0, 0, 1, 1);
    return ctx;
  }

  let ctx;
  if (!isFileProtocol) {
    try {
      ctx = await drawAndVerify(primaryPath);
    } catch (e) {
      if (fallbackData) {
        ctx = await drawAndVerify(fallbackData);
        loadedFrom = `${primaryPath} (fallback)`;
      } else {
        throw e;
      }
    }
  } else if (fallbackData) {
    ctx = await drawAndVerify(fallbackData);
    loadedFrom = `${primaryPath} (embedded)`;
  } else {
    ctx = await drawAndVerify(primaryPath);
  }

  if (opts.removeWhiteBg) {
    removeBorderWhiteBackground(ctx, rawCanvas.width, rawCanvas.height);
  }

  const finalCanvas = normalizeSpriteBottom(rawCanvas, Boolean(opts.softenShadow));
  const texture = configurePixelTexture(new THREE.CanvasTexture(finalCanvas));
  return {
    key,
    source: loadedFrom,
    width: finalCanvas.width,
    height: finalCanvas.height,
    texture,
    dataUrl: finalCanvas.toDataURL('image/png')
  };
}

function hash2D(x, y, seed) {
  let n = Math.imul(x * 374761393 + y * 668265263 + seed * 1442695041, 1274126177);
  n = (n ^ (n >>> 13)) >>> 0;
  return (n % 1000) / 1000;
}

function makePixelCanvas(w, h, drawFn) {
  const c = document.createElement('canvas');
  c.width = w;
  c.height = h;
  const ctx = c.getContext('2d');
  ctx.imageSmoothingEnabled = false;
  drawFn(ctx, w, h);
  return c;
}

function createProceduralTextures() {
  const grassCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    const palette = ['#5c9c38', '#64a63d', '#549132', '#6db344', '#4c852c'];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const r = hash2D(x, y, 11);
        ctx.fillStyle = palette[Math.floor(r * palette.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < 18; i++) {
      const gx = Math.floor(hash2D(i, 3, 21) * 30) + 1;
      const gy = Math.floor(hash2D(i, 7, 29) * 30) + 1;
      ctx.fillStyle = '#7ec850';
      ctx.fillRect(gx, gy, 1, 2);
      if (i % 6 === 0) {
        ctx.fillStyle = i % 12 === 0 ? '#ffeaa7' : '#ffffff';
        ctx.fillRect(gx + 1, gy, 1, 1);
      }
    }
  });

  const pathCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    const palette = ['#b68954', '#c2955f', '#a87c49', '#cca06a', '#996e3e'];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const r = hash2D(x, y, 42);
        ctx.fillStyle = palette[Math.floor(r * palette.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
    for (let i = 0; i < 10; i++) {
      const px = Math.floor(hash2D(i, 1, 77) * 28) + 2;
      const py = Math.floor(hash2D(i, 2, 88) * 28) + 2;
      ctx.fillStyle = '#8c6238';
      ctx.fillRect(px, py, 2, 2);
      ctx.fillStyle = '#d9b382';
      ctx.fillRect(px, py, 1, 1);
    }
  });

  const soilDryCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      const furrow = y % 4;
      for (let x = 0; x < w; x++) {
        const n = hash2D(x, y, 99);
        if (furrow === 0) ctx.fillStyle = '#3b210e';
        else if (furrow === 1) ctx.fillStyle = n > 0.5 ? '#5c361a' : '#533016';
        else if (furrow === 2) ctx.fillStyle = n > 0.5 ? '#6b4020' : '#61391c';
        else ctx.fillStyle = '#472812';
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const soilPestCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    ctx.drawImage(soilDryCanvas, 0, 0);
    ctx.fillStyle = 'rgba(180, 40, 60, 0.28)';
    ctx.fillRect(0, 0, w, h);
  });

  const woodCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      const plankRow = Math.floor(y / 8);
      const isSeam = y % 8 === 0;
      for (let x = 0; x < w; x++) {
        const isVertSeam = (x + plankRow * 13) % 16 === 0;
        if (isSeam || isVertSeam) {
          ctx.fillStyle = '#4a2c14';
        } else {
          const r = hash2D(x, y, 131);
          ctx.fillStyle = r < 0.33 ? '#8c582e' : r < 0.7 ? '#9c6436' : '#7d4d27';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const roofCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      const row = Math.floor(y / 6);
      const seamY = y % 6 === 5;
      for (let x = 0; x < w; x++) {
        const seamX = (x + (row % 2) * 4) % 8 === 0;
        if (seamY) ctx.fillStyle = '#6e1e16';
        else if (seamX) ctx.fillStyle = '#85271d';
        else {
          const r = hash2D(x, y, 205);
          ctx.fillStyle = r < 0.45 ? '#b83b2b' : r < 0.8 ? '#c94634' : '#a33224';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const stoneCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    const cols = ['#57606f', '#636e72', '#4b525e', '#747d8c', '#3d4450'];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const edge = y % 8 === 0 || (x + Math.floor(y / 8) * 5) % 10 === 0;
        if (edge) {
          ctx.fillStyle = '#2f3542';
        } else {
          ctx.fillStyle = cols[Math.floor(hash2D(x, y, 303) * cols.length)];
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const awningCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const stripe = Math.floor(x / 4) % 2 === 0;
        const shade = y > 26 ? -20 : 0;
        if (stripe) {
          ctx.fillStyle = shade < 0 ? '#c0392b' : '#e74c3c';
        } else {
          ctx.fillStyle = shade < 0 ? '#dfd2b5' : '#f8efd4';
        }
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  const waterCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        const r = hash2D(x, y, 509);
        ctx.fillStyle = r < 0.5 ? '#2980b9' : r < 0.85 ? '#3498db' : '#5dade2';
        ctx.fillRect(x, y, 1, 1);
      }
    }
    ctx.fillStyle = '#a9cce3';
    ctx.fillRect(4, 6, 5, 1);
    ctx.fillRect(18, 15, 6, 1);
    ctx.fillRect(9, 25, 4, 1);
  });

  const foliageCanvas = makePixelCanvas(32, 32, (ctx, w, h) => {
    const cols = ['#2d6a2e', '#388039', '#459946', '#245725', '#52ad53'];
    for (let y = 0; y < h; y++) {
      for (let x = 0; x < w; x++) {
        ctx.fillStyle = cols[Math.floor(hash2D(x, y, 613) * cols.length)];
        ctx.fillRect(x, y, 1, 1);
      }
    }
  });

  return {
    grass: canvasToPixelTexture(grassCanvas, 26, 26),
    grassSmall: canvasToPixelTexture(grassCanvas, 4, 4),
    dirtPath: canvasToPixelTexture(pathCanvas, 8, 8),
    soilDry: canvasToPixelTexture(soilDryCanvas, 1, 1),
    soilPest: canvasToPixelTexture(soilPestCanvas, 1, 1),
    wood: canvasToPixelTexture(woodCanvas, 2, 2),
    roof: canvasToPixelTexture(roofCanvas, 3, 2),
    stone: canvasToPixelTexture(stoneCanvas, 3, 3),
    awning: canvasToPixelTexture(awningCanvas, 2, 1),
    water: canvasToPixelTexture(waterCanvas, 4, 4),
    foliage: canvasToPixelTexture(foliageCanvas, 2, 2)
  };
}

function createEntityBillboards() {
  function drawGrid(grid, palette, scale = 3) {
    const h = grid.length;
    const w = grid[0].length;
    const c = makePixelCanvas(w * scale, h * scale, (ctx) => {
      for (let y = 0; y < h; y++) {
        const row = grid[y];
        for (let x = 0; x < w; x++) {
          const ch = row[x];
          if (ch !== '.' && palette[ch]) {
            ctx.fillStyle = palette[ch];
            ctx.fillRect(x * scale, y * scale, scale, scale);
          }
        }
      }
    });
    return canvasToPixelTexture(c);
  }

  const lemonSlime = drawGrid(
    [
      '......GGGG......',
      '.....GggggG.....',
      '....YYYYYYYY....',
      '..YYYYyyyyYYYY..',
      '.YYYyyyyyyyyYYY.',
      '.YYKWRyyyyKWRYY.',
      '.YYKKyyyyyyKKYY.',
      'YYYYyRRRRRRyYYYY',
      'YYYYyyyyyyyyYYYY',
      '.YYYYYYYYYYYYYY.',
      '..DDDDDDDDDDDD..'
    ],
    {
      G: '#1e8449',
      g: '#2ecc71',
      Y: '#f1c40f',
      y: '#fff275',
      K: '#1e272e',
      W: '#ffffff',
      R: '#e74c3c',
      D: '#b7950b'
    },
    4
  );

  const bombMelon = drawGrid(
    [
      '.......OO.......',
      '......OYYO......',
      '......KKKK......',
      '....GGGGGGGG....',
      '..GGdgGGGGdgGG..',
      '.GGdggGGGGdggGG.',
      '.GGKWGGGGGGKWGG.',
      '.GGKKGGGGGGKKGG.',
      '.GGGGRRRRRRGGGG.',
      '..GGdGGGGGGdGG..',
      '...GGGGGGGGGG...',
      '....DDDDDDDD....'
    ],
    {
      O: '#e67e22',
      Y: '#f1c40f',
      K: '#1e272e',
      G: '#27ae60',
      d: '#145a32',
      g: '#58d68d',
      W: '#ffffff',
      R: '#ff5252',
      D: '#0e3d22'
    },
    4
  );

  const pumpkinBoss = drawGrid(
    [
      '.....YYYYYY.....',
      '.....YGYGYY.....',
      '......gggg......',
      '...OOOOOOOOOO...',
      '..OOoOOOOOOoOO..',
      '.OOoKYYOOYYKoOO.',
      '.OOoKKYOOYKKoOO.',
      '.OOOOoOOOOoOOOO.',
      '.OOOKKOOOOOKKOO.',
      '..OOKKKKKKKKOO..',
      '...OOoOOOOoOO...',
      '....DDDDDDDD....'
    ],
    {
      Y: '#f1c40f',
      G: '#e74c3c',
      g: '#27ae60',
      O: '#e67e22',
      o: '#d35400',
      K: '#1a1008',
      D: '#6e2c00'
    },
    5
  );

  const shibaPet = drawGrid(
    [
      '..OO......OO....',
      '.OwwO....OwwO...',
      '.OOOOOOOOOOOO...',
      '.OOKWOOOOOKWOO..',
      '.OOKKwwwwwKKOO..',
      '..OOwwKKKwwOO..O',
      '...OwwwwwwwO..OO',
      '...OOOOOOOOOOOO.',
      '...OO.OO..OO.OO.',
      '...ww.ww..ww.ww.'
    ],
    {
      O: '#e67e22',
      w: '#fdf6e3',
      K: '#1e272e',
      W: '#ffffff'
    },
    4
  );

  return { lemonSlime, bombMelon, pumpkinBoss, shibaPet };
}

export function createWorldTextures() {
  const bundle = {
    modelSprites: {},
    worldTex: null,
    entityTex: null,

    async initAll() {
      const keys = [
        'south',
        'south 2',
        'south-east',
        'east',
        'north-east',
        'north',
        'north-west',
        'west',
        'south-west',
        'image'
      ];

      const results = await Promise.all(
        keys.map((k) =>
          loadModelSprite(k, {
            removeWhiteBg: k === 'image',
            softenShadow: k !== 'image'
          })
        )
      );

      results.forEach((item) => {
        bundle.modelSprites[item.key] = item;
      });

      bundle.worldTex = createProceduralTextures();
      bundle.entityTex = createEntityBillboards();
      return bundle;
    },

    dispose() {
      Object.values(bundle.modelSprites).forEach((s) => s?.texture?.dispose?.());
      if (bundle.worldTex) Object.values(bundle.worldTex).forEach((t) => t?.dispose?.());
      if (bundle.entityTex) Object.values(bundle.entityTex).forEach((t) => t?.dispose?.());
    }
  };

  return bundle;
}
