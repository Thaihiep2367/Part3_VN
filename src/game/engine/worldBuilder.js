import * as THREE from 'three';
import { CROP_DEFS } from '../data/gameData.js';

function enableShadow(mesh, cast = true, receive = true) {
  mesh.castShadow = cast;
  mesh.receiveShadow = receive;
  return mesh;
}

export function createWorldBuilder() {
  const builder = {
    colliders: [],
    swayingTrees: [],
    torchLights: [],
    lanternLights: [],
    windowMeshes: [],
    smokeParticles: [],
    waterMeshes: [],
    portalMesh: null,
    innerPortalMesh: null,
    gameLabCrystal: null,
    groundMesh: null,
    mats: null,
    plotObjects: [],
    scarecrowGroup: null,

    getGroundHeight(x, z) {
      if (x >= -11.35 && x <= -8.65 && z >= 8.3 && z <= 15.7) {
        const t = (z - 8.3) / (15.7 - 8.3);
        return Math.sin(t * Math.PI) * 0.68 + 0.08;
      }
      if (x >= 8.2 && x <= 16.8 && z >= -15.8 && z <= -8.8) {
        return 0.35;
      }
      if (x >= 8.2 && x <= 14.5 && z > -8.8 && z <= -6.8) {
        const t = (-6.8 - z) / 2.0;
        return Math.max(0, Math.min(1, t)) * 0.35;
      }
      return 0;
    },

    isBlocked(x, z, radius = 0.48) {
      if (x < -23.5 || x > 23.5 || z < -22.5 || z > 22.5) return true;

      const onBridge = x >= -11.25 && x <= -8.75 && z >= 8.2 && z <= 15.8;
      if (!onBridge) {
        const dxPond = (x - -10.0) / 5.6;
        const dzPond = (z - 12.0) / 3.4;
        if (dxPond * dxPond + dzPond * dzPond < 0.96) {
          return true;
        }
      }

      for (let i = 0; i < builder.colliders.length; i++) {
        const c = builder.colliders[i];
        if (c.box) {
          if (
            x + radius > c.minX &&
            x - radius < c.maxX &&
            z + radius > c.minZ &&
            z - radius < c.maxZ
          ) {
            return true;
          }
        } else {
          const dx = x - c.x;
          const dz = z - c.z;
          const minD = c.r + radius;
          if (dx * dx + dz * dz < minD * minD) {
            return true;
          }
        }
      }
      return false;
    },

    build(scene, texBundle) {
      builder.colliders = [];
      builder.swayingTrees = [];
      builder.torchLights = [];
      builder.lanternLights = [];
      builder.windowMeshes = [];
      builder.smokeParticles = [];
      builder.waterMeshes = [];
      builder.plotObjects = [];

      const wt = texBundle.worldTex;

      const mats = {
        grass: new THREE.MeshStandardMaterial({ map: wt.grass, roughness: 0.92 }),
        path: new THREE.MeshStandardMaterial({ map: wt.dirtPath, roughness: 0.95 }),
        wood: new THREE.MeshStandardMaterial({ map: wt.wood, roughness: 0.85 }),
        roof: new THREE.MeshStandardMaterial({ map: wt.roof, roughness: 0.8 }),
        stone: new THREE.MeshStandardMaterial({ map: wt.stone, roughness: 0.9 }),
        awning: new THREE.MeshStandardMaterial({ map: wt.awning, roughness: 0.75, side: THREE.DoubleSide }),
        foliage: new THREE.MeshStandardMaterial({ map: wt.foliage, roughness: 0.88 }),
        soilDry: new THREE.MeshStandardMaterial({ map: wt.soilDry, roughness: 0.96 }),
        soilPest: new THREE.MeshStandardMaterial({ map: wt.soilPest, roughness: 0.92 }),
        water: new THREE.MeshStandardMaterial({
          map: wt.water,
          roughness: 0.2,
          metalness: 0.1,
          transparent: true,
          opacity: 0.88
        }),
        cliff: new THREE.MeshStandardMaterial({ color: 0x5d4037, roughness: 0.95 }),
        darkWood: new THREE.MeshStandardMaterial({ color: 0x4a2c14, roughness: 0.9 }),
        creamWall: new THREE.MeshStandardMaterial({ color: 0xf3e5ab, roughness: 0.88 })
      };
      builder.mats = mats;

      const seaGeo = new THREE.PlaneGeometry(150, 150);
      const seaMat = new THREE.MeshStandardMaterial({
        color: 0x1b6ca8,
        roughness: 0.25,
        metalness: 0.15
      });
      const sea = new THREE.Mesh(seaGeo, seaMat);
      sea.rotation.x = -Math.PI / 2;
      sea.position.y = -0.72;
      scene.add(sea);
      builder.waterMeshes.push(sea);

      const islandBase = enableShadow(
        new THREE.Mesh(new THREE.BoxGeometry(50, 1.4, 48), mats.cliff),
        false,
        true
      );
      islandBase.position.set(0, -0.71, 0);
      scene.add(islandBase);

      const grassTop = enableShadow(
        new THREE.Mesh(new THREE.PlaneGeometry(50, 48), mats.grass),
        false,
        true
      );
      grassTop.rotation.x = -Math.PI / 2;
      grassTop.position.y = 0;
      grassTop.name = 'ground';
      scene.add(grassTop);
      builder.groundMesh = grassTop;

      const addPath = (x, z, w, d, rotY = 0) => {
        const p = enableShadow(
          new THREE.Mesh(new THREE.BoxGeometry(w, 0.04, d), mats.path),
          false,
          true
        );
        p.position.set(x, 0.01, z);
        p.rotation.y = rotY;
        scene.add(p);
      };
      addPath(-2.5, 2.2, 19, 2.6);
      addPath(-6.2, -3.2, 2.6, 10.5, 0.35);
      addPath(-10.0, 5.5, 2.4, 6.2);
      addPath(5.8, -3.5, 2.6, 11.5, -0.58);

      const plaza = enableShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(3.4, 3.5, 0.05, 16), mats.path),
        false,
        true
      );
      plaza.position.set(-1.5, 0.015, 1.2);
      scene.add(plaza);

      builder.buildGameLabShrine(scene, -2.2, 0.2, mats);
      builder.buildFarmhouse(scene, -9.5, -9.5, mats);
      builder.buildFarmPlots(scene, mats);
      builder.buildScarecrow(scene, 1.3, 4.8, mats);
      builder.buildMarketStall(scene, -12.5, 2.2, mats);
      builder.buildPondAndBridge(scene, -10.0, 12.0, mats);
      builder.buildDungeonCave(scene, 12.5, -12.2, mats);
      builder.populateNatureAndProps(scene, mats);

      return builder;
    },

    buildGameLabShrine(scene, gx, gz, mats) {
      const g = new THREE.Group();
      g.position.set(gx, 0, gz);

      const pedBase = enableShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.95, 1.15, 0.32, 8), mats.stone)
      );
      pedBase.position.y = 0.16;
      g.add(pedBase);

      const pillar = enableShadow(
        new THREE.Mesh(new THREE.BoxGeometry(0.9, 1.05, 0.9), mats.darkWood)
      );
      pillar.position.y = 0.84;
      g.add(pillar);

      const board = enableShadow(
        new THREE.Mesh(
          new THREE.BoxGeometry(1.35, 0.85, 0.16),
          new THREE.MeshStandardMaterial({ color: 0x1e3799, emissive: 0x0c2461, roughness: 0.35 })
        )
      );
      board.position.set(0, 1.45, 0);
      g.add(board);

      const crystal = new THREE.Mesh(
        new THREE.OctahedronGeometry(0.36, 0),
        new THREE.MeshStandardMaterial({
          color: 0xf1c40f,
          emissive: 0xd35400,
          emissiveIntensity: 0.7,
          roughness: 0.2,
          metalness: 0.35
        })
      );
      crystal.position.y = 2.15;
      g.add(crystal);
      builder.gameLabCrystal = crystal;

      const glow = new THREE.PointLight(0x55efc4, 0.85, 7);
      glow.position.set(0, 2.1, 0);
      g.add(glow);

      scene.add(g);
      builder.colliders.push({ x: gx, z: gz, r: 0.72, label: 'GameLab' });
    },

    buildFarmhouse(scene, hx, hz, mats) {
      const g = new THREE.Group();
      g.position.set(hx, 0, hz);

      const found = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(7.2, 0.45, 5.8), mats.stone));
      found.position.y = 0.225;
      g.add(found);

      const walls = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(6.6, 3.2, 5.2), mats.creamWall));
      walls.position.y = 2.05;
      g.add(walls);

      [[-3.3, -2.6], [3.3, -2.6], [-3.3, 2.6], [3.3, 2.6]].forEach(([bx, bz]) => {
        const beam = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 3.3, 0.32), mats.darkWood));
        beam.position.set(bx, 2.05, bz);
        g.add(beam);
      });

      const roofLeft = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 6.2), mats.roof));
      roofLeft.position.set(-1.85, 4.55, 0);
      roofLeft.rotation.z = Math.PI / 5.2;
      g.add(roofLeft);

      const roofRight = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.28, 6.2), mats.roof));
      roofRight.position.set(1.85, 4.55, 0);
      roofRight.rotation.z = -Math.PI / 5.2;
      g.add(roofRight);

      const ridge = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.5, 0.45, 6.3), mats.darkWood));
      ridge.position.set(0, 5.72, 0);
      g.add(ridge);

      const chimney = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.95, 2.6, 0.95), mats.stone));
      chimney.position.set(2.1, 5.3, -1.2);
      g.add(chimney);

      for (let i = 0; i < 6; i++) {
        const puff = new THREE.Mesh(
          new THREE.SphereGeometry(0.28 + i * 0.05, 8, 8),
          new THREE.MeshBasicMaterial({ color: 0xf1f2f6, transparent: true, opacity: 0.45 })
        );
        puff.position.set(hx + 2.1, 6.7 + i * 0.55, hz - 1.2);
        puff.userData = { baseX: hx + 2.1, baseZ: hz - 1.2, offset: i * 0.17 };
        scene.add(puff);
        builder.smokeParticles.push(puff);
      }

      const door = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(1.25, 2.2, 0.18), mats.wood));
      door.position.set(0, 1.55, 2.62);
      g.add(door);

      const porchStep = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.3, 1.2), mats.wood));
      porchStep.position.set(0, 0.15, 3.25);
      g.add(porchStep);

      const winMat = new THREE.MeshStandardMaterial({
        color: 0xffeaa7,
        emissive: 0xf39c12,
        emissiveIntensity: 0.35
      });
      builder.windowMeshes.push(winMat);

      [-1.9, 1.9].forEach((wx) => {
        const win = new THREE.Mesh(new THREE.BoxGeometry(1.05, 1.05, 0.16), winMat);
        win.position.set(wx, 2.2, 2.6);
        g.add(win);
      });

      scene.add(g);
      builder.colliders.push({
        box: true,
        minX: hx - 3.6,
        maxX: hx + 3.6,
        minZ: hz - 3.0,
        maxZ: hz + 2.9
      });
    },

    buildFarmPlots(scene, mats) {
      const startX = 3.2;
      const startZ = 1.8;
      const gapX = 2.45;
      const gapZ = 2.45;

      const starterStates = [
        { crop: 'carrot', progress: 1.0, pest: false },
        { crop: 'tomato', progress: 0.65, pest: true },
        { crop: 'pumpkin', progress: 1.0, pest: false },
        { crop: 'watermelon', progress: 0.55, pest: false },
        { crop: 'potato', progress: 0.8, pest: false },
        { crop: 'carrot', progress: 0.35, pest: false },
        { crop: null, progress: 0, pest: false },
        { crop: null, progress: 0, pest: false },
        { crop: 'tomato', progress: 1.0, pest: false },
        { crop: null, progress: 0, pest: false },
        { crop: null, progress: 0, pest: false },
        { crop: null, progress: 0, pest: false }
      ];

      for (let idx = 0; idx < 12; idx++) {
        const col = idx % 4;
        const row = Math.floor(idx / 4);
        const px = startX + col * gapX;
        const pz = startZ + row * gapZ;

        const group = new THREE.Group();
        group.position.set(px, 0, pz);

        const border = enableShadow(
          new THREE.Mesh(new THREE.BoxGeometry(2.05, 0.22, 2.05), mats.darkWood),
          true,
          true
        );
        border.position.y = 0.11;
        group.add(border);

        const soilMesh = enableShadow(
          new THREE.Mesh(new THREE.BoxGeometry(1.82, 0.25, 1.82), mats.soilDry),
          false,
          true
        );
        soilMesh.position.y = 0.125;
        soilMesh.userData = { plotIndex: idx };
        group.add(soilMesh);

        const ringGeo = new THREE.RingGeometry(0.88, 1.02, 24);
        const ringMat = new THREE.MeshBasicMaterial({
          color: 0xf1c40f,
          side: THREE.DoubleSide,
          transparent: true,
          opacity: 0.0
        });
        const ring = new THREE.Mesh(ringGeo, ringMat);
        ring.rotation.x = -Math.PI / 2;
        ring.position.y = 0.27;
        group.add(ring);

        const cropHolder = new THREE.Group();
        cropHolder.position.y = 0.25;
        group.add(cropHolder);

        scene.add(group);

        const init = starterStates[idx];
        const def = init.crop ? CROP_DEFS[init.crop] : null;
        const plotData = {
          index: idx,
          x: px,
          z: pz,
          group,
          soilMesh,
          ring,
          ringMat,
          cropHolder,
          crop: init.crop,
          elapsed: def ? init.progress * def.growSec : 0,
          growSec: def ? def.growSec : 0,
          pest: init.pest,
          visualStage: -1
        };

        builder.plotObjects.push(plotData);
        builder.rebuildPlotCropMesh(plotData);
      }

      const fencePosts = [
        [1.6, 0.1, 9.8, 0.1],
        [12.1, 0.1, 12.1, 8.5],
        [1.6, 8.5, 12.1, 8.5]
      ];
      fencePosts.forEach(([x1, z1, x2, z2]) => {
        builder.addFenceSegment(scene, x1, z1, x2, z2, mats.wood);
      });
    },

    rebuildPlotCropMesh(plot) {
      while (plot.cropHolder.children.length > 0) {
        plot.cropHolder.remove(plot.cropHolder.children[0]);
      }

      plot.soilMesh.material = plot.pest ? builder.mats.soilPest : builder.mats.soilDry;

      if (!plot.crop) {
        plot.visualStage = 0;
        plot.ringMat.opacity = 0;
        return;
      }

      const ratio = Math.min(1, plot.elapsed / Math.max(1, plot.growSec));
      const stage = ratio >= 1 ? 3 : ratio >= 0.45 ? 2 : 1;
      plot.visualStage = stage + (plot.pest ? 10 : 0);

      const leafMat = new THREE.MeshStandardMaterial({ color: 0x2ecc71, roughness: 0.8 });
      const darkLeafMat = new THREE.MeshStandardMaterial({ color: 0x1e8449, roughness: 0.85 });

      if (stage === 1) {
        [[-0.35, -0.3], [0.35, -0.25], [0, 0.32]].forEach(([sx, sz]) => {
          const stem = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.1, 0.28, 0.1), leafMat));
          stem.position.set(sx, 0.14, sz);
          plot.cropHolder.add(stem);

          const leaf = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.32, 0.08, 0.14), leafMat));
          leaf.position.set(sx, 0.28, sz);
          leaf.rotation.y = sx * 2;
          plot.cropHolder.add(leaf);
        });
      } else if (stage === 2) {
        const bush = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.45, 0), darkLeafMat));
        bush.position.set(0, 0.36, 0);
        plot.cropHolder.add(bush);
        const top = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.32, 0), leafMat));
        top.position.set(0.15, 0.58, -0.1);
        plot.cropHolder.add(top);
      } else {
        const def = CROP_DEFS[plot.crop];
        const fruitMat = new THREE.MeshStandardMaterial({ color: def.color, roughness: 0.55 });

        if (plot.crop === 'carrot') {
          [[-0.32, -0.22], [0.34, -0.18], [0.0, 0.3]].forEach(([cx, cz]) => {
            const root = enableShadow(new THREE.Mesh(new THREE.ConeGeometry(0.22, 0.55, 7), fruitMat));
            root.rotation.x = Math.PI;
            root.position.set(cx, 0.2, cz);
            plot.cropHolder.add(root);
            const greens = enableShadow(new THREE.Mesh(new THREE.ConeGeometry(0.2, 0.42, 6), leafMat));
            greens.position.set(cx, 0.55, cz);
            plot.cropHolder.add(greens);
          });
        } else if (plot.crop === 'tomato') {
          const bush = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.5, 0), darkLeafMat));
          bush.position.set(0, 0.42, 0);
          plot.cropHolder.add(bush);
          [[-0.32, 0.38, 0.25], [0.32, 0.45, 0.2], [0.05, 0.65, -0.26], [-0.2, 0.58, -0.22]].forEach(([tx, ty, tz]) => {
            const tom = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.18, 10, 10), fruitMat));
            tom.position.set(tx, ty, tz);
            plot.cropHolder.add(tom);
          });
        } else if (plot.crop === 'potato') {
          const foliage = enableShadow(new THREE.Mesh(new THREE.ConeGeometry(0.42, 0.5, 7), darkLeafMat));
          foliage.position.set(0, 0.35, -0.1);
          plot.cropHolder.add(foliage);
          [[-0.32, 0.16, 0.26], [0.28, 0.18, 0.22], [0.02, 0.15, 0.38]].forEach(([px, py, pz]) => {
            const pot = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.22, 8, 8), fruitMat));
            pot.scale.set(1.25, 0.85, 1.0);
            pot.position.set(px, py, pz);
            plot.cropHolder.add(pot);
          });
        } else if (plot.crop === 'watermelon') {
          const melon = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.52, 12, 12), fruitMat));
          melon.scale.set(1.2, 0.95, 1.0);
          melon.position.set(0, 0.46, 0);
          plot.cropHolder.add(melon);
          const stripe = new THREE.Mesh(new THREE.TorusGeometry(0.49, 0.04, 6, 16), darkLeafMat);
          stripe.position.set(0, 0.46, 0);
          plot.cropHolder.add(stripe);
        } else if (plot.crop === 'pumpkin') {
          const pump = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.56, 12, 10), fruitMat));
          pump.scale.set(1.18, 0.88, 1.18);
          pump.position.set(0, 0.46, 0);
          plot.cropHolder.add(pump);
          const stem = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.07, 0.11, 0.28, 6), darkLeafMat));
          stem.position.set(0, 0.95, 0);
          stem.rotation.z = 0.2;
          plot.cropHolder.add(stem);
        } else if (plot.crop === 'dragon_fruit') {
          const crystalMat = new THREE.MeshStandardMaterial({
            color: 0xff4757,
            emissive: 0x8b1a2b,
            emissiveIntensity: 0.45,
            roughness: 0.35
          });
          const mainGem = enableShadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.46, 0), crystalMat));
          mainGem.scale.set(1.0, 1.35, 1.0);
          mainGem.position.set(0, 0.56, 0);
          plot.cropHolder.add(mainGem);

          const crown = enableShadow(new THREE.Mesh(new THREE.ConeGeometry(0.28, 0.36, 5), leafMat));
          crown.position.set(0, 1.16, 0);
          plot.cropHolder.add(crown);

          [[-0.38, -0.22], [0.36, 0.24]].forEach(([bx, bz]) => {
            const bud = enableShadow(new THREE.Mesh(new THREE.OctahedronGeometry(0.2, 0), crystalMat));
            bud.position.set(bx, 0.28, bz);
            plot.cropHolder.add(bud);
          });
        } else if (plot.crop === 'frost_berry') {
          const bush = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(0.46, 0), darkLeafMat));
          bush.position.set(0, 0.38, 0);
          plot.cropHolder.add(bush);

          const frostMat = new THREE.MeshStandardMaterial({
            color: 0x48dbfb,
            emissive: 0x0984e3,
            emissiveIntensity: 0.55,
            roughness: 0.25
          });
          [[-0.3, 0.36, 0.26], [0.3, 0.42, 0.2], [0.04, 0.68, -0.18], [-0.18, 0.55, -0.24]].forEach(([fx, fy, fz]) => {
            const berry = enableShadow(new THREE.Mesh(new THREE.SphereGeometry(0.17, 10, 10), frostMat));
            berry.position.set(fx, fy, fz);
            plot.cropHolder.add(berry);
          });
        }
      }

      if (plot.pest) {
        const bugMat = new THREE.MeshStandardMaterial({ color: 0xff3b30, emissive: 0x660000 });
        for (let b = 0; b < 3; b++) {
          const seg = new THREE.Mesh(new THREE.SphereGeometry(0.12 - b * 0.015, 8, 8), bugMat);
          seg.position.set(-0.2 + b * 0.16, 0.68, 0.25);
          plot.cropHolder.add(seg);
        }
        plot.ringMat.color.setHex(0xe74c3c);
        plot.ringMat.opacity = 0.85;
      } else if (stage === 3) {
        plot.ringMat.color.setHex(0xf1c40f);
        plot.ringMat.opacity = 0.78;
      } else {
        plot.ringMat.opacity = 0.0;
      }
    },

    buildScarecrow(scene, sx, sz, mats) {
      const g = new THREE.Group();
      g.position.set(sx, 0, sz);

      const post = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.1, 1.9, 8), mats.darkWood));
      post.position.y = 0.95;
      g.add(post);

      const arms = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.06, 1.5, 8), mats.darkWood));
      arms.rotation.z = Math.PI / 2;
      arms.position.y = 1.45;
      g.add(arms);

      const shirt = enableShadow(
        new THREE.Mesh(
          new THREE.ConeGeometry(0.38, 0.78, 8),
          new THREE.MeshStandardMaterial({ color: 0xd35400, roughness: 0.9 })
        )
      );
      shirt.position.y = 1.28;
      g.add(shirt);

      const head = enableShadow(
        new THREE.Mesh(
          new THREE.SphereGeometry(0.28, 10, 10),
          new THREE.MeshStandardMaterial({ color: 0xf5cba7, roughness: 0.85 })
        )
      );
      head.position.y = 1.82;
      g.add(head);

      const hatBrim = enableShadow(
        new THREE.Mesh(
          new THREE.CylinderGeometry(0.55, 0.58, 0.08, 12),
          new THREE.MeshStandardMaterial({ color: 0xf1c40f, roughness: 0.8 })
        )
      );
      hatBrim.position.y = 2.02;
      g.add(hatBrim);

      const hatTop = enableShadow(
        new THREE.Mesh(
          new THREE.ConeGeometry(0.32, 0.45, 10),
          new THREE.MeshStandardMaterial({ color: 0xd4ac0d, roughness: 0.8 })
        )
      );
      hatTop.position.y = 2.25;
      g.add(hatTop);

      scene.add(g);
      builder.scarecrowGroup = g;
      builder.colliders.push({ x: sx, z: sz, r: 0.45 });
    },

    buildMarketStall(scene, mx, mz, mats) {
      const g = new THREE.Group();
      g.position.set(mx, 0, mz);

      const counter = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(4.2, 1.05, 2.1), mats.wood));
      counter.position.y = 0.525;
      g.add(counter);

      [[-1.9, -0.9], [1.9, -0.9], [-1.9, 0.9], [1.9, 0.9]].forEach(([px, pz]) => {
        const post = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.2, 2.9, 0.2), mats.darkWood));
        post.position.set(px, 1.45, pz);
        g.add(post);
      });

      const awning = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(4.8, 0.18, 2.9), mats.awning));
      awning.position.set(0, 2.95, 0.15);
      awning.rotation.x = 0.18;
      g.add(awning);

      const crateColors = [0xe67e22, 0xe74c3c, 0x27ae60, 0xf39c12];
      [-1.25, -0.4, 0.45, 1.3].forEach((cx, i) => {
        const crate = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.68, 0.28, 0.68), mats.darkWood));
        crate.position.set(cx, 1.18, 0.1);
        g.add(crate);

        const fruit = enableShadow(
          new THREE.Mesh(
            new THREE.SphereGeometry(0.22, 8, 8),
            new THREE.MeshStandardMaterial({ color: crateColors[i], roughness: 0.55 })
          )
        );
        fruit.position.set(cx, 1.38, 0.1);
        g.add(fruit);
      });

      builder.addLantern(scene, mx + 2.3, mz + 1.2, mats.darkWood);

      scene.add(g);
      builder.colliders.push({
        box: true,
        minX: mx - 2.2,
        maxX: mx + 2.2,
        minZ: mz - 1.15,
        maxZ: mz + 1.15
      });
    },

    buildPondAndBridge(scene, px, pz, mats) {
      const rim = enableShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(5.8, 6.0, 0.26, 24), mats.stone),
        false,
        true
      );
      rim.scale.set(1.0, 1.0, 0.62);
      rim.position.set(px, 0.02, pz);
      scene.add(rim);

      const pondWater = new THREE.Mesh(new THREE.CircleGeometry(5.45, 24), mats.water);
      pondWater.rotation.x = -Math.PI / 2;
      pondWater.scale.set(1.0, 0.61, 1.0);
      pondWater.position.set(px, 0.16, pz);
      scene.add(pondWater);
      builder.waterMeshes.push(pondWater);

      const padMat = new THREE.MeshStandardMaterial({ color: 0x27ae60, roughness: 0.7 });
      const lotusMat = new THREE.MeshStandardMaterial({ color: 0xfd79a8, roughness: 0.5 });
      [[-13.2, 11.4], [-12.3, 13.1], [-7.2, 12.5], [-6.6, 11.2]].forEach(([lx, lz]) => {
        const pad = new THREE.Mesh(new THREE.CylinderGeometry(0.42, 0.42, 0.04, 12), padMat);
        pad.position.set(lx, 0.18, lz);
        scene.add(pad);
        const flower = new THREE.Mesh(new THREE.ConeGeometry(0.16, 0.22, 7), lotusMat);
        flower.position.set(lx, 0.29, lz);
        scene.add(flower);
      });

      const planks = 13;
      for (let i = 0; i < planks; i++) {
        const t = i / (planks - 1);
        const bz = 8.5 + t * 7.0;
        const by = Math.sin(t * Math.PI) * 0.68 + 0.08;
        const plank = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(2.4, 0.14, 0.52), mats.wood));
        plank.position.set(px, by, bz);
        scene.add(plank);

        if (i % 3 === 0) {
          [-1.12, 1.12].forEach((rx) => {
            const post = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.14, 0.75, 0.14), mats.darkWood));
            post.position.set(px + rx, by + 0.38, bz);
            scene.add(post);
          });
        }
      }
    },

    buildDungeonCave(scene, cx, cz, mats) {
      const platform = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(8.8, 0.38, 7.2), mats.stone));
      platform.position.set(12.5, 0.19, -12.2);
      scene.add(platform);

      for (let s = 0; s < 4; s++) {
        const step = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(4.6, 0.1 + s * 0.08, 0.55), mats.stone));
        step.position.set(11.2, 0.05 + s * 0.04, -7.05 - s * 0.5);
        scene.add(step);
      }

      const caveGroup = new THREE.Group();
      caveGroup.position.set(cx, 0.35, cz - 1.4);

      const leftPillar = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), mats.stone));
      leftPillar.position.set(-2.3, 1.7, 0);
      leftPillar.scale.set(1, 1.4, 0.9);
      caveGroup.add(leftPillar);

      const rightPillar = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(2.1, 1), mats.stone));
      rightPillar.position.set(2.3, 1.7, 0);
      rightPillar.scale.set(1, 1.4, 0.9);
      caveGroup.add(rightPillar);

      const topArch = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(2.6, 1), mats.stone));
      topArch.position.set(0, 3.6, -0.2);
      topArch.scale.set(1.45, 0.85, 0.95);
      caveGroup.add(topArch);

      const portalMat = new THREE.MeshBasicMaterial({
        color: 0x8e44ad,
        side: THREE.DoubleSide,
        transparent: true,
        opacity: 0.85
      });
      const portal = new THREE.Mesh(new THREE.CircleGeometry(1.75, 20), portalMat);
      portal.position.set(0, 1.85, 0.35);
      caveGroup.add(portal);
      builder.portalMesh = portal;

      const innerPortal = new THREE.Mesh(
        new THREE.RingGeometry(0.65, 1.45, 16),
        new THREE.MeshBasicMaterial({ color: 0xe056fd, side: THREE.DoubleSide, transparent: true, opacity: 0.7 })
      );
      innerPortal.position.set(0, 1.85, 0.38);
      caveGroup.add(innerPortal);
      builder.innerPortalMesh = innerPortal;

      [-2.4, 2.4].forEach((tx) => {
        const stand = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.12, 0.16, 1.6, 8), mats.darkWood));
        stand.position.set(tx, 0.8, 1.7);
        caveGroup.add(stand);

        const flame = new THREE.Mesh(
          new THREE.ConeGeometry(0.24, 0.52, 8),
          new THREE.MeshBasicMaterial({ color: 0xff9f43 })
        );
        flame.position.set(tx, 1.78, 1.7);
        caveGroup.add(flame);

        const tLight = new THREE.PointLight(0xff7f2a, 1.6, 11);
        tLight.position.set(cx + tx, 2.3, cz - 1.4 + 1.7);
        scene.add(tLight);
        builder.torchLights.push({ light: tLight, flame, phase: Math.random() * 6.28 });
      });

      scene.add(caveGroup);
      builder.colliders.push({
        box: true,
        minX: cx - 3.8,
        maxX: cx + 3.8,
        minZ: cz - 3.2,
        maxZ: cz - 0.5
      });
    },

    addFenceSegment(scene, x1, z1, x2, z2, woodMat) {
      const dx = x2 - x1;
      const dz = z2 - z1;
      const len = Math.hypot(dx, dz);
      const steps = Math.max(2, Math.round(len / 1.8));
      for (let i = 0; i <= steps; i++) {
        const t = i / steps;
        const px = x1 + dx * t;
        const pz = z1 + dz * t;
        const post = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.18, 0.85, 0.18), woodMat));
        post.position.set(px, 0.425, pz);
        scene.add(post);
      }
      const rail = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(len, 0.12, 0.1), woodMat));
      rail.position.set((x1 + x2) / 2, 0.62, (z1 + z2) / 2);
      rail.rotation.y = -Math.atan2(dz, dx);
      scene.add(rail);
    },

    addLantern(scene, lx, lz, darkWoodMat) {
      const pole = enableShadow(new THREE.Mesh(new THREE.CylinderGeometry(0.08, 0.11, 2.7, 8), darkWoodMat));
      pole.position.set(lx, 1.35, lz);
      scene.add(pole);

      const arm = enableShadow(new THREE.Mesh(new THREE.BoxGeometry(0.65, 0.1, 0.1), darkWoodMat));
      arm.position.set(lx + 0.25, 2.65, lz);
      scene.add(arm);

      const bulbMat = new THREE.MeshBasicMaterial({ color: 0xffeaa7 });
      const bulb = new THREE.Mesh(new THREE.BoxGeometry(0.28, 0.36, 0.28), bulbMat);
      bulb.position.set(lx + 0.5, 2.42, lz);
      scene.add(bulb);

      const pLight = new THREE.PointLight(0xffcb6b, 0.4, 10);
      pLight.position.set(lx + 0.5, 2.3, lz);
      scene.add(pLight);
      builder.lanternLights.push({ light: pLight, bulbMat });
    },

    addTree(scene, tx, tz, scale, isPine, mats) {
      const g = new THREE.Group();
      g.position.set(tx, 0, tz);

      const trunk = enableShadow(
        new THREE.Mesh(new THREE.CylinderGeometry(0.24 * scale, 0.34 * scale, 1.5 * scale, 8), mats.darkWood)
      );
      trunk.position.y = 0.75 * scale;
      g.add(trunk);

      const crown = new THREE.Group();
      crown.position.y = 1.4 * scale;

      if (isPine) {
        for (let l = 0; l < 3; l++) {
          const cone = enableShadow(
            new THREE.Mesh(
              new THREE.ConeGeometry((1.25 - l * 0.28) * scale, 1.35 * scale, 8),
              mats.foliage
            )
          );
          cone.position.y = l * 0.78 * scale + 0.4 * scale;
          crown.add(cone);
        }
      } else {
        const mainBlob = enableShadow(
          new THREE.Mesh(new THREE.DodecahedronGeometry(1.15 * scale, 1), mats.foliage)
        );
        mainBlob.position.y = 0.75 * scale;
        crown.add(mainBlob);
      }

      g.add(crown);
      scene.add(g);
      builder.swayingTrees.push({ crown, phase: tx * 0.7 + tz * 0.5 });
      builder.colliders.push({ x: tx, z: tz, r: 0.42 * scale });
    },

    populateNatureAndProps(scene, mats) {
      const treeCoords = [
        [-18, -15, 1.25, true],
        [-15, -17, 1.1, false],
        [-4, -15, 1.15, true],
        [2, -16, 1.3, true],
        [19, -15, 1.2, true],
        [20, -6, 1.15, false],
        [18, 2, 1.25, true],
        [17, 10, 1.1, false],
        [14, 15, 1.3, true],
        [6, 15, 1.1, false],
        [-2, 16, 1.2, true],
        [-17, 15, 1.25, true],
        [-19, 8, 1.15, false],
        [-19, -2, 1.2, true],
        [-17, -9, 1.05, false],
        [18, -11, 1.15, true],
        [-2, -9, 0.95, false],
        [15, -2, 1.0, false]
      ];
      treeCoords.forEach(([tx, tz, sc, pine]) => builder.addTree(scene, tx, tz, sc, pine, mats));

      builder.addLantern(scene, -3.5, -0.8, mats.darkWood);
      builder.addLantern(scene, 1.2, 0.2, mats.darkWood);
      builder.addLantern(scene, -8.3, 8.2, mats.darkWood);

      [[-15, 5, 0.65], [7, -14, 0.8], [16, 6, 0.6], [-4, 13, 0.55]].forEach(([rx, rz, rs]) => {
        const rock = enableShadow(new THREE.Mesh(new THREE.DodecahedronGeometry(rs, 0), mats.stone));
        rock.position.set(rx, rs * 0.55, rz);
        rock.rotation.set(rx, rz, 0);
        scene.add(rock);
        builder.colliders.push({ x: rx, z: rz, r: rs * 0.8 });
      });
    },

    updateEnvironment(timeSec, dt, lightingMode) {
      for (let i = 0; i < builder.swayingTrees.length; i++) {
        const t = builder.swayingTrees[i];
        t.crown.rotation.z = Math.sin(timeSec * 1.8 + t.phase) * 0.045;
        t.crown.rotation.x = Math.cos(timeSec * 1.4 + t.phase) * 0.03;
      }

      for (let i = 0; i < builder.torchLights.length; i++) {
        const tl = builder.torchLights[i];
        const flick = 0.85 + Math.sin(timeSec * 14 + tl.phase) * 0.18 + Math.cos(timeSec * 23) * 0.1;
        tl.light.intensity = 1.6 * flick;
        tl.flame.scale.set(flick, 0.9 + flick * 0.25, flick);
      }

      if (builder.portalMesh) {
        builder.portalMesh.rotation.z = timeSec * 0.8;
      }
      if (builder.innerPortalMesh) {
        builder.innerPortalMesh.rotation.z = -timeSec * 1.6;
        const s = 1 + Math.sin(timeSec * 3.2) * 0.08;
        builder.innerPortalMesh.scale.set(s, s, 1);
      }
      if (builder.gameLabCrystal) {
        builder.gameLabCrystal.rotation.y = timeSec * 1.8;
        builder.gameLabCrystal.rotation.x = Math.sin(timeSec * 1.4) * 0.35;
        builder.gameLabCrystal.position.y = 2.15 + Math.sin(timeSec * 2.8) * 0.16;
      }

      for (let i = 0; i < builder.smokeParticles.length; i++) {
        const p = builder.smokeParticles[i];
        const cycle = (timeSec * 0.32 + p.userData.offset) % 1;
        p.position.y = 6.5 + cycle * 3.4;
        p.position.x = p.userData.baseX + Math.sin(timeSec * 1.5 + i) * 0.25 + cycle * 0.6;
        p.scale.setScalar(0.7 + cycle * 1.1);
        p.material.opacity = (1 - cycle) * 0.45;
      }

      if (builder.mats?.water?.map) {
        builder.mats.water.map.offset.x = (timeSec * 0.08) % 1;
        builder.mats.water.map.offset.y = Math.sin(timeSec * 0.6) * 0.06;
      }

      const isNight = lightingMode === 'night';
      const isSunset = lightingMode === 'sunset';
      const lampPower = isNight ? 1.65 : isSunset ? 0.95 : 0.15;
      for (let i = 0; i < builder.lanternLights.length; i++) {
        builder.lanternLights[i].light.intensity = lampPower;
      }
      for (let i = 0; i < builder.windowMeshes.length; i++) {
        builder.windowMeshes[i].emissiveIntensity = isNight ? 1.2 : isSunset ? 0.65 : 0.2;
      }

      for (let i = 0; i < builder.plotObjects.length; i++) {
        const pl = builder.plotObjects[i];
        if (pl.ringMat.opacity > 0.05) {
          const pulse = 0.94 + Math.sin(timeSec * 4.5 + i) * 0.07;
          pl.ring.scale.set(pulse, pulse, 1);
        }
      }
    }
  };

  return builder;
}
