import {
  CAMERA_PRESETS,
  CORRIDOR_PARTITIONS,
  FLOOR_BOUNDS,
  ROOMS,
} from './clinicData';

export function buildStandaloneHtml(): string {
  const dataBlob = JSON.stringify({
    FLOOR_BOUNDS,
    ROOMS,
    CORRIDOR_PARTITIONS,
    CAMERA_PRESETS,
  });

  return `<!DOCTYPE html>
<html lang="th">
<head>
  <meta charset="UTF-8" />
  <meta name="viewport" content="width=device-width, initial-scale=1.0" />
  <title>แผนผังห้องตรวจโรคศัลยกรรมทางเดินปัสสาวะ</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: "Noto Sans Thai", "Plus Jakarta Sans", system-ui, sans-serif;
      background: #c8d2de; color: #0f172a;
    }
    #viewport { position: fixed; inset: 0; width: 100%; height: 100%; }
    .top-badge {
      position: fixed; top: 16px; left: 16px; z-index: 20;
      background: rgba(255, 255, 255, 0.94);
      border: 1px solid rgba(148, 163, 184, 0.4);
      border-radius: 12px; padding: 10px 16px;
      box-shadow: 0 8px 24px rgba(15, 23, 42, 0.08);
    }
    .top-badge h1 { font-size: 16px; font-weight: 700; color: #0f172a; line-height: 1.3; }
    .top-badge p { font-size: 12px; color: #475569; margin-top: 2px; }
    #hover-tip {
      position: fixed; z-index: 30; pointer-events: none; display: none;
      background: rgba(15, 23, 42, 0.92); color: #f8fafc;
      font-size: 12px; padding: 6px 10px; border-radius: 8px;
      box-shadow: 0 6px 16px rgba(0, 0, 0, 0.2);
      white-space: nowrap;
    }
    .dock-wrap {
      position: fixed; bottom: 16px; left: 50%; transform: translateX(-50%);
      z-index: 25; width: min(980px, 95vw);
      transition: transform 240ms cubic-bezier(0.16, 1, 0.3, 1);
    }
    .dock-wrap.collapsed { transform: translate(-50%, calc(100% - 34px)); }
    .dock-toggle {
      display: inline-flex; align-items: center; gap: 6px;
      margin: 0 auto 6px; padding: 5px 14px; font-size: 12px; font-weight: 600;
      background: rgba(255, 255, 255, 0.95); color: #334155;
      border: 1px solid rgba(148, 163, 184, 0.45); border-radius: 999px;
      cursor: pointer; font-family: inherit;
      box-shadow: 0 4px 12px rgba(15, 23, 42, 0.08);
    }
    .dock-toggle-row { display: flex; justify-content: center; }
    .dock {
      background: rgba(255, 255, 255, 0.96);
      border: 1px solid rgba(148, 163, 184, 0.45);
      border-radius: 16px; padding: 12px 14px;
      box-shadow: 0 14px 36px rgba(15, 23, 42, 0.14);
    }
    #room-panel {
      display: none; padding-bottom: 10px; margin-bottom: 10px;
      border-bottom: 1px solid rgba(203, 213, 225, 0.8);
    }
    .room-header { display: flex; justify-content: space-between; align-items: flex-start; gap: 12px; }
    .room-title { font-size: 16px; font-weight: 700; color: #0f172a; }
    .room-meta { font-size: 12px; color: #64748b; margin-top: 2px; }
    .room-desc { font-size: 13px; color: #334155; margin-top: 6px; line-height: 1.5; }
    .room-equip {
      margin-top: 6px; font-size: 12px; color: #475569;
      display: flex; flex-wrap: wrap; gap: 6px 14px;
    }
    .room-note { margin-top: 6px; font-size: 12px; font-weight: 600; color: #b91c1c; }
    .controls-row {
      display: flex; flex-wrap: wrap; align-items: center; gap: 8px; justify-content: space-between;
    }
    .btn-group { display: flex; flex-wrap: wrap; align-items: center; gap: 6px; }
    button.ctrl, select.ctrl {
      font-family: inherit; font-size: 12px; font-weight: 600;
      padding: 7px 11px; border-radius: 8px;
      border: 1px solid #cbd5e1; background: #f8fafc; color: #1e293b;
      cursor: pointer; white-space: nowrap;
    }
    button.ctrl:hover { background: #e2e8f0; }
    button.ctrl.active { background: #0f172a; color: #ffffff; border-color: #0f172a; }
    button.ctrl.danger.active { background: #dc2626; color: #ffffff; border-color: #dc2626; }
  </style>
  <script type="importmap">
    {
      "imports": {
        "three": "https://unpkg.com/three@0.172.0/build/three.module.js",
        "three/addons/": "https://unpkg.com/three@0.172.0/examples/jsm/"
      }
    }
  </script>
</head>
<body>
  <div id="viewport"></div>
  <div class="top-badge">
    <h1>แผนผังห้องตรวจโรคศัลยกรรมทางเดินปัสสาวะ</h1>
    <p>คลิกที่ห้องเพื่อดูรายละเอียดและจำลองอุปกรณ์ภายใน · ลากเพื่อหมุน · เลื่อนล้อเมาส์เพื่อซูม</p>
  </div>
  <div id="hover-tip"></div>

  <div class="dock-wrap" id="dock-wrap">
    <div class="dock-toggle-row">
      <button class="dock-toggle" id="btn-collapse">▾ ซ่อนแผงควบคุม</button>
    </div>
    <div class="dock">
      <div id="room-panel">
        <div class="room-header">
          <div>
            <div class="room-title" id="rp-title"></div>
            <div class="room-meta" id="rp-meta"></div>
          </div>
          <button class="ctrl" id="rp-close">ปิด</button>
        </div>
        <div class="room-desc" id="rp-desc"></div>
        <div class="room-equip" id="rp-equip"></div>
        <div class="room-note" id="rp-note"></div>
      </div>
      <div class="controls-row">
        <div class="btn-group" id="preset-buttons"></div>
        <div class="btn-group">
          <select class="ctrl" id="room-select">
            <option value="">เลือกห้องตรวจ / โซน...</option>
          </select>
          <button class="ctrl" id="btn-cutaway">ตัดผนังต่ำ</button>
          <button class="ctrl active" id="btn-labels">ป้ายชื่อห้อง</button>
        </div>
      </div>
    </div>
  </div>

  <script type="module">
    import * as THREE from 'three';
    import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
    import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';

    const DATA = ${dataBlob};
    const { FLOOR_BOUNDS, ROOMS, CORRIDOR_PARTITIONS, CAMERA_PRESETS } = DATA;

    const container = document.getElementById('viewport');
    const scene = new THREE.Scene();
    scene.background = new THREE.Color(0xc8d2de);
    scene.fog = new THREE.FogExp2(0xc8d2de, 0.0064);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.5, 220);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 0.92;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    scene.environmentIntensity = 0.55;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xe2ebf5, 0x6b7788, 0.68);
    hemi.position.set(0, 32, 0);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff4e4, 1.12);
    key.position.set(18, 34, 22);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -25; key.shadow.camera.right = 25;
    key.shadow.camera.top = 18; key.shadow.camera.bottom = -18;
    key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xc8ddf4, 0.58);
    rim.position.set(-22, 18, -20);
    scene.add(rim);

    const controls = new OrbitControls(camera, renderer.domElement);
    controls.target.set(...CAMERA_PRESETS[0].target);
    controls.enableDamping = true;
    controls.dampingFactor = 0.07;
    controls.maxPolarAngle = Math.PI / 2 - 0.06;
    controls.minDistance = 4.2;
    controls.maxDistance = 58;
    controls.update();

    const makeWallTex = (isOuter) => {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      const sy = Math.round(256 * 0.52);
      ctx.fillStyle = isOuter ? '#d8e7dc' : '#e3efe6'; ctx.fillRect(0, 0, 256, sy);
      ctx.fillStyle = isOuter ? '#b9d1c0' : '#c7dccd'; ctx.fillRect(0, sy, 256, 8);
      ctx.fillStyle = isOuter ? '#8cb79b' : '#9ec5ab'; ctx.fillRect(0, sy + 8, 256, 256 - sy - 8);
      ctx.fillStyle = isOuter ? '#719b80' : '#80a98e'; ctx.fillRect(0, 242, 256, 14);
      const tx = new THREE.CanvasTexture(c); tx.colorSpace = THREE.SRGBColorSpace; tx.anisotropy = maxAniso;
      return tx;
    };

    // Materials
    const M = {
      white: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.04 }),
      oak: new THREE.MeshStandardMaterial({ color: 0xc99664, roughness: 0.66 }),
      darkWood: new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.58 }),
      steel: new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.86 }),
      chrome: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.94 }),
      darkMetal: new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 }),
      teal: new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.72 }),
      blue: new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.68 }),
      green: new THREE.MeshStandardMaterial({ color: 0x7cb342, roughness: 0.48 }),
      porcelain: new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16 }),
      red: new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.35 }),
      yellow: new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45 }),
      exitGreen: new THREE.MeshStandardMaterial({ color: 0x16a34a, emissive: 0x22c55e, emissiveIntensity: 0.8 }),
      curtain: new THREE.MeshStandardMaterial({ color: 0xbae6fd, roughness: 0.9, transparent: true, opacity: 0.72, side: THREE.DoubleSide }),
      clearGlass: new THREE.MeshPhysicalMaterial({ color: 0xe0f2fe, roughness: 0.08, transparent: true, opacity: 0.38, ior: 1.5 }),
      leadGlass: new THREE.MeshPhysicalMaterial({ color: 0xb45309, roughness: 0.12, transparent: true, opacity: 0.55 }),
      cardboard: new THREE.MeshStandardMaterial({ color: 0xc29b6e, roughness: 0.88 }),
      screen: new THREE.MeshStandardMaterial({ color: 0x0ea5e9, emissive: 0x0284c7, emissiveIntensity: 0.55, roughness: 0.2 }),
      wall: new THREE.MeshStandardMaterial({ map: makeWallTex(false), roughness: 0.88, envMapIntensity: 0.42 }),
      wallUpper: new THREE.MeshStandardMaterial({ color: 0xe3efe6, roughness: 0.88, envMapIntensity: 0.42 }),
      outerWall: new THREE.MeshStandardMaterial({ map: makeWallTex(true), roughness: 0.86, envMapIntensity: 0.42 }),
      frame: new THREE.MeshStandardMaterial({ color: 0x475569, roughness: 0.42, metalness: 0.55 }),
    };

    const addBox = (parent, w, h, d, mat, x, y, z, rotY = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.rotation.y = rotY;
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    };

    // Base plinth & matte terrazzo-slate corridor floor
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: 0xb5c0ce, roughness: 0.94 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.42; ground.receiveShadow = true;
    scene.add(ground);
    addBox(scene, FLOOR_BOUNDS.width + 1.2, 0.4, FLOOR_BOUNDS.depth + 1.2, M.darkMetal, 0, -0.21, 0);

    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = 256; tileCanvas.height = 256;
    const tCtx = tileCanvas.getContext('2d');
    tCtx.fillStyle = '#a8b2be'; tCtx.fillRect(0, 0, 256, 256);
    tCtx.fillStyle = '#b6c0cb'; tCtx.fillRect(2, 2, 124, 124); tCtx.fillRect(130, 130, 124, 124);
    tCtx.fillStyle = '#aeb8c4'; tCtx.fillRect(130, 2, 124, 124); tCtx.fillRect(2, 130, 124, 124);
    const flecks = ['#94a3b8', '#cbd5e1', '#8492a6'];
    for (let i = 0; i < 160; i++) {
      tCtx.fillStyle = flecks[i % flecks.length];
      tCtx.globalAlpha = 0.3;
      tCtx.fillRect(((i * 53 + 11) % 250) + 2, ((i * 97 + 29) % 250) + 2, (i % 2) + 1, (i % 2) + 1);
    }
    tCtx.globalAlpha = 1;
    tCtx.strokeStyle = 'rgba(71,85,105,0.34)'; tCtx.lineWidth = 2; tCtx.strokeRect(0, 0, 128, 128); tCtx.strokeRect(128, 128, 128, 128);
    const tileTex = new THREE.CanvasTexture(tileCanvas);
    tileTex.colorSpace = THREE.SRGBColorSpace; tileTex.anisotropy = maxAniso;
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(20, 12);
    const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_BOUNDS.width, FLOOR_BOUNDS.depth), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.72 }));
    mainFloor.rotation.x = -Math.PI / 2; mainFloor.receiveShadow = true;
    scene.add(mainFloor);

    const wallsGroup = new THREE.Group();
    scene.add(wallsGroup);
    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);
    const corridorSignsGroup = new THREE.Group();
    scene.add(corridorSignsGroup);

    const WALL_H = 2.45, WALL_T = 0.14, DOOR_H = 2.08;
    const wallInt = new Map(), capInt = new Map();
    const subInt = (occ, s, e) => {
      let rem = [[s, e]];
      for (const [os, oe] of occ) {
        const nxt = [];
        for (const [rs, re] of rem) {
          if (oe <= rs + 0.01 || os >= re - 0.01) nxt.push([rs, re]);
          else {
            if (os > rs + 0.02) nxt.push([rs, os]);
            if (oe < re - 0.02) nxt.push([oe, re]);
          }
        }
        rem = nxt;
      }
      return rem;
    };
    const addWallSeg = (x1, z1, x2, z2, mat, h = WALL_H, by = 0, t = WALL_T) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.04) return;
      const isH = Math.abs(z2 - z1) < 0.01, isV = Math.abs(x2 - x1) < 0.01;
      const isCap = by >= WALL_H - 0.02, isFull = by === 0 && Math.abs(h - WALL_H) < 0.02;
      const eh = isV ? h - 0.008 : h, et = isV ? t - 0.01 : t;
      const emit = (ax, az, bx, bz) => {
        const sl = Math.hypot(bx - ax, bz - az);
        if (sl < 0.04) return;
        const m = new THREE.Mesh(new THREE.BoxGeometry(sl, eh, et), mat);
        m.position.set((ax + bx) / 2, by + eh / 2, (az + bz) / 2);
        m.rotation.y = -Math.atan2(bz - az, bx - ax);
        m.castShadow = true; m.receiveShadow = true;
        wallsGroup.add(m);
      };
      if ((isH || isV) && (isFull || isCap)) {
        const st = isCap ? capInt : wallInt;
        const k = isH ? 'H:' + z1.toFixed(2) : 'V:' + x1.toFixed(2);
        const a = isH ? Math.min(x1, x2) : Math.min(z1, z2);
        const b = isH ? Math.max(x1, x2) : Math.max(z1, z2);
        const occ = st.get(k) || [];
        for (const [ps, pe] of subInt(occ, a, b)) {
          occ.push([ps, pe]);
          if (isH) emit(ps, z1, pe, z1); else emit(x1, ps, x1, pe);
        }
        st.set(k, occ);
        return;
      }
      emit(x1, z1, x2, z2);
    };

    const addDoorWall = (x1, z1, x2, z2, doorPos, doorW, mat, accent) => {
      const dx = x2 - x1, dz = z2 - z1, len = Math.hypot(dx, dz);
      if (len < 0.05) return;
      const capMat = accent ? new THREE.MeshStandardMaterial({ color: accent, roughness: 0.45 }) : null;
      if (doorPos === null) {
        addWallSeg(x1, z1, x2, z2, mat);
        if (capMat) addWallSeg(x1, z1, x2, z2, capMat, 0.09, WALL_H, WALL_T + 0.03);
        return;
      }
      const ux = dx / len, uz = dz / len;
      const d1 = Math.max(0.12, doorPos - doorW / 2), d2 = Math.min(len - 0.12, doorPos + doorW / 2);
      const sx1 = x1 + ux * d1, sz1 = z1 + uz * d1, sx2 = x1 + ux * d2, sz2 = z1 + uz * d2;
      addWallSeg(x1, z1, sx1, sz1, mat);
      addWallSeg(sx2, sz2, x2, z2, mat);
      addWallSeg(sx1, sz1, sx2, sz2, M.wallUpper, WALL_H - DOOR_H, DOOR_H);
      if (capMat) addWallSeg(x1, z1, x2, z2, capMat, 0.09, WALL_H, WALL_T + 0.03);
    };

    // Outer perimeter shell (offset outward by 0.16m to eliminate Z-fighting with room walls) & corridor partitions
    const EXT = 0.16;
    addWallSeg(FLOOR_BOUNDS.x1 - EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z1 - EXT, M.outerWall);
    addWallSeg(FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z2 + EXT, M.outerWall);
    addWallSeg(FLOOR_BOUNDS.x1 - EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x1 - EXT, 10.1, M.outerWall);
    addWallSeg(-16.8, FLOOR_BOUNDS.z2 + EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z2 + EXT, M.outerWall);
    CORRIDOR_PARTITIONS.forEach((p) => {
      const dp = p.doorCenter ? Math.hypot(p.doorCenter[0] - p.x1, p.doorCenter[1] - p.z1) : null;
      addDoorWall(p.x1, p.z1, p.x2, p.z2, dp, p.doorWidth || 1.5, M.wall);
    });

    function makeSignMat(top, sub, bg, fg, emissivePower = 0.25) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 488, 232);
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const sz = top.length > 12 ? 50 : 64;
      ctx.font = 'bold ' + sz + 'px "Noto Sans Thai", sans-serif'; ctx.fillText(top, 256, 98);
      if (sub) { ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif'; ctx.fillText(sub, 256, 184); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: emissivePower, roughness: 0.28 });
    }

    function makeBench(seats = 4) {
      const b = new THREE.Group();
      const pitch = 0.58, totalW = seats * pitch + 0.1, legX = totalW / 2 - 0.18;
      addBox(b, totalW, 0.06, 0.08, M.darkMetal, 0, 0.38, 0);
      addBox(b, 0.07, 0.38, 0.44, M.chrome, -legX, 0.19, 0);
      addBox(b, 0.07, 0.38, 0.44, M.chrome, legX, 0.19, 0);
      const startX = -((seats - 1) * pitch) / 2;
      for (let i = 0; i < seats; i++) {
        const sx = startX + i * pitch;
        addBox(b, 0.49, 0.065, 0.42, M.teal, sx, 0.44, 0);
        addBox(b, 0.47, 0.38, 0.055, M.teal, sx, 0.65, -0.2);
      }
      return b;
    }

    function makeLabel(text, color) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(15,23,42,0.9)'; ctx.beginPath(); ctx.roundRect(14, 18, 484, 92, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(14, 18, 484, 10, [18,18,0,0]); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      const fz = text.length > 22 ? 26 : text.length > 15 ? 32 : 40;
      ctx.font = '600 ' + fz + 'px "Noto Sans Thai", sans-serif'; ctx.fillText(text, 256, 70);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(text.length > 22 ? 4.0 : 3.2, 0.82, 1); sp.renderOrder = 20;
      return sp;
    }

    function makeFireExitMat(dir) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#15803d'; ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 488, 232);
      ctx.save();
      ctx.translate(dir === 'left' ? 100 : 412, 128);
      if (dir === 'right') ctx.scale(-1, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(-64, 0); ctx.lineTo(-4, -52); ctx.lineTo(-4, -22); ctx.lineTo(62, -22);
      ctx.lineTo(62, 22); ctx.lineTo(-4, 22); ctx.lineTo(-4, 52); ctx.closePath();
      ctx.fill(); ctx.restore();
      const tx = dir === 'left' ? 330 : 182;
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 58px "Noto Sans Thai", sans-serif'; ctx.fillText('ทางหนีไฟ', tx, 95);
      ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif'; ctx.fillText('FIRE EXIT', tx, 184);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.62, roughness: 0.25 });
    }

    function makeFireExtSprite() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#dc2626'; ctx.beginPath(); ctx.arc(128, 114, 92, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.beginPath(); ctx.roundRect(102, 82, 54, 92, 16); ctx.fill();
      ctx.fillRect(120, 62, 18, 22); ctx.fillRect(104, 52, 56, 12);
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 9; ctx.lineCap = 'round';
      ctx.beginPath(); ctx.moveTo(118, 66); ctx.quadraticCurveTo(78, 66, 78, 108); ctx.lineTo(78, 126); ctx.stroke();
      ctx.beginPath(); ctx.moveTo(78, 122); ctx.lineTo(64, 152); ctx.lineTo(92, 152); ctx.closePath(); ctx.fill();
      ctx.fillStyle = '#dc2626'; ctx.fillRect(112, 114, 34, 14);
      ctx.fillStyle = '#991b1b'; ctx.beginPath(); ctx.roundRect(38, 194, 180, 44, 10); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 26px "Noto Sans Thai", sans-serif'; ctx.fillText('ถังดับเพลิง', 128, 217);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(1.55, 1.55, 1); sp.renderOrder = 24;
      return sp;
    }

    function makeFireStairsSprite() {
      const c = document.createElement('canvas'); c.width = 256; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = '#15803d'; ctx.beginPath(); ctx.roundRect(24, 14, 208, 174, 26); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 10; ctx.stroke();
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      ctx.moveTo(54, 158); ctx.lineTo(54, 136); ctx.lineTo(84, 136); ctx.lineTo(84, 114);
      ctx.lineTo(114, 114); ctx.lineTo(114, 92); ctx.lineTo(146, 92); ctx.lineTo(146, 70);
      ctx.lineTo(198, 70); ctx.lineTo(198, 158); ctx.closePath(); ctx.fill();
      ctx.beginPath(); ctx.arc(100, 48, 13, 0, Math.PI * 2); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 11; ctx.lineCap = 'round'; ctx.lineJoin = 'round';
      ctx.beginPath(); ctx.moveTo(96, 62); ctx.lineTo(84, 92); ctx.moveTo(64, 72); ctx.lineTo(94, 72); ctx.lineTo(120, 62);
      ctx.moveTo(84, 92); ctx.lineTo(66, 118); ctx.moveTo(84, 92); ctx.lineTo(106, 102); ctx.stroke();
      ctx.fillStyle = '#166534'; ctx.beginPath(); ctx.roundRect(26, 194, 204, 46, 10); ctx.fill();
      ctx.strokeStyle = '#ffffff'; ctx.lineWidth = 4; ctx.stroke();
      ctx.fillStyle = '#ffffff'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 26px "Noto Sans Thai", sans-serif'; ctx.fillText('บันไดหนีไฟ', 128, 218);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(1.7, 1.7, 1); sp.renderOrder = 24;
      return sp;
    }

    const roomUpdaters = [];
    function addDeskAnim(parts, phase, mode = 'counter') {
      const baseY = parts.upperBody.position.y;
      const lBaseX = parts.leftArm.rotation.x;
      const rBaseX = parts.rightArm.rotation.x;
      roomUpdaters.push((dt, elapsed) => {
        parts.upperBody.position.y = baseY + Math.sin(elapsed * 2.1 + phase) * 0.006;
        parts.upperBody.rotation.x = Math.sin(elapsed * 0.65 + phase) * 0.025;
        const glance = Math.sin(elapsed * 0.72 + phase) * 0.24 + Math.sin(elapsed * 0.31 + phase * 1.7) * 0.14;
        parts.head.rotation.y = glance;
        parts.head.rotation.x = Math.sin(elapsed * 1.1 + phase) * 0.055 + 0.04;
        const speed = mode === 'doctor' ? 2.4 : 4.2;
        const amp = mode === 'doctor' ? 0.075 : 0.055;
        parts.leftArm.rotation.x = lBaseX + Math.sin(elapsed * speed + phase) * amp;
        parts.rightArm.rotation.x = rBaseX + Math.sin(elapsed * speed + phase + 1.8) * amp;
      });
    }

    function addRoomPatrol(root, parts, waypoints, speed, phase, holdRightBoard = false) {
      let seg = 0, prog = 0, pause = waypoints[0].pause || 0.8;
      const baseBodyY = parts.body.position.y;
      const baseLArmX = parts.leftArm.rotation.x;
      const baseRArmX = parts.rightArm.rotation.x;
      root.position.set(waypoints[0].x, 0, waypoints[0].z);
      if (waypoints[0].look !== undefined) root.rotation.y = waypoints[0].look;
      roomUpdaters.push((dt, elapsed) => {
        if (pause > 0) {
          pause -= dt;
          parts.leftLeg.rotation.x *= 0.82;
          parts.rightLeg.rotation.x *= 0.82;
          parts.leftArm.rotation.x += (baseLArmX + Math.sin(elapsed * 1.8 + phase) * 0.07 - parts.leftArm.rotation.x) * Math.min(1, dt * 6);
          parts.rightArm.rotation.x += ((holdRightBoard ? baseRArmX : baseRArmX + Math.cos(elapsed * 1.6 + phase) * 0.06) - parts.rightArm.rotation.x) * Math.min(1, dt * 6);
          parts.body.position.y = baseBodyY + Math.sin(elapsed * 2.1 + phase) * 0.005;
          parts.head.rotation.y = Math.sin(elapsed * 0.95 + phase) * 0.24;
          parts.head.rotation.x = Math.sin(elapsed * 0.7 + phase) * 0.06;
          const lookYaw = waypoints[seg].look;
          if (lookYaw !== undefined) {
            let diff = lookYaw - root.rotation.y;
            while (diff > Math.PI) diff -= Math.PI * 2;
            while (diff < -Math.PI) diff += Math.PI * 2;
            root.rotation.y += diff * Math.min(1, dt * 4.5);
          }
          return;
        }
        const a = waypoints[seg];
        const b = waypoints[(seg + 1) % waypoints.length];
        const dx = b.x - a.x, dz = b.z - a.z, len = Math.hypot(dx, dz) || 1;
        prog += (speed * dt) / len;
        if (prog >= 1) {
          prog = 0;
          seg = (seg + 1) % waypoints.length;
          pause = waypoints[seg].pause !== undefined ? waypoints[seg].pause : 1.0;
          root.position.set(waypoints[seg].x, 0, waypoints[seg].z);
          return;
        }
        root.position.set(a.x + dx * prog, 0, a.z + dz * prog);
        const targetYaw = Math.atan2(dx, dz);
        let diff = targetYaw - root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        root.rotation.y += diff * Math.min(1, dt * 6.5);
        const stride = Math.sin(elapsed * 5.8 + phase);
        parts.leftLeg.rotation.x = stride * 0.36;
        parts.rightLeg.rotation.x = -stride * 0.36;
        parts.leftArm.rotation.x = -stride * 0.26;
        parts.rightArm.rotation.x = holdRightBoard ? baseRArmX : stride * 0.26;
        parts.body.position.y = baseBodyY + Math.abs(stride) * 0.018;
        parts.head.rotation.y = Math.sin(elapsed * 0.8 + phase) * 0.1;
      });
    }

    function makeSeatedNurse(phase = 0, hasGlasses = false, capStripes = 1) {
      const n = new THREE.Group();
      const uMat = new THREE.MeshStandardMaterial({ color: 0xf4f5fb, roughness: 0.62, side: THREE.DoubleSide });
      const bMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, side: THREE.DoubleSide });
      const skMat = new THREE.MeshStandardMaterial({ color: 0xf4c8a6, roughness: 0.65 });
      const hrMat = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.5 });
      const frMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.55 });
      const addS = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
        m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
      };
      [-0.075, 0.075].forEach((lx) => {
        addBox(n, 0.085, 0.055, 0.17, M.porcelain, lx, 0.028, 0.3);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.32, 10), skMat);
        lg.position.set(lx, 0.21, 0.25); n.add(lg);
      });
      addBox(n, 0.32, 0.13, 0.35, uMat, 0, 0.56, 0.08);
      const sk = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.172, 0.24, 14), uMat);
      sk.position.set(0, 0.43, 0.22); sk.scale.set(1.12, 1, 0.72); n.add(sk);

      const upperBody = new THREE.Group();
      upperBody.position.set(0, 0.62, -0.01);
      n.add(upperBody);

      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.37, 14), uMat);
      tr.position.set(0, 0.205, 0); tr.scale.set(1.18, 1, 0.85); tr.castShadow = true; upperBody.add(tr);
      addS(upperBody, 0.14, uMat, 0, 0.355, 0, 1.32, 0.48, 0.78);

      const makeArm = (s) => {
        const arm = new THREE.Group();
        arm.position.set(s * 0.195, 0.33, 0.01);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.064, 0.15, 10), uMat);
        sl.position.set(0, -0.04, 0.01); sl.rotation.z = s * 0.3; arm.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.029, 0.22, 8), skMat);
        fa.position.set(-s * 0.045, -0.11, 0.18); fa.rotation.x = Math.PI / 2 - 0.35; fa.rotation.z = s * 0.34; arm.add(fa);
        upperBody.add(arm);
        return arm;
      };
      const leftArm = makeArm(-1);
      const rightArm = makeArm(1);

      const head = new THREE.Group();
      head.position.set(0, 0.57, 0.02);
      upperBody.add(head);
      addS(head, 0.142, skMat, 0, 0, 0, 0.96, 1.02, 0.98);
      if (hasGlasses) {
        [-0.048, 0.048].forEach((gx) => {
          const rm = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0055, 8, 16), frMat);
          rm.position.set(gx, 0.012, 0.14); head.add(rm);
          addBox(head, 0.006, 0.007, 0.13, frMat, Math.sign(gx) * 0.088, 0.012, 0.075);
        });
        addBox(head, 0.026, 0.007, 0.007, frMat, 0, 0.014, 0.142);
      }
      addS(head, 0.15, hrMat, 0, 0.015, -0.028, 1, 1, 1.03);
      addS(head, 0.075, hrMat, 0, -0.03, -0.185, 1.08, 0.92, 0.85);
      // Iconic arched white Thai nurse cap with 1 or 2 black stripes (ear-to-ear arch)
      const cg = new THREE.Group(); cg.position.set(0, 0.02, -0.025); cg.rotation.x = -0.26;
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.168, 0.184, 0.115, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), uMat);
      arch.rotation.x = -Math.PI / 2; cg.add(arch);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.166, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.48), uMat);
      back.position.set(0, 0.005, -0.045); back.scale.set(1.02, 1.02, 0.45); cg.add(back);
      if (capStripes === 2) {
        const stp1 = new THREE.Mesh(new THREE.CylinderGeometry(0.1818, 0.1858, 0.017, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), bMat);
        stp1.position.set(0, 0.002, 0.039); stp1.rotation.x = -Math.PI / 2; cg.add(stp1);
        const stp2 = new THREE.Mesh(new THREE.CylinderGeometry(0.1766, 0.1806, 0.017, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), bMat);
        stp2.position.set(0, 0.002, 0.006); stp2.rotation.x = -Math.PI / 2; cg.add(stp2);
      } else {
        const stp = new THREE.Mesh(new THREE.CylinderGeometry(0.181, 0.185, 0.026, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9), bMat);
        stp.position.set(0, 0.002, 0.032); stp.rotation.x = -Math.PI / 2; cg.add(stp);
      }
      head.add(cg);

      addDeskAnim({ upperBody, head, leftArm, rightArm }, phase, 'counter');
      return n;
    }

    function makeSeatedYellowStaff(phase = 0, hasGlasses = false) {
      const fs = new THREE.Group();
      const yTop = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72 });
      const ySk = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78 });
      const fSkin = new THREE.MeshStandardMaterial({ color: 0xf4c8a6, roughness: 0.66 });
      const fHair = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.52 });
      const frMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.55 });
      const addFSph = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
        const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
        m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
      };
      [-0.075, 0.075].forEach((lx) => {
        addBox(fs, 0.085, 0.055, 0.17, M.darkMetal, lx, 0.028, 0.31);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.038, 0.32, 10), fSkin);
        lg.position.set(lx, 0.21, 0.26); fs.add(lg);
      });
      addBox(fs, 0.32, 0.13, 0.36, ySk, 0, 0.56, 0.09);
      const skF = new THREE.Mesh(new THREE.CylinderGeometry(0.145, 0.175, 0.24, 14), ySk);
      skF.position.set(0, 0.43, 0.23); skF.scale.set(1.12, 1, 0.72); fs.add(skF);
      const fUpper = new THREE.Group(); fUpper.position.set(0, 0.62, -0.01); fs.add(fUpper);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.125, 0.12, 0.36, 14), yTop);
      tr.position.set(0, 0.2, 0); tr.scale.set(1.18, 1, 0.84); tr.castShadow = true; fUpper.add(tr);
      addFSph(fUpper, 0.14, yTop, 0, 0.35, 0, 1.32, 0.48, 0.78);
      const makeFArm = (s) => {
        const arm = new THREE.Group(); arm.position.set(s * 0.19, 0.32, 0.01);
        addFSph(arm, 0.068, yTop, 0, -0.01, 0.01, 0.92, 1.15, 0.95);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.035, 0.03, 0.22, 8), fSkin);
        fa.position.set(-s * 0.03, -0.155, 0.17); fa.rotation.x = Math.PI / 2 - 0.12; fa.rotation.z = s * 0.28; arm.add(fa);
        fUpper.add(arm); return arm;
      };
      const fLeftArm = makeFArm(-1);
      const fRightArm = makeFArm(1);
      const fHead = new THREE.Group(); fHead.position.set(0, 0.57, 0.02); fUpper.add(fHead);
      addFSph(fHead, 0.142, fSkin, 0, 0, 0, 0.96, 1.02, 0.98);
      if (hasGlasses) {
        [-0.048, 0.048].forEach((gx) => {
          const rm = new THREE.Mesh(new THREE.TorusGeometry(0.036, 0.0055, 8, 16), frMat);
          rm.position.set(gx, 0.012, 0.14); fHead.add(rm);
          addBox(fHead, 0.006, 0.007, 0.13, frMat, Math.sign(gx) * 0.088, 0.012, 0.075);
        });
        addBox(fHead, 0.026, 0.007, 0.007, frMat, 0, 0.014, 0.142);
      }
      addFSph(fHead, 0.15, fHair, 0, 0.02, -0.028, 1.0, 1.02, 1.03);
      const hTie = new THREE.Mesh(new THREE.TorusGeometry(0.048, 0.014, 8, 14), yTop);
      hTie.position.set(0, 0.02, -0.155); hTie.rotation.x = 0.25; fHead.add(hTie);
      addFSph(fHead, 0.082, fHair, 0, 0.025, -0.205, 1.05, 0.96, 0.88);
      addDeskAnim({ upperBody: fUpper, head: fHead, leftArm: fLeftArm, rightArm: fRightArm }, phase, 'counter');
      return fs;
    }

    const skinPalette = [0xf4c8a6, 0xe8b58f, 0xd8a07a, 0xf2c29d];
    const hairPalette = [0x1c1917, 0x292524, 0x44403c, 0x94a3b8, 0xcbd5e1];
    const makeM = (col, r = 0.76, m = 0.04) => new THREE.MeshStandardMaterial({ color: col, roughness: r, metalness: m });
    const addSphTo = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
      const m = new THREE.Mesh(new THREE.SphereGeometry(r, 12, 10), mat);
      m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m); return m;
    };

    function makeSeatedDoctor(idx) {
      const d = new THREE.Group();
      const female = idx % 3 === 1;
      const coatMat = makeM(0xf8fafc, 0.7);
      const shirtMat = makeM([0x38bdf8, 0xe0f2fe, 0x60a5fa, 0x99f6e4][idx % 4], 0.74);
      const pantMat = makeM(idx % 2 === 0 ? 0x1e293b : 0x334155, 0.8);
      const skinMat = makeM(skinPalette[idx % skinPalette.length], 0.66);
      const hairMat = makeM(idx % 4 === 3 ? 0x64748b : 0x1e1b18, 0.58);
      const stethMat = makeM(0x111827, 0.45, 0.25);

      [-0.085, 0.085].forEach((lx) => {
        addBox(d, 0.09, 0.06, 0.18, M.darkMetal, lx, 0.03, 0.31);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.052, 0.044, 0.34, 10), pantMat);
        lg.position.set(lx, 0.22, 0.26); d.add(lg);
        const th = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.054, 0.33, 10), pantMat);
        th.position.set(lx, 0.47, 0.12); th.rotation.x = Math.PI / 2; d.add(th);
      });
      addBox(d, 0.34, 0.13, 0.32, coatMat, 0, 0.55, 0.05);

      const upperBody = new THREE.Group();
      upperBody.position.set(0, 0.62, -0.01);
      d.add(upperBody);

      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.132, 0.41, 14), coatMat);
      tr.position.set(0, 0.22, 0); tr.scale.set(1.18, 1, 0.84); tr.castShadow = true; upperBody.add(tr);
      addBox(upperBody, 0.095, 0.34, 0.04, shirtMat, 0, 0.23, 0.115);
      if (!female) addBox(upperBody, 0.028, 0.24, 0.02, makeM(0x1d4ed8, 0.6), 0, 0.21, 0.136);
      addSphTo(upperBody, 0.155, coatMat, 0, 0.39, 0, 1.32, 0.48, 0.78);
      // Stethoscope around neck
      const st = new THREE.Mesh(new THREE.TorusGeometry(0.115, 0.011, 8, 16, Math.PI * 1.15), stethMat);
      st.position.set(0, 0.41, 0.03); st.rotation.x = Math.PI / 2 + 0.35; st.rotation.z = -Math.PI * 0.08; upperBody.add(st);
      const chest = new THREE.Mesh(new THREE.CylinderGeometry(0.022, 0.022, 0.012, 10), M.chrome);
      chest.position.set(0.06, 0.24, 0.142); chest.rotation.x = Math.PI / 2; upperBody.add(chest);

      const makeDocArm = (s) => {
        const arm = new THREE.Group();
        arm.position.set(s * 0.19, 0.37, 0.02);
        const ua = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.044, 0.23, 10), coatMat);
        ua.position.set(0, -0.1, 0.02); ua.rotation.x = -0.35; arm.add(ua);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.036, 0.24, 10), coatMat);
        fa.position.set(-s * 0.03, -0.21, 0.16); fa.rotation.x = Math.PI / 2 - 0.12; fa.rotation.z = s * 0.24; arm.add(fa);
        addSphTo(arm, 0.035, skinMat, -s * 0.08, -0.22, 0.27);
        upperBody.add(arm);
        return arm;
      };
      const leftArm = makeDocArm(-1);
      const rightArm = makeDocArm(1);

      const head = new THREE.Group();
      head.position.set(0, 0.62, 0.02);
      upperBody.add(head);
      addSphTo(head, 0.145, skinMat, 0, 0, 0, 0.96, 1.03, 0.98);
      if (female) {
        addSphTo(head, 0.154, hairMat, 0, 0.02, -0.03, 1.01, 1.02, 1.04);
        addSphTo(head, 0.078, hairMat, 0, 0, -0.19, 1.04, 0.92, 0.86);
      } else {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.15, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
        cap.position.set(0, 0.02, -0.025); cap.scale.set(1.01, 1.0, 1.04); head.add(cap);
      }
      if (idx % 2 === 0) {
        [-0.048, 0.048].forEach((gx) => {
          const rm = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 8, 14), stethMat);
          rm.position.set(gx, 0.01, 0.135); head.add(rm);
        });
      }
      addDeskAnim({ upperBody, head, leftArm, rightArm }, idx * 0.85, 'doctor');
      return d;
    }

    function makeScrubStaff(gender, hairStyle, holdBoard = false, patrol = null) {
      const s = new THREE.Group();
      const scMat = makeM(0x15803d, 0.78);
      const scDark = makeM(0x166534, 0.8);
      const skinMat = makeM(gender === 'male' ? 0xe6b48e : 0xf4c8a6, 0.66);
      const hairMat = makeM(0x1c1917, 0.6);
      const hScale = gender === 'male' ? 1.02 : 0.94;
      const wScale = gender === 'male' ? 1.04 : 0.92;
      const hipY = 0.78 * hScale;

      const makeLeg = (lx) => {
        const lg = new THREE.Group();
        lg.position.set(lx, hipY, 0);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.068 * wScale, 0.056 * wScale, 0.74 * hScale, 10), scMat);
        tube.position.y = -0.37 * hScale; tube.castShadow = true; lg.add(tube);
        addBox(lg, 0.1, 0.065, 0.21, M.darkMetal, 0, -hipY + 0.032, 0.03);
        s.add(lg);
        return lg;
      };
      const leftLeg = makeLeg(-0.095 * wScale);
      const rightLeg = makeLeg(0.095 * wScale);

      const body = new THREE.Group();
      body.position.set(0, hipY, 0);
      s.add(body);

      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.155 * wScale, 0.14 * wScale, 0.5 * hScale, 14), scMat);
      tr.position.set(0, 0.25 * hScale, 0); tr.scale.set(1.18, 1, 0.8); tr.castShadow = true; body.add(tr);
      addBox(body, 0.085, 0.09, 0.04, scDark, 0, 0.43 * hScale, 0.11);
      addBox(body, 0.065, 0.085, 0.014, M.white, -0.095 * wScale, 0.33 * hScale, 0.12);
      addSphTo(body, 0.165 * wScale, scMat, 0, 0.46 * hScale, 0, 1.28, 0.46, 0.78);

      const makeArm = (side) => {
        const arm = new THREE.Group();
        arm.position.set(side * 0.215 * wScale, 0.44 * hScale, 0.01);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.054, 0.048, 0.21, 10), scMat);
        sl.position.set(0, -0.06 * hScale, 0); sl.rotation.z = side * 0.18; arm.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.038, 0.032, 0.28, 10), skinMat);
        if (holdBoard && side === 1) {
          fa.position.set(-0.02 * wScale, -0.22 * hScale, 0.13); fa.rotation.x = Math.PI / 2 - 0.35; fa.rotation.z = 0.2;
          addBox(arm, 0.2, 0.26, 0.018, M.oak, -0.09 * wScale, -0.2 * hScale, 0.24);
          addBox(arm, 0.17, 0.22, 0.008, M.white, -0.09 * wScale, -0.2 * hScale, 0.254);
        } else {
          fa.position.set(side * 0.015 * wScale, -0.29 * hScale, 0.02); fa.rotation.x = -0.14;
        }
        arm.add(fa);
        body.add(arm);
        return arm;
      };
      const leftArm = makeArm(-1);
      const rightArm = makeArm(1);

      const head = new THREE.Group();
      head.position.set(0, 0.7 * hScale, 0);
      body.add(head);
      addSphTo(head, 0.145, skinMat, 0, 0, 0, 0.96, 1.03, 0.98);
      if (hairStyle === 'buzzcut') {
        const buzz = new THREE.Mesh(new THREE.SphereGeometry(0.149, 14, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), makeM(0x27272a, 0.92));
        buzz.position.set(0, 0.012, -0.008); buzz.scale.set(0.98, 1.02, 1.0); head.add(buzz);
      } else if (hairStyle === 'bun') {
        addSphTo(head, 0.154, hairMat, 0, 0.02, -0.02, 1.01, 1.02, 1.04);
        addSphTo(head, 0.078, hairMat, 0, 0.01, -0.185, 1.04, 0.94, 0.88);
      } else {
        addSphTo(head, 0.154, hairMat, 0, 0.02, -0.02, 1.01, 1.02, 1.04);
        const pt = new THREE.Mesh(new THREE.CylinderGeometry(0.042, 0.028, 0.22, 10), hairMat);
        pt.position.set(0, -0.09, -0.165); pt.rotation.x = 0.22; head.add(pt);
      }

      if (patrol && patrol.pts && patrol.pts.length > 1) {
        addRoomPatrol(s, { body, leftLeg, rightLeg, leftArm, rightArm, head }, patrol.pts, patrol.speed || 0.62, patrol.phase || 0, holdBoard);
      }
      return s;
    }

    function makeWheelchair() {
      const g = new THREE.Group();
      const seatMat = makeM(0x1e3a5f, 0.84);
      const tireMat = makeM(0x1e293b, 0.86);
      const chrome = M.chrome;
      addBox(g, 0.48, 0.05, 0.44, seatMat, 0, 0.49, 0.02);
      addBox(g, 0.48, 0.44, 0.05, seatMat, 0, 0.75, -0.2);
      [-0.25, 0.25].forEach((sx) => {
        const post = new THREE.Mesh(new THREE.CylinderGeometry(0.015, 0.015, 0.56, 8), chrome);
        post.position.set(sx, 0.74, -0.21); g.add(post);
        const hdl = new THREE.Mesh(new THREE.CylinderGeometry(0.016, 0.016, 0.14, 8), tireMat);
        hdl.position.set(sx, 1.02, -0.27); hdl.rotation.x = Math.PI / 2; g.add(hdl);
        addBox(g, 0.045, 0.03, 0.38, tireMat, sx, 0.69, 0.0);
        const fLeg = new THREE.Mesh(new THREE.CylinderGeometry(0.014, 0.014, 0.4, 8), chrome);
        fLeg.position.set(sx, 0.3, 0.22); g.add(fLeg);
        const fr = new THREE.Mesh(new THREE.CylinderGeometry(0.013, 0.013, 0.26, 8), chrome);
        fr.position.set(sx, 0.24, 0.31); fr.rotation.x = 0.55; g.add(fr);
        addBox(g, 0.15, 0.016, 0.13, tireMat, sx * 0.62, 0.13, 0.39);
        const cast = new THREE.Mesh(new THREE.CylinderGeometry(0.075, 0.075, 0.026, 12), tireMat);
        cast.position.set(sx, 0.075, 0.24); cast.rotation.z = Math.PI / 2; g.add(cast);
      });
      const buildRearWheel = (sx) => {
        const w = new THREE.Group(); w.position.set(sx, 0.3, -0.08);
        const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.02, 8, 22), tireMat);
        tire.rotation.y = Math.PI / 2; tire.castShadow = true; w.add(tire);
        const rim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.01, 8, 20), chrome);
        rim.rotation.y = Math.PI / 2; w.add(rim);
        for (let k = 0; k < 4; k++) {
          const sp = new THREE.Mesh(new THREE.CylinderGeometry(0.005, 0.005, 0.52, 6), chrome);
          sp.rotation.x = (k * Math.PI) / 4; w.add(sp);
        }
        g.add(w); return w;
      };
      const leftWheel = buildRearWheel(-0.295);
      const rightWheel = buildRearWheel(0.295);
      return { group: g, leftWheel, rightWheel };
    }

    function makeSeatedPatient(spec, pose = 'bench') {
      const g = new THREE.Group();
      const s = spec.scale || 1;
      g.scale.setScalar(s);
      const topMat = makeM(spec.top, 0.78);
      const botMat = makeM(spec.bot, 0.82);
      const skinMat = makeM(spec.skin, 0.68);
      const hairMat = makeM(spec.hair, 0.65);
      const seatY = pose === 'wheelchair' ? 0.5 : 0.44;
      [-0.085, 0.085].forEach((lx) => {
        addBox(g, 0.088, 0.055, 0.17, M.darkMetal, lx, pose === 'wheelchair' ? 0.16 : 0.028, pose === 'wheelchair' ? 0.37 : 0.31);
        const lg = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.04, pose === 'wheelchair' ? 0.28 : 0.34, 10), spec.skirt ? skinMat : botMat);
        lg.position.set(lx, pose === 'wheelchair' ? 0.33 : 0.22, pose === 'wheelchair' ? 0.3 : 0.26); g.add(lg);
        const th = new THREE.Mesh(new THREE.CylinderGeometry(0.058, 0.052, 0.31, 10), botMat);
        th.position.set(lx, seatY + 0.03, 0.13); th.rotation.x = Math.PI / 2; g.add(th);
      });
      addBox(g, 0.32, 0.12, 0.31, botMat, 0, seatY + 0.05, 0.04);
      const upperBody = new THREE.Group(); upperBody.position.set(0, seatY + 0.11, -0.02); g.add(upperBody);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.132, 0.125, 0.38, 12), topMat);
      tr.position.set(0, 0.2, 0); tr.scale.set(1.16, 1, 0.84); tr.castShadow = true; upperBody.add(tr);
      addSphTo(upperBody, 0.145, topMat, 0, 0.36, 0, 1.3, 0.48, 0.8);
      [-1, 1].forEach((side) => {
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.046, 0.042, 0.18, 8), topMat);
        sl.position.set(side * 0.18, 0.27, 0.02); sl.rotation.x = -0.3; upperBody.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.031, 0.22, 8), skinMat);
        if (pose === 'bp' && side === 1) {
          fa.position.set(0.14, 0.16, 0.28); fa.rotation.x = Math.PI / 2;
        } else {
          fa.position.set(side * 0.15, 0.13, 0.16); fa.rotation.x = Math.PI / 2 - 0.15; fa.rotation.z = side * 0.25;
        }
        upperBody.add(fa);
      });
      const head = new THREE.Group(); head.position.set(0, 0.57, 0.01); upperBody.add(head);
      addSphTo(head, 0.14, skinMat, 0, 0, 0, 0.96, 1.03, 0.98);
      if (spec.hairStyle === 'bun') {
        addSphTo(head, 0.148, hairMat, 0, 0.02, -0.02, 1.01, 1.02, 1.04);
        addSphTo(head, 0.072, hairMat, 0, 0.01, -0.175);
      } else if (spec.hairStyle === 'bob') {
        addSphTo(head, 0.152, hairMat, 0, 0.01, -0.025, 1.05, 1.04, 1.05);
      } else {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
        cap.position.set(0, 0.02, -0.01); head.add(cap);
      }
      return { group: g, head, upperBody };
    }

    function makeArticulatedPerson(spec, pushing = false) {
      const g = new THREE.Group();
      g.scale.setScalar(spec.scale || 1);
      const topMat = makeM(spec.top, 0.78);
      const botMat = makeM(spec.bot, 0.82);
      const skinMat = makeM(spec.skin, 0.68);
      const hairMat = makeM(spec.hair, 0.65);

      const makeLeg = (lx) => {
        const piv = new THREE.Group(); piv.position.set(lx, 0.76, 0);
        const lm = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.048, 0.72, 10), botMat);
        lm.position.set(0, -0.36, 0); lm.castShadow = true; piv.add(lm);
        addBox(piv, 0.09, 0.06, 0.18, M.darkMetal, 0, -0.73, 0.03);
        g.add(piv); return piv;
      };
      const leftLeg = makeLeg(-0.09);
      const rightLeg = makeLeg(0.09);
      const body = new THREE.Group(); body.position.set(0, 0.78, 0); g.add(body);
      const tr = new THREE.Mesh(new THREE.CylinderGeometry(0.142, 0.132, 0.48, 12), topMat);
      tr.position.set(0, 0.25, 0); tr.scale.set(1.16, 1, 0.82); tr.castShadow = true; body.add(tr);
      addSphTo(body, 0.155, topMat, 0, 0.46, 0, 1.28, 0.46, 0.8);

      const makeArm = (side) => {
        const piv = new THREE.Group(); piv.position.set(side * 0.2, 0.44, 0);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.043, 0.2, 8), topMat);
        sl.position.set(0, -0.1, 0); piv.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.28, 8), skinMat);
        fa.position.set(0, -0.32, 0.02); piv.add(fa);
        if (pushing) piv.rotation.x = -0.95;
        body.add(piv); return piv;
      };
      const leftArm = makeArm(-1);
      const rightArm = makeArm(1);
      const head = new THREE.Group(); head.position.set(0, 0.68, 0); body.add(head);
      addSphTo(head, 0.14, skinMat, 0, 0, 0, 0.96, 1.03, 0.98);
      if (spec.hairStyle === 'bun') {
        addSphTo(head, 0.148, hairMat, 0, 0.02, -0.02, 1.01, 1.02, 1.04);
        addSphTo(head, 0.072, hairMat, 0, 0.01, -0.175);
      } else if (spec.hairStyle === 'bob') {
        addSphTo(head, 0.152, hairMat, 0, 0.01, -0.025, 1.05, 1.04, 1.05);
      } else {
        const cap = new THREE.Mesh(new THREE.SphereGeometry(0.145, 12, 10, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
        cap.position.set(0, 0.02, -0.01); head.add(cap);
      }
      return { group: g, leftLeg, rightLeg, leftArm, rightArm, body, head };
    }

    function populateInterior(id, cx, cz) {
      const g = new THREE.Group(); g.position.set(cx, 0, cz);
      if (id.startsWith('exam')) {
        const n = Number(id.replace('exam', ''));
        addBox(g, 1.35, 0.72, 0.68, M.oak, -0.8, 0.36, 0.4);
        addBox(g, 0.46, 0.3, 0.04, M.screen, -0.7, 0.94, 0.45);
        addBox(g, 0.74, 0.14, 1.78, M.teal, 0.95, 0.7, -0.1);
        addBox(g, 0.68, 0.62, 1.7, M.white, 0.95, 0.31, -0.1);
        addBox(g, 0.72, 0.78, 0.48, M.porcelain, -1.2, 0.39, 1.45);
        // Seated Doctor behind desk
        addBox(g, 0.44, 0.08, 0.44, M.darkMetal, -0.78, 0.46, -0.32);
        addBox(g, 0.42, 0.44, 0.06, M.darkMetal, -0.78, 0.72, -0.52);
        const doc = makeSeatedDoctor(n); doc.position.set(-0.78, 0, -0.3); g.add(doc);
        // Consulting patient in select exam rooms
        if (n === 1 || n === 3 || n === 5 || n === 8) {
          addBox(g, 0.44, 0.44, 0.42, M.teal, -0.75, 0.22, 1.12);
          const cp = makeSeatedPatient({
            top: [0x60a5fa, 0xf472b6, 0x34d399, 0xfbbf24][n % 4],
            bot: 0x334155, skin: skinPalette[n % 4], hair: hairPalette[n % 5],
            hairStyle: n % 2 === 0 ? 'bob' : 'short', scale: 0.96,
          });
          cp.group.position.set(-0.75, 0, 1.12); cp.group.rotation.y = Math.PI; g.add(cp.group);
          const cpBaseY = cp.upperBody.position.y;
          roomUpdaters.push((dt, elapsed) => {
            cp.upperBody.position.y = cpBaseY + Math.sin(elapsed * 1.9 + n) * 0.006;
            cp.head.rotation.y = Math.sin(elapsed * 0.85 + n * 1.3) * 0.18;
          });
        }
        if (n === 9) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 16), M.red);
          tank.position.set(1.58, 0.42, -1.32); tank.castShadow = true; g.add(tank);
          addBox(g, 0.04, 0.32, 0.52, M.red, 1.82, 1.32, -1.32);
          const extBadge = makeFireExtSprite();
          extBadge.position.set(1.55, 2.72, -1.25); g.add(extBadge);
        }
      } else if (id === 'endoscopy') {
        addBox(g, 1.9, 0.72, 0.76, M.teal, -0.3, 0.36, 0.05);
        addBox(g, 0.68, 1.38, 0.56, M.white, -1.7, 0.69, -0.75);
        addBox(g, 0.62, 0.44, 0.05, M.screen, -1.7, 1.64, -0.72);
        addBox(g, 0.6, 0.85, 0.44, M.steel, 1.5, 0.42, -0.6);
        // Animated short & stout endoscopy staff with glasses, black-and-white curly hair, and green scrubs
        const st = new THREE.Group(); st.position.set(0.62, 0, 0.98); st.rotation.y = Math.PI - 0.3;
        const scMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78 });
        const skMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.68 });
        const hBk = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.88 });
        const hWh = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85 });
        const frMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 });
        const addSph = (parent, r, mat, x, y, z, sx = 1, sy = 1, sz = 1) => {
          const m = new THREE.Mesh(new THREE.SphereGeometry(r, 14, 12), mat);
          m.position.set(x, y, z); m.scale.set(sx, sy, sz); m.castShadow = true; parent.add(m);
        };
        const makeEndoLeg = (sx) => {
          const lg = new THREE.Group(); lg.position.set(sx, 0.48, 0);
          const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.105, 0.095, 0.4, 12), scMat);
          tube.position.y = -0.19; tube.castShadow = true; lg.add(tube);
          addBox(lg, 0.14, 0.09, 0.22, M.darkMetal, 0, -0.435, 0.03);
          st.add(lg); return lg;
        };
        const eLeftLeg = makeEndoLeg(-0.135);
        const eRightLeg = makeEndoLeg(0.135);
        const eBody = new THREE.Group(); eBody.position.set(0, 0.48, 0); st.add(eBody);
        addSph(eBody, 0.32, scMat, 0, 0.24, 0.02, 1.06, 0.94, 0.95);
        const tn = new THREE.Mesh(new THREE.CylinderGeometry(0.31, 0.34, 0.26, 16), scMat); tn.position.set(0, 0.09, 0.01); eBody.add(tn);
        addSph(eBody, 0.28, scMat, 0, 0.43, 0, 1.12, 0.52, 0.82);
        const makeEndoArm = (s) => {
          const arm = new THREE.Group(); arm.position.set(s * 0.35, 0.4, 0.02);
          const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.082, 0.078, 0.22, 10), scMat);
          sl.position.set(0, -0.04, 0); sl.rotation.z = s * 0.34; arm.add(sl);
          const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.06, 0.054, 0.22, 10), skMat);
          fa.position.set(s * 0.06, -0.21, 0.06); fa.rotation.z = s * 0.16; fa.rotation.x = -0.32; arm.add(fa);
          eBody.add(arm); return arm;
        };
        const eLeftArm = makeEndoArm(-1);
        const eRightArm = makeEndoArm(1);
        const eHead = new THREE.Group(); eHead.position.set(0, 0.71, 0); eBody.add(eHead);
        addSph(eHead, 0.185, skMat, 0, 0, 0, 1.03, 0.96, 1);
        [-0.068, 0.068].forEach((gx) => {
          const rm = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 16), frMat);
          rm.position.set(gx, 0.01, 0.182); eHead.add(rm);
        });
        addBox(eHead, 0.036, 0.014, 0.014, frMat, 0, 0.015, 0.184);
        [[0,0.19,0.02,0.072,0],[-0.08,0.17,0.07,0.066,1],[0.09,0.17,0.06,0.066,0],[-0.15,0.12,0.03,0.064,0],[0.15,0.12,0.03,0.064,1],[0,0.16,0.11,0.062,1],[-0.17,0.05,-0.03,0.062,1],[0.17,0.05,-0.03,0.062,0],[0,0.18,-0.08,0.072,1],[-0.08,0.15,-0.13,0.068,0],[0.08,0.15,-0.13,0.068,1],[-0.15,0.07,-0.11,0.066,0],[0.15,0.07,-0.11,0.066,1],[0,0.08,-0.16,0.07,0],[-0.09,0.03,-0.16,0.064,1],[0.09,0.03,-0.16,0.064,0],[0,-0.02,-0.17,0.062,1]].forEach(([x,y,z,r,c]) => addSph(eHead, r, c ? hWh : hBk, x, y, z));
        addRoomPatrol(st, { body: eBody, leftLeg: eLeftLeg, rightLeg: eRightLeg, leftArm: eLeftArm, rightArm: eRightArm, head: eHead }, [
          { x: 0.62, z: 0.98, pause: 1.8, look: Math.PI - 0.3 },
          { x: -0.78, z: 1.02, pause: 1.6, look: -Math.PI * 0.78 },
          { x: 1.18, z: 0.82, pause: 1.5, look: Math.PI * 0.84 },
        ], 0.48, 0.4, false);
        g.add(st);
      } else if (id === 'xray') {
        addBox(g, 2.1, 0.74, 0.8, M.darkMetal, -0.2, 0.37, 0.1);
        addBox(g, 2.5, 0.08, 0.12, M.steel, -0.2, 2.35, 0.1);
        addBox(g, 0.38, 0.38, 0.32, M.white, -0.2, 1.5, 0.1);
        addBox(g, 0.14, 1.95, 0.58, M.steel, 2.85, 0.98, 0);
        addBox(g, 0.08, 1.95, 1.9, M.leadGlass, -1.75, 0.98, -0.85);
        addBox(g, 0.68, 0.8, 1.3, M.white, -2.55, 0.4, -0.95);
        // Animated Male X-Ray staff with short buzzcut (skinhead) in green scrubs
        const xStaff = makeScrubStaff('male', 'buzzcut', false, {
          speed: 0.62, phase: 0.7,
          pts: [
            { x: 1.25, z: 0.85, pause: 1.8, look: -Math.PI * 0.72 },
            { x: 2.05, z: 0.05, pause: 1.6, look: Math.PI * 0.48 },
            { x: 1.35, z: 1.15, pause: 0.35 },
            { x: -0.95, z: 1.18, pause: 0.4 },
            { x: -1.15, z: 0.75, pause: 1.9, look: -Math.PI * 0.55 },
            { x: -0.95, z: 1.18, pause: 0.3 },
            { x: 1.35, z: 1.15, pause: 0.3 },
          ],
        });
        g.add(xStaff);
      } else if (id === 'washing') {
        addBox(g, 2.2, 0.82, 0.6, M.steel, -0.3, 0.41, -0.32);
        addBox(g, 0.68, 0.82, 0.55, M.white, 1.1, 0.41, -0.32);
      } else if (id === 'endo_cabinets') {
        [-0.52, 0.52].forEach((cxOff) => {
          addBox(g, 0.9, 2.02, 0.54, M.white, cxOff, 1.11, -0.1);
          addBox(g, 0.84, 0.18, 0.04, M.darkMetal, cxOff, 2.01, 0.16);
          addBox(g, 0.18, 0.06, 0.02, M.exitGreen, cxOff - 0.22, 2.01, 0.185);
          addBox(g, 0.82, 1.72, 0.03, M.clearGlass, cxOff, 1.06, 0.17);
          [-0.2, 0, 0.2].forEach((sx) => addBox(g, 0.04, 1.1, 0.04, M.darkMetal, cxOff + sx, 1.0, -0.06));
        });
        const ecSign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.04), makeSignMat('ตู้เครื่องมือส่องกล้อง', 'ENDOSCOPE CABINETS', '#ea580c', '#ffffff'));
        ecSign.position.set(0, 2.28, -0.08); g.add(ecSign);
      } else if (id === 'procedure') {
        addBox(g, 0.76, 0.72, 1.85, M.teal, 1.5, 0.36, -0.1);
        addBox(g, 0.58, 0.84, 0.42, M.steel, -0.3, 0.42, 0.6);
        addBox(g, 0.55, 1.72, 1.4, M.white, -3.15, 0.86, 0.7);
        // 2 Animated Female Procedure Room staff in green scrubs
        const pf1 = makeScrubStaff('female', 'bun', true, {
          speed: 0.56, phase: 0.2,
          pts: [
            { x: 0.52, z: 0.05, pause: 1.9, look: Math.PI * 0.48 },
            { x: 0.52, z: 1.25, pause: 0.4 },
            { x: 2.55, z: 1.15, pause: 1.4, look: -Math.PI * 0.65 },
            { x: 2.55, z: -0.45, pause: 1.8, look: -Math.PI * 0.48 },
            { x: 2.55, z: 1.15, pause: 0.35 },
            { x: 0.52, z: 1.25, pause: 0.35 },
          ],
        });
        g.add(pf1);
        const pf2 = makeScrubStaff('female', 'ponytail', false, {
          speed: 0.54, phase: 2.1,
          pts: [
            { x: -0.92, z: -0.05, pause: 1.7, look: -Math.PI * 0.2 },
            { x: -2.42, z: 0.15, pause: 1.6, look: -Math.PI * 0.5 },
            { x: -2.42, z: 1.48, pause: 1.5, look: -Math.PI * 0.55 },
            { x: -0.82, z: 1.48, pause: 1.4, look: Math.PI * 0.9 },
            { x: -2.42, z: 1.48, pause: 0.35 },
            { x: -2.42, z: 0.15, pause: 0.35 },
          ],
        });
        g.add(pf2);
      } else if (id === 'linen_cabinet') {
        addBox(g, 1.24, 1.88, 0.54, M.white, 0, 1.02, -0.06);
        addBox(g, 1.12, 1.24, 0.03, M.porcelain, 0, 1.26, -0.29);
        [0.64, 1.04, 1.44].forEach((sy, rIdx) => {
          addBox(g, 1.12, 0.025, 0.44, M.steel, 0, sy, -0.04);
          [-0.36, 0, 0.36].forEach((lx, cIdx) => {
            const lm = [M.teal, M.porcelain, M.blue][(rIdx + cIdx) % 3];
            addBox(g, 0.27, 0.22, 0.3, lm, lx, sy + 0.13, -0.02);
          });
        });
        addBox(g, 0.56, 1.28, 0.03, M.clearGlass, -0.3, 1.26, 0.215);
        addBox(g, 0.56, 1.28, 0.03, M.clearGlass, 0.3, 1.26, 0.215);
        const lcSign = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.04), makeSignMat('ตู้ผ้า', 'CLEAN LINEN', '#0d9488', '#ffffff'));
        lcSign.position.set(0, 2.1, -0.04); g.add(lcSign);
      } else if (id === 'changing1' || id === 'changing2') {
        addBox(g, 0.34, 0.05, 0.86, M.oak, 0.4, 0.44, 0);
        addBox(g, 0.54, 1.48, 0.04, M.chrome, 0.04, 1.12, -0.6);
        addBox(g, 0.32, 0.72, 0.06, M.teal, 0.08, 1.16, 0.54);
      } else if (id === 'patient_lockers') {
        addBox(g, 0.52, 0.08, 2.02, M.darkMetal, 0.16, 0.04, 0);
        addBox(g, 0.5, 1.84, 1.98, M.darkMetal, 0.16, 1.0, 0);
        addBox(g, 0.54, 0.04, 2.02, M.steel, 0.16, 1.94, 0);
        for (let c = 0; c < 5; c++) {
          const lz = -0.76 + c * 0.38;
          for (let t = 0; t < 5; t++) {
            const ly = 0.27 + t * 0.36;
            addBox(g, 0.032, 0.315, 0.345, (c + t) % 2 === 0 ? M.white : M.porcelain, -0.1, ly, lz);
            addBox(g, 0.024, 0.048, 0.024, M.chrome, -0.122, ly - 0.01, lz + 0.12);
          }
        }
        const lkSign = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 1.05), makeSignMat('ล็อกเกอร์ผู้ป่วย', 'PATIENT LOCKERS', '#0284c7', '#ffffff'));
        lkSign.position.set(0.16, 2.12, 0); g.add(lkSign);
      } else if (id === 'linen_bins') {
        const lids = [M.blue, M.blue, M.teal, M.yellow, M.yellow];
        [-1.0, -0.5, 0.0, 0.5, 1.0].forEach((bz, idx) => {
          addBox(g, 0.4, 0.045, 0.4, M.steel, 0.14, 0.075, bz);
          addBox(g, 0.38, 0.68, 0.38, M.white, 0.14, 0.44, bz);
          addBox(g, 0.41, 0.06, 0.41, lids[idx], 0.14, 0.81, bz);
          addBox(g, 0.1, 0.025, 0.18, M.darkMetal, -0.08, 0.08, bz);
        });
      } else if (id === 'nurse_station') {
        addBox(g, 8.46, 0.92, 0.84, M.white, 0, 0.46, -2.85);
        addBox(g, 8.5, 0.08, 0.94, M.green, 0, 0.95, -2.85);
        [-4.2, 0, 4.2].forEach((px) => addBox(g, 0.06, 1.18, 0.06, M.steel, px, 1.58, -3.25));
        addBox(g, 8.46, 0.07, 0.07, M.steel, 0, 2.15, -3.25);
        [-2.1, 2.1].forEach((bx, idx) => {
          addBox(g, 4.14, 0.84, 0.03, M.clearGlass, bx, 1.7, -3.25);
          addBox(g, 1.68, 0.3, 0.03, M.clearGlass, bx - 1.22, 1.13, -3.25);
          addBox(g, 1.68, 0.3, 0.03, M.clearGlass, bx + 1.22, 1.13, -3.25);
          const sign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.06), makeSignMat(idx === 0 ? 'ช่อง 2' : 'ช่อง 1', idx === 0 ? 'WINDOW 2' : 'WINDOW 1', '#15803d', '#ffffff'));
          sign.position.set(bx, 2.34, -3.25); g.add(sign);
          addBox(g, 0.46, 0.3, 0.04, M.screen, bx + 0.55, 1.2, -2.79);
          // Window 2 (west): Thai nurse; Window 1 (east): Yellow-uniform female staff
          addBox(g, 0.44, 0.08, 0.44, M.green, bx, 0.46, -1.99);
          addBox(g, 0.42, 0.44, 0.06, M.green, bx, 0.72, -1.79);
          const ws = idx === 0 ? makeSeatedNurse(0.4) : makeSeatedYellowStaff(2.5, false);
          ws.position.set(bx, 0, -2.01); ws.rotation.y = Math.PI; g.add(ws);
        });
      } else if (id === 'side_counter') {
        addBox(g, 0.86, 0.92, 3.52, M.white, 0.04, 0.46, 0);
        addBox(g, 0.96, 0.08, 3.58, M.green, 0.04, 0.95, 0);
        [-1.76, 0, 1.76].forEach((pz) => addBox(g, 0.06, 1.18, 0.06, M.steel, 0.44, 1.58, pz));
        addBox(g, 0.07, 0.07, 3.58, M.steel, 0.44, 2.15, 0);
        addBox(g, 0.03, 0.84, 3.46, M.clearGlass, 0.44, 1.7, 0);
        addBox(g, 0.03, 0.3, 1.32, M.clearGlass, 0.44, 1.13, -1.08);
        addBox(g, 0.03, 0.3, 1.32, M.clearGlass, 0.44, 1.13, 1.08);
        const s10 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 1.05), makeSignMat('เคาเตอร์ 10', 'COUNTER 10', '#15803d', '#ffffff'));
        s10.position.set(0.44, 2.34, 0); g.add(s10);
        [-0.82, 0.82].forEach((sz, sIdx) => {
          addBox(g, 0.04, 0.3, 0.46, M.screen, -0.02, 1.18, sz + 0.36);
          addBox(g, 0.44, 0.08, 0.44, M.green, -0.82, 0.46, sz);
          addBox(g, 0.06, 0.44, 0.42, M.green, -1.02, 0.72, sz);
          const isCornerDeskNurse = sz > 0;
          const nr10 = makeSeatedNurse(3.1 + sIdx * 1.45, isCornerDeskNurse, isCornerDeskNurse ? 2 : 1);
          nr10.position.set(-0.8, 0, sz); nr10.rotation.y = Math.PI / 2; g.add(nr10);
        });
      } else if (id === 'counter13') {
        addBox(g, 0.68, 0.05, 1.44, M.oak, 0.18, 0.74, 0);
        addBox(g, 0.05, 0.68, 1.38, M.white, 0.49, 0.36, 0);
        addBox(g, 0.6, 0.68, 0.36, M.white, 0.18, 0.36, 0.5);
        addBox(g, 0.04, 0.28, 0.44, M.screen, 0.26, 0.98, 0.24);
        const s13 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.56), makeSignMat('เคาเตอร์ 13', 'DESK 13', '#15803d', '#ffffff'));
        s13.position.set(0.46, 0.92, -0.34); g.add(s13);
        addBox(g, 0.44, 0.08, 0.44, M.green, -0.42, 0.46, -0.05);
        addBox(g, 0.06, 0.44, 0.42, M.green, -0.62, 0.72, -0.05);
        const fs13 = makeSeatedYellowStaff(3.4, true);
        fs13.position.set(-0.4, 0, -0.05); fs13.rotation.y = Math.PI / 2; g.add(fs13);
      } else if (id === 'counter12') {
        addBox(g, 0.68, 0.05, 1.44, M.oak, 0.18, 0.74, 0);
        addBox(g, 0.05, 0.68, 1.38, M.white, 0.49, 0.36, 0);
        addBox(g, 0.6, 0.68, 0.36, M.white, 0.18, 0.36, 0.5);
        addBox(g, 0.04, 0.28, 0.44, M.screen, 0.26, 0.98, 0.24);
        const s12 = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.56), makeSignMat('เคาเตอร์ 12', 'DESK 12', '#15803d', '#ffffff'));
        s12.position.set(0.46, 0.92, -0.34); g.add(s12);
        // Swivel chair + animated seated female staff (hair tied back in bun, yellow blouse & skirt)
        addBox(g, 0.44, 0.08, 0.44, M.green, -0.42, 0.46, -0.05);
        addBox(g, 0.06, 0.44, 0.42, M.green, -0.62, 0.72, -0.05);
        const fs = makeSeatedYellowStaff(2.3, false);
        fs.position.set(-0.4, 0, -0.05); fs.rotation.y = Math.PI / 2; g.add(fs);
      } else if (id === 'bp_station') {
        addBox(g, 0.74, 0.05, 2.3, M.oak, 0.88, 0.74, 0.15);
        [-0.45, 0.72].forEach((bz) => {
          addBox(g, 0.42, 0.24, 0.34, M.white, 0.84, 0.88, bz);
          const cuff = new THREE.Mesh(new THREE.CylinderGeometry(0.095, 0.095, 0.32, 16), M.blue);
          cuff.position.set(0.81, 0.94, bz); cuff.rotation.z = Math.PI / 2; g.add(cuff);
          addBox(g, 0.44, 0.45, 0.42, M.teal, -0.08, 0.32, bz);
        });
        addBox(g, 0.44, 0.08, 0.44, M.white, 0.88, 0.04, -1.42);
        const sbp = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.4, 0.04), makeSignMat('จุดวัดความดัน', 'BLOOD PRESSURE', '#0284c7', '#ffffff'));
        sbp.position.set(-0.82, 1.54, -1.35); g.add(sbp);
      } else if (id === 'head_room') {
        addBox(g, 1.4, 0.74, 0.72, M.oak, -0.2, 0.37, -0.2);
        addBox(g, 1.65, 1.82, 0.48, M.darkWood, -0.6, 0.91, 1.52);
      } else if (id === 'med_fridge_desk') {
        addBox(g, 0.72, 1.84, 0.64, M.white, -0.92, 1.0, -0.26);
        addBox(g, 0.68, 0.22, 0.04, M.blue, -0.92, 1.81, 0.05);
        addBox(g, 0.66, 1.54, 0.03, M.clearGlass, -0.92, 0.92, 0.06);
        addBox(g, 1.36, 0.05, 0.64, M.oak, 0.48, 0.74, -0.26);
        addBox(g, 0.36, 0.68, 0.56, M.white, 0.94, 0.36, -0.26);
        addBox(g, 0.48, 0.3, 0.04, M.screen, 0.43, 1.02, -0.43);
        addBox(g, 0.44, 0.45, 0.42, M.darkMetal, 0.43, 0.32, 0.3);
      } else if (id === 'surgery_booking') {
        addBox(g, 1.15, 0.72, 0.62, M.oak, -1.12, 0.36, -0.15);
        addBox(g, 1.55, 0.88, 0.05, M.porcelain, -0.95, 1.48, -1.82);
        addBox(g, 0.68, 0.14, 1.58, M.teal, 1.22, 0.7, 0.25);
        addBox(g, 0.62, 0.62, 1.5, M.white, 1.22, 0.31, 0.25);
        addBox(g, 0.48, 0.82, 0.52, M.white, 0.28, 0.44, -0.45);
        addBox(g, 0.52, 0.36, 0.05, M.screen, 0.28, 1.32, -0.45, Math.PI / 3);
        // Animated Doctor & consulting patient in Room 11
        addBox(g, 0.44, 0.08, 0.44, M.darkMetal, -1.12, 0.46, -0.82);
        addBox(g, 0.42, 0.44, 0.06, M.darkMetal, -1.12, 0.72, -1.02);
        const doc11 = makeSeatedDoctor(11); doc11.position.set(-1.12, 0, -0.8); g.add(doc11);
        addBox(g, 0.44, 0.44, 0.42, M.teal, -1.05, 0.22, 0.66);
        const p11 = makeSeatedPatient({ top: 0x0d9488, bot: 0x1e293b, skin: 0xe8b58f, hair: 0xcbd5e1, hairStyle: 'short', scale: 0.96 });
        p11.group.position.set(-1.05, 0, 0.66); p11.group.rotation.y = Math.PI; g.add(p11.group);
        const p11BaseY = p11.upperBody.position.y;
        roomUpdaters.push((dt, elapsed) => {
          p11.upperBody.position.y = p11BaseY + Math.sin(elapsed * 1.9 + 5.1) * 0.006;
          p11.head.rotation.y = Math.sin(elapsed * 0.8 + 5.1) * 0.18;
        });
      } else if (id === 'patient_restroom' || id === 'staff_restroom') {
        addBox(g, 0.46, 0.76, 0.56, M.porcelain, 0.6, 0.38, 1.35);
        addBox(g, 0.72, 0.78, 0.48, M.white, -0.9, 0.39, 0.1);
      } else if (id === 'dining') {
        addBox(g, 1.55, 0.74, 0.85, M.oak, -0.55, 0.37, 0.98);
        addBox(g, 1.1, 0.84, 0.56, M.white, 1.15, 0.42, 1.68);
        addBox(g, 0.68, 1.76, 0.68, M.steel, 2.05, 0.88, 1.52);
      } else if (id === 'storage') {
        [[1.6, -0.6], [1.6, 1.8], [-1.6, 0.6]].forEach(([x, z]) => {
          addBox(g, 0.56, 1.85, 2.05, M.darkMetal, x, 0.925, z);
          addBox(g, 0.48, 0.4, 1.8, M.cardboard, x, 0.55, z);
          addBox(g, 0.48, 0.4, 1.8, M.blue, x, 1.15, z);
        });
      } else if (id === 'trash_bins') {
        const cols = [M.green, M.yellow, M.blue, M.red];
        [-0.78, -0.26, 0.26, 0.78].forEach((bz, idx) => {
          addBox(g, 0.36, 0.64, 0.36, cols[idx], -0.15, 0.33, bz);
          addBox(g, 0.39, 0.14, 0.39, cols[idx], -0.15, 0.72, bz);
          addBox(g, 0.02, 0.22, 0.24, M.porcelain, 0.035, 0.42, bz);
        });
      } else if (id === 'waiting') {
        [-1.2, 0.55].forEach((z) => [-1.9, 1.8].forEach((x) => {
          const b = makeBench(4); b.position.set(x, 0, z); g.add(b);
        }));
        addBox(g, 1.6, 0.96, 0.06, M.screen, 0.1, 1.9, -2.25);
      } else if (id === 'elevator') {
        addBox(g, 1.48, 2.08, 0.08, M.steel, 0, 1.04, 0.76);
        addBox(g, 0.46, 0.16, 0.06, M.exitGreen, 0, 2.2, 0.84);
      } else if (id === 'fire_exit') {
        for (let i = 0; i < 6; i++) addBox(g, 2.0, 0.18, 0.26, M.steel, 0, 0.09 + i * 0.14, 0.65 - i * 0.22);
        addBox(g, 1.15, 2.02, 0.08, M.red, 0, 1.01, -0.78);
        addBox(g, 0.9, 0.34, 0.1, M.exitGreen, 0, 2.24, -0.82);
        const stairSp = makeFireStairsSprite();
        stairSp.position.set(0, 3.65, 0.05); g.add(stairSp);
      }
      return g;
    }

    const proxies = [], overlays = new Map(), roomMap = new Map();
    const roomSelect = document.getElementById('room-select');

    ROOMS.forEach((r) => {
      roomMap.set(r.id, r);
      const opt = document.createElement('option');
      opt.value = r.id; opt.textContent = r.nameTh + ' (' + r.categoryLabel + ')';
      roomSelect.appendChild(opt);

      const s = new THREE.Shape();
      if (!r.cutout) {
        s.moveTo(r.x1, -r.z1); s.lineTo(r.x2, -r.z1); s.lineTo(r.x2, -r.z2); s.lineTo(r.x1, -r.z2);
      } else if (Math.abs(r.cutout.x1 - r.x1) < 0.05 && Math.abs(r.cutout.z1 - r.z1) < 0.05) {
        s.moveTo(r.cutout.x2, -r.z1); s.lineTo(r.x2, -r.z1); s.lineTo(r.x2, -r.z2); s.lineTo(r.x1, -r.z2); s.lineTo(r.x1, -r.cutout.z2); s.lineTo(r.cutout.x2, -r.cutout.z2);
      } else if (Math.abs(r.cutout.x2 - r.x2) < 0.05 && Math.abs(r.cutout.z1 - r.z1) < 0.05) {
        s.moveTo(r.x1, -r.z1); s.lineTo(r.cutout.x1, -r.z1); s.lineTo(r.cutout.x1, -r.cutout.z2); s.lineTo(r.x2, -r.cutout.z2); s.lineTo(r.x2, -r.z2); s.lineTo(r.x1, -r.z2);
      } else {
        s.moveTo(r.x1, -r.z1); s.lineTo(r.x2, -r.z1); s.lineTo(r.x2, -r.z2); s.lineTo(r.cutout.x2, -r.z2); s.lineTo(r.cutout.x2, -r.cutout.z1); s.lineTo(r.x1, -r.cutout.z1);
      }
      s.closePath();

      const isNested = (r.id === 'washing' || r.id === 'head_room' || r.id === 'side_counter' || r.id === 'counter13' || r.id === 'counter12' || r.id === 'bp_station');
      const fy = isNested ? 0.036 : 0.02;
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2);
      const pad = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: r.floorColor, roughness: 0.72 }));
      pad.position.y = fy; pad.receiveShadow = true; scene.add(pad);

      const hl = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ color: r.accentColor, transparent: true, opacity: 0, depthWrite: false }));
      hl.position.y = fy + 0.015; scene.add(hl); overlays.set(r.id, hl);

      const proxy = new THREE.Mesh(geo, new THREE.MeshBasicMaterial({ visible: false }));
      proxy.position.y = fy + (isNested ? 0.08 : 0.04); proxy.layers.set(1); proxy.userData.roomId = r.id;
      scene.add(proxy); proxies.push(proxy);

      const w = r.x2 - r.x1, d = r.z2 - r.z1;
      const cx = (r.x1 + r.x2) / 2, cz = (r.z1 + r.z2) / 2;
      if (r.walled) {
        const dp = (side, len) => { const f = r.doors.find((x) => x.side === side); return f ? { pos: len / 2 + f.offset, w: f.width || 1.1 } : { pos: null, w: 1.1 }; };
        if (r.id === 'procedure' && r.cutout) {
          addDoorWall(r.cutout.x2, r.z1, r.x2, r.z1, (r.x2 - r.cutout.x2) * 0.58, 1.2, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z2, r.x2, r.z2, dp('south', w).pos, dp('south', w).w, M.wall, r.accentColor);
          addDoorWall(r.x2, r.z1, r.x2, r.z2, null, 1.1, M.wall, r.accentColor);
          addDoorWall(r.x1, r.cutout.z2, r.x1, r.z2, null, 1.1, M.wall, r.accentColor);
        } else if (r.id === 'dining' && r.cutout) {
          addDoorWall(r.x1, r.z1, r.cutout.x1, r.z1, (r.cutout.x1 - r.x1) / 2, 1.0, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z2, r.x2, r.z2, null, 1.1, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z1, r.x1, r.z2, null, 1.1, M.wall, r.accentColor);
          addDoorWall(r.x2, r.cutout.z2, r.x2, r.z2, null, 1.1, M.wall, r.accentColor);
        } else if (r.id === 'nurse_station' && r.cutout) {
          addDoorWall(r.x2, r.z1, r.x2, -1.6, 1.95, 1.1, M.wall, r.accentColor);
          addDoorWall(r.cutout.x2, r.z2, r.x2, r.z2, null, 1.1, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z1, r.x1, r.cutout.z1, (r.cutout.z1 - r.z1) * 0.52, 1.1, M.wall, r.accentColor);
        } else {
          addDoorWall(r.x1, r.z1, r.x2, r.z1, dp('north', w).pos, dp('north', w).w, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z2, r.x2, r.z2, dp('south', w).pos, dp('south', w).w, M.wall, r.accentColor);
          addDoorWall(r.x2, r.z1, r.x2, r.z2, dp('east', d).pos, dp('east', d).w, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z1, r.x1, r.z2, dp('west', d).pos, dp('west', d).w, M.wall, r.accentColor);
        }
      }
      scene.add(populateInterior(r.id, cx, cz));
      const [lx, lz] = r.labelPos || [cx, cz];
      const sp = makeLabel(r.nameTh, r.accentColor);
      if (r.id === 'linen_cabinet' || r.id === 'changing1' || r.id === 'changing2' || r.id === 'patient_lockers' || r.id === 'linen_bins' || r.id === 'trash_bins' || r.id === 'endo_cabinets' || r.id === 'med_fridge_desk') sp.scale.set(2.1, 0.54, 1);
      sp.position.set(lx, 3.05, lz);
      labelsGroup.add(sp);
    });

    // Corridor waiting chairs: 2 rows front of Counter 10, Exam 1-2, back-to-back Exam 3-6, front of Exam 9-7, Door 2 top wall row
    [-6.65, -5.45].forEach((bx) => {
      [-0.75, 1.25].forEach((bz) => {
        const b = makeBench(3); b.position.set(bx, 0, bz); b.rotation.y = -Math.PI / 2; scene.add(b);
      });
    });
    [-15.45, -11.05].forEach((bx) => {
      const b12 = makeBench(3); b12.position.set(bx, 0, 5.35); b12.rotation.y = Math.PI; scene.add(b12);
    });
    [-4.2, -0.9, 2.4, 5.7].forEach((bx) => {
      const bn = makeBench(4); bn.position.set(bx, 0, 4.21); bn.rotation.y = Math.PI; scene.add(bn);
      const bs = makeBench(4); bs.position.set(bx, 0, 4.69); bs.rotation.y = 0; scene.add(bs);
    });
    [-2.65, 1.8, 7.45].forEach((bx) => {
      const bf = makeBench(3); bf.position.set(bx, 0, 1.95); bf.rotation.y = 0; scene.add(bf);
    });
    [-2.8, 0.6, 7.4, 10.8, 14.0].forEach((bx) => {
      const bt = makeBench(4); bt.position.set(bx, 0, -11.15); bt.rotation.y = 0; scene.add(bt);
    });
    // Unlabeled wall-facing computer desk INSIDE behind Counter 10 (against inside face of z = 2.0 wall, NOT head_room wall)
    const c10Desk = new THREE.Group(); c10Desk.position.set(-11.0, 0, 1.6); c10Desk.rotation.y = Math.PI;
    addBox(c10Desk, 1.36, 0.05, 0.64, M.oak, 0, 0.74, 0);
    addBox(c10Desk, 0.36, 0.68, 0.56, M.white, 0.46, 0.36, 0);
    addBox(c10Desk, 0.48, 0.3, 0.04, M.screen, -0.05, 1.02, -0.17);
    addBox(c10Desk, 0.44, 0.45, 0.42, M.darkMetal, -0.05, 0.32, 0.56);
    const c10DeskStaff = makeSeatedYellowStaff(4.15, false);
    c10DeskStaff.position.set(-0.05, 0, 0.54); c10DeskStaff.rotation.y = Math.PI; c10Desk.add(c10DeskStaff);
    scene.add(c10Desk);
    // Long harmonious document table from Exam-1 computer desk (-14.20) to Counter 13 (-9.85) along z = 2.0 wall
    const longDoc = new THREE.Group(); longDoc.position.set(-12.025, 0, 2.4);
    addBox(longDoc, 4.35, 0.05, 0.6, M.oak, 0, 0.74, 0);
    addBox(longDoc, 4.26, 0.46, 0.04, M.white, 0, 0.48, -0.26);
    [-2.12, 0, 2.12].forEach((lx) => addBox(longDoc, 0.05, 0.72, 0.54, M.steel, lx, 0.36, 0));
    addBox(longDoc, 0.44, 0.68, 0.52, M.white, 0.96, 0.36, -0.02);
    // Alternating document stacks
    [[-1.74, 0.03, 0.08, M.blue], [-1.46, -0.04, -0.1, M.teal], [-0.46, 0.04, -0.06, M.green], [-0.18, -0.03, 0.12, M.blue], [1.04, 0.03, 0.07, M.teal], [1.32, -0.03, -0.09, M.green]].forEach(([px, pz, ry, fm]) => {
      addBox(longDoc, 0.24, 0.036, 0.32, M.porcelain, px, 0.785, pz, ry);
      addBox(longDoc, 0.25, 0.02, 0.33, fm, px + 0.01, 0.812, pz + 0.01, ry + 0.06);
    });
    // 3-tier & 2-tier desktop document tray shelves
    [[-1.02, 3], [1.82, 2]].forEach(([rx, tiers]) => {
      const th = tiers * 0.105 + 0.04;
      addBox(longDoc, 0.36, th, 0.02, M.darkMetal, rx, 0.765 + th / 2, -0.21);
      for (let t = 0; t < tiers; t++) {
        const ty = 0.795 + t * 0.105;
        addBox(longDoc, 0.34, 0.018, 0.3, M.white, rx, ty, -0.06);
        addBox(longDoc, 0.25, 0.028, 0.27, M.porcelain, rx, ty + 0.022, -0.05);
      }
    });
    // Upright ring-binder shelf organizer
    addBox(longDoc, 0.7, 0.34, 0.025, M.white, 0.38, 0.945, -0.23);
    [M.blue, M.teal, M.white, M.green, M.blue, M.teal].forEach((bm, idx) => {
      addBox(longDoc, 0.072, 0.3, 0.24, bm, 0.13 + idx * 0.1, 0.94, -0.09);
    });
    scene.add(longDoc);

    // Overhead Entrance 1 & 2 signs + Glowing Green Fire Exit signs (exact arrow direction toward บันไดหนีไฟ)
    const addOverheadSign = (frontMat, backMat, w, h, x, y, z, rotY = 0, topMat = null) => {
      const sg = new THREE.Group(); sg.position.set(x, y, z); sg.rotation.y = rotY;
      addBox(sg, w + 0.08, h + 0.06, 0.1, M.darkMetal, 0, 0, 0);
      const f1 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), frontMat); f1.position.z = 0.053; sg.add(f1);
      const f2 = new THREE.Mesh(new THREE.PlaneGeometry(w, h), backMat); f2.position.z = -0.053; f2.rotation.y = Math.PI; sg.add(f2);
      if (topMat) {
        const ft = new THREE.Mesh(new THREE.PlaneGeometry(w, 0.36), topMat);
        ft.position.y = h / 2 + 0.036; ft.rotation.x = -Math.PI / 2; sg.add(ft);
      }
      corridorSignsGroup.add(sg);
    };
    const ent1Mat = makeSignMat('ประตูทางเข้า 1', 'ENTRANCE 1', '#0369a1', '#ffffff', 0.3);
    const ent2Mat = makeSignMat('ประตู 2', 'ENTRANCE 2', '#0369a1', '#ffffff', 0.3);
    addOverheadSign(ent1Mat, ent1Mat, 1.55, 0.5, -6.5, 2.74, -4.6, 0);
    addOverheadSign(ent2Mat, ent2Mat, 1.4, 0.5, -4.8, 2.74, -10.05, Math.PI / 2);

    const exitLeftMat = makeFireExitMat('left');
    const exitRightMat = makeFireExitMat('right');
    [
      [-17.9, 6.2, Math.PI / 2],
      [-12.2, 3.85, 0],
      [1.2, 4.45, 0],
      [12.6, 2.9, 0],
      [5.6, -3.45, 0],
      [5.6, -9.9, 0],
      [-6.0, -2.0, Math.PI / 2],
      [17.6, -5.5, Math.PI / 2],
    ].forEach(([sx, sz, rotY]) => addOverheadSign(exitLeftMat, exitRightMat, 1.32, 0.48, sx, 2.68, sz, rotY, exitLeftMat));

    // Living Clinic Actors: Diverse seated patients, stationary & moving wheelchairs, and animated walking patients
    const livingGroup = new THREE.Group();
    const idleSeated = [];
    const movers = [];
    const pSpecs = [
      { top: 0x3b82f6, bot: 0x1e293b, skin: 0xf4c8a6, hair: 0x1c1917, hairStyle: 'short', scale: 1.0 },
      { top: 0xec4899, bot: 0x334155, skin: 0xe8b58f, hair: 0x1e1916, hairStyle: 'bun', skirt: true, scale: 0.92 },
      { top: 0x14b8a6, bot: 0x0f766e, skin: 0xd8a07a, hair: 0xcbd5e1, hairStyle: 'short', scale: 0.95 },
      { top: 0xf59e0b, bot: 0x475569, skin: 0xf2c29d, hair: 0x94a3b8, hairStyle: 'bob', scale: 0.9 },
      { top: 0x8b5cf6, bot: 0x1e293b, skin: 0xf4c8a6, hair: 0x292524, hairStyle: 'bun', scale: 0.93 },
      { top: 0x10b981, bot: 0x334155, skin: 0xe8b58f, hair: 0x1c1917, hairStyle: 'short', scale: 1.02 },
      { top: 0xf43f5e, bot: 0x475569, skin: 0xf2c29d, hair: 0x44403c, hairStyle: 'bob', skirt: true, scale: 0.91 },
      { top: 0x0ea5e9, bot: 0x1e293b, skin: 0xd8a07a, hair: 0xcbd5e1, hairStyle: 'short', scale: 0.96 },
    ];
    // Diverse seated waiting patients across lobby, BP station, Counter 10, Exam 1-2, Central wing, Exam 7-9, and Door 2
    [
      [-15.72, -8.55, 0, 'bench'], [-14.68, -8.55, 0, 'bench'], [-12.02, -8.55, 0, 'bench'], [-10.98, -8.55, 0, 'bench'],
      [-15.2, -6.8, 0, 'bench'], [-14.16, -6.8, 0, 'bench'], [-11.5, -6.8, 0, 'bench'],
      [-7.78, -6.58, Math.PI / 2, 'bp'], [-7.78, -5.41, Math.PI / 2, 'bp'],
      [-5.95, -2.25, -Math.PI / 2, 'bench'], [-5.95, -1.2, -Math.PI / 2, 'bench'],
      [-5.95, 0.85, -Math.PI / 2, 'bench'], [-5.95, 1.9, -Math.PI / 2, 'bench'],
      [-12.82, 2.75, 0, 'bench'], [-11.78, 2.75, 0, 'bench'],
      [-2.18, 4.18, Math.PI, 'bench'], [-0.62, 4.18, Math.PI, 'bench'], [1.92, 4.18, Math.PI, 'bench'], [3.48, 4.18, Math.PI, 'bench'],
      [-1.14, 5.1, 0, 'bench'], [0.42, 5.1, 0, 'bench'], [2.96, 5.1, 0, 'bench'],
      [7.15, 2.75, 0, 'bench'], [10.65, 2.75, 0, 'bench'], [13.55, 2.75, 0, 'bench'],
      [-1.52, -10.85, 0, 'bench'], [0.56, -10.85, 0, 'bench'], [4.28, -10.85, 0, 'bench'],
    ].forEach(([x, z, rotY, pose], idx) => {
      const p = makeSeatedPatient(pSpecs[idx % pSpecs.length], pose);
      p.group.position.set(x, 0, z); p.group.rotation.y = rotY;
      livingGroup.add(p.group);
      idleSeated.push({ head: p.head, upperBody: p.upperBody, phase: idx * 0.93 });
    });

    // 3 Stationary wheelchair patients
    [
      [-16.9, -7.25, Math.PI * 0.32, 2],
      [-6.65, 2.75, -Math.PI * 0.45, 7],
      [8.85, -10.75, Math.PI * 0.08, 3],
    ].forEach(([x, z, rotY, sIdx], idx) => {
      const wc = makeWheelchair();
      wc.group.position.set(x, 0, z); wc.group.rotation.y = rotY;
      const wp = makeSeatedPatient(pSpecs[sIdx], 'wheelchair');
      wc.group.add(wp.group); livingGroup.add(wc.group);
      idleSeated.push({ head: wp.head, upperBody: wp.upperBody, phase: 4.2 + idx * 1.3 });
    });

    // 2 Moving wheelchairs pushed by caregivers along verified collision-free corridor loops
    [
      {
        speed: 0.72, pIdx: 2, cIdx: 5,
        pts: [
          [-14.6, -5.45], [-8.8, -5.45], [-6.5, -4.6], [-4.5, -2.5], [-4.5, 3.05],
          [3.6, 3.05], [5.8, 3.05], [5.8, 6.15], [-3.8, 6.15], [-4.5, 3.05],
          [-4.5, -2.5], [-6.5, -4.6], [-8.8, -5.45],
        ],
      },
      {
        speed: 0.68, pIdx: 3, cIdx: 1,
        pts: [
          [-2.8, -9.75], [6.5, -9.75], [16.95, -9.75], [16.95, -3.45],
          [6.5, -3.45], [-4.5, -3.45], [-4.5, -9.75],
        ],
      },
    ].forEach((cfg, idx) => {
      const unit = new THREE.Group();
      const wc = makeWheelchair();
      const wp = makeSeatedPatient(pSpecs[cfg.pIdx], 'wheelchair');
      wc.group.add(wp.group); unit.add(wc.group);
      const cg = makeArticulatedPerson(pSpecs[cfg.cIdx], true);
      cg.group.position.set(0, 0, -0.62); unit.add(cg.group);
      unit.position.set(cfg.pts[0][0], 0, cfg.pts[0][1]);
      livingGroup.add(unit);
      movers.push({
        kind: 'wc', root: unit, person: cg, wc, pts: cfg.pts, speed: cfg.speed,
        seg: 0, prog: 0, pause: 0, phase: idx * 2.1,
      });
    });

    // 5 Animated walking patients across clinic corridors
    [
      { spec: pSpecs[0], speed: 0.92, pts: [[-16.2, -5.45], [-10.5, -5.45], [-6.5, -4.6], [-7.55, -2.2], [-7.55, 2.1], [-4.5, 2.8], [-4.5, -3.4], [-6.5, -4.6], [-10.5, -5.45]] },
      { spec: pSpecs[4], speed: 0.86, pts: [[-13.5, 3.95], [-6.8, 3.95], [-4.5, 3.05], [5.8, 3.05], [5.8, 6.15], [-4.2, 6.15], [-4.5, 3.95]] },
      { spec: pSpecs[2], speed: 0.78, pts: [[-4.5, -3.45], [5.2, -3.45], [16.95, -3.45], [16.95, -9.75], [5.2, -9.75], [-3.8, -9.75], [-4.5, -3.45]] },
      { spec: pSpecs[6], speed: 0.88, pts: [[6.2, 3.05], [14.6, 3.05], [14.6, 4.1], [6.2, 4.1], [5.8, 6.15], [-1.5, 6.15], [-1.5, 3.05]] },
      { spec: pSpecs[7], speed: 0.82, pts: [[-14.2, -5.45], [-11.8, -5.45], [-8.8, -5.45], [-11.8, -5.45]] },
    ].forEach((cfg, idx) => {
      const wp = makeArticulatedPerson(cfg.spec, false);
      wp.group.position.set(cfg.pts[0][0], 0, cfg.pts[0][1]);
      livingGroup.add(wp.group);
      movers.push({
        kind: 'walk', root: wp.group, person: wp, wc: null, pts: cfg.pts, speed: cfg.speed,
        seg: idx % cfg.pts.length, prog: 0, pause: 0, phase: idx * 1.4, holdsClipboardLeft: false,
      });
    });

    // Walking Thai Registered Nurses (white uniform + curved black-striped nurse cap + clipboard) & Green-Scrub Clinic Staff
    function makeWalkingNurse(skinHex) {
      const g = new THREE.Group();
      const uMat = new THREE.MeshStandardMaterial({ color: 0xf4f5fb, roughness: 0.62, side: THREE.DoubleSide });
      const bMat = new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.55, side: THREE.DoubleSide });
      const skinMat = makeM(skinHex, 0.65);
      const hairMat = makeM(0x1e1916, 0.52);
      const mkLeg = (lx) => {
        const lg = new THREE.Group(); lg.position.set(lx, 0.76, 0);
        const calf = new THREE.Mesh(new THREE.CylinderGeometry(0.048, 0.038, 0.68, 10), skinMat);
        calf.position.y = -0.36; lg.add(calf);
        addBox(lg, 0.088, 0.058, 0.19, M.porcelain, 0, -0.73, 0.03);
        g.add(lg); return lg;
      };
      const leftLeg = mkLeg(-0.082), rightLeg = mkLeg(0.082);
      const body = new THREE.Group(); body.position.set(0, 0.76, 0); g.add(body);
      const skirt = new THREE.Mesh(new THREE.CylinderGeometry(0.14, 0.185, 0.34, 14), uMat);
      skirt.position.y = -0.08; skirt.castShadow = true; body.add(skirt);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.135, 0.125, 0.44, 14), uMat);
      torso.position.y = 0.25; torso.scale.set(1.16, 1, 0.84); torso.castShadow = true; body.add(torso);
      addSphTo(body, 0.145, uMat, 0, 0.43, 0, 1.28, 0.46, 0.78);
      const mkArm = (side) => {
        const arm = new THREE.Group(); arm.position.set(side * 0.19, 0.42, 0);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.054, 0.16, 10), uMat);
        sl.position.y = -0.07; sl.rotation.z = side * 0.18; arm.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.034, 0.028, 0.27, 10), skinMat);
        if (side === -1) {
          fa.position.set(0.03, -0.22, 0.12); fa.rotation.x = Math.PI / 2 - 0.35; fa.rotation.z = -0.22;
          addBox(arm, 0.2, 0.26, 0.018, M.oak, 0.08, -0.2, 0.24);
          addBox(arm, 0.17, 0.22, 0.008, M.white, 0.08, -0.2, 0.254);
        } else {
          fa.position.set(0.01, -0.27, 0.02); fa.rotation.x = -0.1;
        }
        arm.add(fa); body.add(arm); return arm;
      };
      const leftArm = mkArm(-1), rightArm = mkArm(1);
      const head = new THREE.Group(); head.position.set(0, 0.64, 0); body.add(head);
      addSphTo(head, 0.138, skinMat, 0, 0, 0, 0.96, 1.02, 0.98);
      addSphTo(head, 0.146, hairMat, 0, 0.016, -0.025, 1, 1, 1.03);
      addSphTo(head, 0.072, hairMat, 0, -0.02, -0.175, 1.06, 0.92, 0.85);
      const cg = new THREE.Group(); cg.position.set(0, 0.022, -0.022); cg.rotation.x = -0.26;
      const arch = new THREE.Mesh(new THREE.CylinderGeometry(0.162, 0.178, 0.11, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9), uMat);
      arch.rotation.x = -Math.PI / 2; cg.add(arch);
      const back = new THREE.Mesh(new THREE.SphereGeometry(0.16, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.48), uMat);
      back.position.set(0, 0.005, -0.042); back.scale.set(1.02, 1.02, 0.45); cg.add(back);
      const stp = new THREE.Mesh(new THREE.CylinderGeometry(0.175, 0.179, 0.025, 18, 1, true, -Math.PI * 0.45, Math.PI * 0.9), bMat);
      stp.position.set(0, 0.002, 0.03); stp.rotation.x = -Math.PI / 2; cg.add(stp);
      head.add(cg);
      return { group: g, leftLeg, rightLeg, leftArm, rightArm, body, head };
    }

    function makeWalkingScrubStaff(skinHex) {
      const g = new THREE.Group();
      const scMat = makeM(0x15803d, 0.78);
      const skinMat = makeM(skinHex, 0.66);
      const hairMat = makeM(0x1c1917, 0.58);
      const mkLeg = (lx) => {
        const lg = new THREE.Group(); lg.position.set(lx, 0.78, 0);
        const tube = new THREE.Mesh(new THREE.CylinderGeometry(0.064, 0.054, 0.72, 10), scMat);
        tube.position.y = -0.36; tube.castShadow = true; lg.add(tube);
        addBox(lg, 0.095, 0.06, 0.2, M.darkMetal, 0, -0.75, 0.03);
        g.add(lg); return lg;
      };
      const leftLeg = mkLeg(-0.09), rightLeg = mkLeg(0.09);
      const body = new THREE.Group(); body.position.set(0, 0.78, 0); g.add(body);
      const torso = new THREE.Mesh(new THREE.CylinderGeometry(0.15, 0.136, 0.48, 14), scMat);
      torso.position.y = 0.24; torso.scale.set(1.16, 1, 0.8); torso.castShadow = true; body.add(torso);
      addBox(body, 0.062, 0.08, 0.014, M.white, -0.09, 0.31, 0.12);
      const mkArm = (side) => {
        const arm = new THREE.Group(); arm.position.set(side * 0.205, 0.42, 0);
        const sl = new THREE.Mesh(new THREE.CylinderGeometry(0.05, 0.046, 0.18, 10), scMat);
        sl.position.y = -0.07; sl.rotation.z = side * 0.16; arm.add(sl);
        const fa = new THREE.Mesh(new THREE.CylinderGeometry(0.036, 0.03, 0.27, 10), skinMat);
        fa.position.set(side * 0.01, -0.28, 0.02); arm.add(fa);
        body.add(arm); return arm;
      };
      const leftArm = mkArm(-1), rightArm = mkArm(1);
      const head = new THREE.Group(); head.position.set(0, 0.67, 0); body.add(head);
      addSphTo(head, 0.142, skinMat, 0, 0, 0, 0.96, 1.03, 0.98);
      const cap = new THREE.Mesh(new THREE.SphereGeometry(0.148, 12, 8, 0, Math.PI * 2, 0, Math.PI * 0.56), hairMat);
      cap.position.set(0, 0.018, -0.01); head.add(cap);
      return { group: g, leftLeg, rightLeg, leftArm, rightArm, body, head };
    }

    // 2 Walking Thai Nurses & 1 Walking Green-Scrub Clinic Staff patrolling clinic corridors
    [
      {
        person: makeWalkingNurse(0xf4c8a6), speed: 0.94, holdsClipboardLeft: true,
        pts: [[-7.55, -3.1], [-7.55, 2.05], [-4.5, 3.05], [3.4, 3.05], [5.8, 3.05], [5.8, 6.15], [-3.9, 6.15], [-4.5, 3.05], [-4.5, -3.45], [-6.5, -4.6]],
      },
      {
        person: makeWalkingNurse(0xe8b58f), speed: 0.88, holdsClipboardLeft: true,
        pts: [[-10.2, -5.45], [-6.5, -4.6], [-4.5, -3.45], [-4.5, -9.75], [4.8, -9.75], [14.5, -9.75], [4.8, -9.75], [-4.5, -9.75], [-4.5, -3.45], [-6.5, -4.6]],
      },
      {
        person: makeWalkingScrubStaff(0xe8b58f), speed: 0.9, holdsClipboardLeft: false,
        pts: [[2.5, -9.75], [16.95, -9.75], [16.95, -3.45], [5.5, -3.45], [-4.5, -3.45], [-4.5, -9.75]],
      },
    ].forEach((cfg, idx) => {
      cfg.person.group.position.set(cfg.pts[0][0], 0, cfg.pts[0][1]);
      livingGroup.add(cfg.person.group);
      movers.push({
        kind: 'walk', root: cfg.person.group, person: cfg.person, wc: null, pts: cfg.pts, speed: cfg.speed,
        seg: idx % cfg.pts.length, prog: 0, pause: 0, phase: 3.7 + idx * 1.8, holdsClipboardLeft: cfg.holdsClipboardLeft,
      });
    });
    scene.add(livingGroup);

    function updateLivingActors(dt, elapsed) {
      for (let i = 0; i < roomUpdaters.length; i++) roomUpdaters[i](dt, elapsed);
      for (let i = 0; i < idleSeated.length; i++) {
        const it = idleSeated[i];
        it.upperBody.position.y = (it.upperBody.userData.baseY ?? (it.upperBody.userData.baseY = it.upperBody.position.y)) + Math.sin(elapsed * 1.9 + it.phase) * 0.006;
        it.head.rotation.y = Math.sin(elapsed * 0.75 + it.phase) * 0.22;
      }
      for (let i = 0; i < movers.length; i++) {
        const m = movers[i];
        if (m.pause > 0) {
          m.pause -= dt;
          m.person.leftLeg.rotation.x *= 0.85; m.person.rightLeg.rotation.x *= 0.85;
          continue;
        }
        const a = m.pts[m.seg], b = m.pts[(m.seg + 1) % m.pts.length];
        const dx = b[0] - a[0], dz = b[1] - a[1], len = Math.hypot(dx, dz) || 1;
        m.prog += (m.speed * dt) / len;
        if (m.prog >= 1) {
          m.prog = 0; m.seg = (m.seg + 1) % m.pts.length;
          if (m.seg % 3 === 0) m.pause = 0.75;
        }
        const ca = m.pts[m.seg], cb = m.pts[(m.seg + 1) % m.pts.length];
        const nx = ca[0] + (cb[0] - ca[0]) * m.prog;
        const nz = ca[1] + (cb[1] - ca[1]) * m.prog;
        m.root.position.set(nx, 0, nz);
        const targetYaw = Math.atan2(cb[0] - ca[0], cb[1] - ca[1]);
        let diff = targetYaw - m.root.rotation.y;
        while (diff > Math.PI) diff -= Math.PI * 2;
        while (diff < -Math.PI) diff += Math.PI * 2;
        m.root.rotation.y += diff * Math.min(1, dt * 7);
        const stride = Math.sin(elapsed * (m.kind === 'wc' ? 5.2 : 6.4) + m.phase);
        m.person.leftLeg.rotation.x = stride * 0.44;
        m.person.rightLeg.rotation.x = -stride * 0.44;
        if (m.kind === 'walk') {
          m.person.leftArm.rotation.x = m.holdsClipboardLeft ? 0 : -stride * 0.34;
          m.person.rightArm.rotation.x = stride * 0.34;
        } else if (m.wc) {
          const rotStep = (m.speed * dt) / 0.28;
          m.wc.leftWheel.rotation.x += rotStep;
          m.wc.rightWheel.rotation.x += rotStep;
        }
        m.person.body.position.y = (m.person.body.userData.baseY ?? (m.person.body.userData.baseY = m.person.body.position.y)) + Math.abs(stride) * 0.024;
      }
    }

    // Interactive HUD & Camera
    let selectedId = null, hoveredId = null, animCam = false, wallTarget = 1, wallCur = 1;
    const camTo = new THREE.Vector3(), lookTo = new THREE.Vector3();
    const ray = new THREE.Raycaster(); ray.layers.set(1);
    const mouse = new THREE.Vector2();

    function refreshHighlights() {
      overlays.forEach((m, id) => {
        m.material.opacity = id === selectedId ? 0.34 : id === hoveredId ? 0.18 : 0;
      });
    }

    function selectRoom(id, fly = true) {
      selectedId = id; roomSelect.value = id || ''; refreshHighlights();
      const panel = document.getElementById('room-panel');
      const r = id ? roomMap.get(id) : null;
      if (!r) { panel.style.display = 'none'; return; }
      panel.style.display = 'block';
      document.getElementById('rp-title').textContent = r.nameTh + ' — ' + r.nameEn;
      document.getElementById('rp-meta').textContent = r.categoryLabel + ' · ขนาด ' + (r.x2 - r.x1).toFixed(1) + ' × ' + (r.z2 - r.z1).toFixed(1) + ' ม.';
      document.getElementById('rp-desc').textContent = r.description;
      document.getElementById('rp-equip').innerHTML = r.equipment.map((e) => '<span>• ' + e + '</span>').join('');
      const note = document.getElementById('rp-note');
      note.textContent = r.highlightNote || '';
      note.style.display = r.highlightNote ? 'block' : 'none';
      if (fly) {
        const [cx, cz] = r.labelPos || [(r.x1 + r.x2) / 2, (r.z1 + r.z2) / 2];
        const [ox, oy, oz] = r.cameraOffset || [0, 6.8, 6.0];
        lookTo.set(cx, 0.4, cz); camTo.set(cx + ox, oy, cz + oz); animCam = true;
      }
    }

    // Build preset buttons
    const presetHost = document.getElementById('preset-buttons');
    CAMERA_PRESETS.forEach((p, idx) => {
      const b = document.createElement('button');
      b.className = 'ctrl' + (idx === 0 ? ' active' : '');
      b.textContent = p.label;
      b.onclick = () => {
        presetHost.querySelectorAll('button').forEach((x) => x.classList.remove('active'));
        b.classList.add('active');
        camTo.set(...p.position); lookTo.set(...p.target); animCam = true;
      };
      presetHost.appendChild(b);
    });

    roomSelect.onchange = (e) => selectRoom(e.target.value || null, true);
    document.getElementById('rp-close').onclick = () => selectRoom(null, false);
    document.getElementById('btn-cutaway').onclick = (e) => {
      wallTarget = wallTarget < 0.5 ? 1 : 0.34;
      e.target.classList.toggle('active', wallTarget < 0.5);
    };
    document.getElementById('btn-labels').onclick = (e) => {
      labelsGroup.visible = !labelsGroup.visible;
      e.target.classList.toggle('active', labelsGroup.visible);
    };
    document.getElementById('btn-collapse').onclick = (e) => {
      const wrap = document.getElementById('dock-wrap');
      const c = wrap.classList.toggle('collapsed');
      e.target.textContent = c ? '▴ แสดงแผงควบคุม' : '▾ ซ่อนแผงควบคุม';
    };

    controls.addEventListener('start', () => { animCam = false; });
    const tip = document.getElementById('hover-tip');
    let downPt = { x: 0, y: 0 };
    renderer.domElement.addEventListener('pointerdown', (e) => { downPt = { x: e.clientX, y: e.clientY }; });
    renderer.domElement.addEventListener('pointermove', (e) => {
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(proxies, false)[0];
      hoveredId = hit ? hit.object.userData.roomId : null;
      renderer.domElement.style.cursor = hoveredId ? 'pointer' : 'grab';
      refreshHighlights();
      if (hoveredId) {
        const r = roomMap.get(hoveredId);
        tip.textContent = r.nameTh + ' · ' + r.categoryLabel;
        tip.style.left = (e.clientX + 14) + 'px'; tip.style.top = (e.clientY - 12) + 'px'; tip.style.display = 'block';
      } else { tip.style.display = 'none'; }
    });
    renderer.domElement.addEventListener('pointerup', (e) => {
      if (Math.hypot(e.clientX - downPt.x, e.clientY - downPt.y) > 6) return;
      mouse.x = (e.clientX / window.innerWidth) * 2 - 1;
      mouse.y = -(e.clientY / window.innerHeight) * 2 + 1;
      ray.setFromCamera(mouse, camera);
      const hit = ray.intersectObjects(proxies, false)[0];
      selectRoom(hit ? hit.object.userData.roomId : null, Boolean(hit));
    });

    window.addEventListener('resize', () => {
      camera.aspect = window.innerWidth / window.innerHeight;
      camera.updateProjectionMatrix();
      renderer.setSize(window.innerWidth, window.innerHeight);
    });

    let prev = performance.now();
    let elapsedSim = 0;
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
      elapsedSim += dt;
      updateLivingActors(dt, elapsedSim);
      if (animCam) {
        camera.position.x = THREE.MathUtils.damp(camera.position.x, camTo.x, 6, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, camTo.y, 6, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, camTo.z, 6, dt);
        controls.target.x = THREE.MathUtils.damp(controls.target.x, lookTo.x, 6, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, lookTo.y, 6, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, lookTo.z, 6, dt);
        if (camera.position.distanceToSquared(camTo) < 0.002) animCam = false;
      }
      wallCur = THREE.MathUtils.damp(wallCur, wallTarget, 8, dt);
      wallsGroup.scale.y = wallCur;
      labelsGroup.position.y = (wallCur - 1) * 1.45;
      corridorSignsGroup.position.y = (wallCur - 1) * 1.45;
      controls.update();
      renderer.render(scene, camera);
    }
    requestAnimationFrame(animate);
  </script>
</body>
</html>`;
}

export function downloadStandaloneHtml(): void {
  const html = buildStandaloneHtml();
  const blob = new Blob([html], { type: 'text/html;charset=utf-8' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url;
  a.download = 'clinic-3d-map.html';
  document.body.appendChild(a);
  a.click();
  document.body.removeChild(a);
  URL.revokeObjectURL(url);
}
