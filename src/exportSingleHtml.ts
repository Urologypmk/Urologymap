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
  <title>แผนที่ห้องตรวจโรค 3 มิติ (Interactive 3D Clinic Map)</title>
  <link rel="preconnect" href="https://fonts.googleapis.com" />
  <link rel="preconnect" href="https://fonts.gstatic.com" crossorigin />
  <link href="https://fonts.googleapis.com/css2?family=Noto+Sans+Thai:wght@400;500;600;700&family=Plus+Jakarta+Sans:wght@500;600;700&display=swap" rel="stylesheet" />
  <style>
    * { box-sizing: border-box; margin: 0; padding: 0; }
    html, body {
      width: 100%; height: 100%; overflow: hidden;
      font-family: "Noto Sans Thai", "Plus Jakarta Sans", system-ui, sans-serif;
      background: #e6edf4; color: #0f172a;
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
    <h1>แผนที่ห้องตรวจโรค 3 มิติ</h1>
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
    scene.background = new THREE.Color(0xe6edf4);
    scene.fog = new THREE.FogExp2(0xe6edf4, 0.0068);

    const camera = new THREE.PerspectiveCamera(42, window.innerWidth / window.innerHeight, 0.2, 220);
    camera.position.set(...CAMERA_PRESETS[0].position);

    const renderer = new THREE.WebGLRenderer({ antialias: true, powerPreference: 'high-performance' });
    renderer.outputColorSpace = THREE.SRGBColorSpace;
    renderer.toneMapping = THREE.ACESFilmicToneMapping;
    renderer.toneMappingExposure = 1.06;
    renderer.setPixelRatio(Math.min(window.devicePixelRatio, 2));
    renderer.setSize(window.innerWidth, window.innerHeight);
    renderer.shadowMap.enabled = true;
    renderer.shadowMap.type = THREE.PCFSoftShadowMap;
    container.appendChild(renderer.domElement);

    const maxAniso = renderer.capabilities.getMaxAnisotropy();
    const pmrem = new THREE.PMREMGenerator(renderer);
    scene.environment = pmrem.fromScene(new RoomEnvironment(), 0.04).texture;
    pmrem.dispose();

    const hemi = new THREE.HemisphereLight(0xf0f7ff, 0x94a3b8, 0.85);
    hemi.position.set(0, 32, 0);
    scene.add(hemi);

    const key = new THREE.DirectionalLight(0xfff6e8, 1.45);
    key.position.set(18, 34, 22);
    key.castShadow = true;
    key.shadow.mapSize.set(2048, 2048);
    key.shadow.camera.left = -25; key.shadow.camera.right = 25;
    key.shadow.camera.top = 18; key.shadow.camera.bottom = -18;
    key.shadow.bias = -0.0005; key.shadow.normalBias = 0.025;
    scene.add(key);

    const rim = new THREE.DirectionalLight(0xdbeafe, 0.55);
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

    // Materials
    const M = {
      white: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.45, metalness: 0.05 }),
      oak: new THREE.MeshStandardMaterial({ color: 0xd4a373, roughness: 0.62 }),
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
      wall: new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.72 }),
      outerWall: new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.68 }),
      frame: new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.32, metalness: 0.6 }),
    };

    const addBox = (parent, w, h, d, mat, x, y, z, rotY = 0) => {
      const m = new THREE.Mesh(new THREE.BoxGeometry(w, h, d), mat);
      m.position.set(x, y, z); m.rotation.y = rotY;
      m.castShadow = true; m.receiveShadow = true;
      parent.add(m); return m;
    };

    // Base plinth & tiled floor
    const ground = new THREE.Mesh(new THREE.PlaneGeometry(180, 180), new THREE.MeshStandardMaterial({ color: 0xdce4ee, roughness: 0.92 }));
    ground.rotation.x = -Math.PI / 2; ground.position.y = -0.42; ground.receiveShadow = true;
    scene.add(ground);
    addBox(scene, FLOOR_BOUNDS.width + 1.2, 0.4, FLOOR_BOUNDS.depth + 1.2, M.darkMetal, 0, -0.21, 0);

    const tileCanvas = document.createElement('canvas');
    tileCanvas.width = 256; tileCanvas.height = 256;
    const tCtx = tileCanvas.getContext('2d');
    tCtx.fillStyle = '#e7edf3'; tCtx.fillRect(0, 0, 256, 256);
    tCtx.fillStyle = '#edf2f7'; tCtx.fillRect(0, 0, 128, 128); tCtx.fillRect(128, 128, 128, 128);
    tCtx.strokeStyle = 'rgba(148,163,184,0.3)'; tCtx.lineWidth = 2; tCtx.strokeRect(0, 0, 128, 128); tCtx.strokeRect(128, 128, 128, 128);
    const tileTex = new THREE.CanvasTexture(tileCanvas);
    tileTex.colorSpace = THREE.SRGBColorSpace; tileTex.anisotropy = maxAniso;
    tileTex.wrapS = tileTex.wrapT = THREE.RepeatWrapping; tileTex.repeat.set(20, 12);
    const mainFloor = new THREE.Mesh(new THREE.PlaneGeometry(FLOOR_BOUNDS.width, FLOOR_BOUNDS.depth), new THREE.MeshStandardMaterial({ map: tileTex, roughness: 0.52 }));
    mainFloor.rotation.x = -Math.PI / 2; mainFloor.receiveShadow = true;
    scene.add(mainFloor);

    const wallsGroup = new THREE.Group();
    scene.add(wallsGroup);
    const labelsGroup = new THREE.Group();
    scene.add(labelsGroup);

    const WALL_H = 2.45, WALL_T = 0.14, DOOR_H = 2.08;
    const addWallSeg = (x1, z1, x2, z2, mat, h = WALL_H, by = 0, t = WALL_T) => {
      const len = Math.hypot(x2 - x1, z2 - z1);
      if (len < 0.04) return;
      const m = new THREE.Mesh(new THREE.BoxGeometry(len, h, t), mat);
      m.position.set((x1 + x2) / 2, by + h / 2, (z1 + z2) / 2);
      m.rotation.y = -Math.atan2(z2 - z1, x2 - x1);
      m.castShadow = true; m.receiveShadow = true;
      wallsGroup.add(m);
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
      addWallSeg(sx1, sz1, sx2, sz2, mat, WALL_H - DOOR_H, DOOR_H);
      if (capMat) addWallSeg(x1, z1, x2, z2, capMat, 0.09, WALL_H, WALL_T + 0.03);
    };

    // Outer perimeter & corridor partitions
    addWallSeg(FLOOR_BOUNDS.x1, FLOOR_BOUNDS.z1, FLOOR_BOUNDS.x2, FLOOR_BOUNDS.z1, M.outerWall);
    addWallSeg(FLOOR_BOUNDS.x2, FLOOR_BOUNDS.z1, FLOOR_BOUNDS.x2, FLOOR_BOUNDS.z2, M.outerWall);
    addWallSeg(FLOOR_BOUNDS.x1, FLOOR_BOUNDS.z1, FLOOR_BOUNDS.x1, 10.1, M.outerWall);
    addWallSeg(-16.8, FLOOR_BOUNDS.z2, FLOOR_BOUNDS.x2, FLOOR_BOUNDS.z2, M.outerWall);
    CORRIDOR_PARTITIONS.forEach((p) => {
      const dp = p.doorCenter ? Math.hypot(p.doorCenter[0] - p.x1, p.doorCenter[1] - p.z1) : null;
      addDoorWall(p.x1, p.z1, p.x2, p.z2, dp, p.doorWidth || 1.5, M.wall);
    });

    function makeSignMat(top, sub, bg, fg) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 256;
      const ctx = c.getContext('2d');
      ctx.fillStyle = bg; ctx.fillRect(0, 0, 512, 256);
      ctx.strokeStyle = fg; ctx.lineWidth = 10; ctx.strokeRect(12, 12, 488, 232);
      ctx.fillStyle = fg; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = 'bold 64px "Noto Sans Thai", sans-serif'; ctx.fillText(top, 256, 98);
      if (sub) { ctx.font = 'bold 42px "Plus Jakarta Sans", sans-serif'; ctx.fillText(sub, 256, 182); }
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      return new THREE.MeshStandardMaterial({ map: tex, emissiveMap: tex, emissive: 0xffffff, emissiveIntensity: 0.25, roughness: 0.3 });
    }

    function makeLabel(text, color) {
      const c = document.createElement('canvas'); c.width = 512; c.height = 128;
      const ctx = c.getContext('2d');
      ctx.fillStyle = 'rgba(15,23,42,0.88)'; ctx.beginPath(); ctx.roundRect(14, 18, 484, 92, 18); ctx.fill();
      ctx.fillStyle = color; ctx.beginPath(); ctx.roundRect(14, 18, 484, 10, [18,18,0,0]); ctx.fill();
      ctx.fillStyle = '#f8fafc'; ctx.textAlign = 'center'; ctx.textBaseline = 'middle';
      ctx.font = '600 38px "Noto Sans Thai", sans-serif'; ctx.fillText(text, 256, 70);
      const tex = new THREE.CanvasTexture(c); tex.colorSpace = THREE.SRGBColorSpace;
      const sp = new THREE.Sprite(new THREE.SpriteMaterial({ map: tex, transparent: true, depthTest: false }));
      sp.scale.set(3.2, 0.8, 1); sp.renderOrder = 20;
      return sp;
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
        if (n === 9) {
          const tank = new THREE.Mesh(new THREE.CylinderGeometry(0.11, 0.11, 0.62, 16), M.red);
          tank.position.set(1.65, 0.42, -1.45); tank.castShadow = true; g.add(tank);
          addBox(g, 0.04, 0.32, 0.52, M.red, 1.85, 1.32, -1.45);
        }
      } else if (id === 'endoscopy') {
        addBox(g, 1.9, 0.72, 0.76, M.teal, -0.3, 0.36, 0.05);
        addBox(g, 0.68, 1.38, 0.56, M.white, -1.7, 0.69, -0.75);
        addBox(g, 0.62, 0.44, 0.05, M.screen, -1.7, 1.64, -0.72);
        addBox(g, 0.6, 0.85, 0.44, M.steel, 1.5, 0.42, -0.6);
      } else if (id === 'xray') {
        addBox(g, 2.1, 0.74, 0.8, M.darkMetal, -0.2, 0.37, 0.1);
        addBox(g, 2.5, 0.08, 0.12, M.steel, -0.2, 2.35, 0.1);
        addBox(g, 0.38, 0.38, 0.32, M.white, -0.2, 1.5, 0.1);
        addBox(g, 0.14, 1.95, 0.58, M.steel, 2.85, 0.98, 0);
        addBox(g, 0.08, 1.95, 1.9, M.leadGlass, -1.75, 0.98, -0.85);
        addBox(g, 0.68, 0.8, 1.3, M.white, -2.55, 0.4, -0.95);
      } else if (id === 'washing') {
        addBox(g, 2.2, 0.82, 0.6, M.steel, -0.3, 0.41, -0.32);
        addBox(g, 0.68, 0.82, 0.55, M.white, 1.1, 0.41, -0.32);
      } else if (id === 'procedure') {
        addBox(g, 0.76, 0.72, 1.85, M.teal, 1.5, 0.36, -0.1);
        addBox(g, 0.58, 0.84, 0.42, M.steel, -0.3, 0.42, 0.6);
        addBox(g, 0.55, 1.72, 1.4, M.white, -3.15, 0.86, 0.7);
      } else if (id === 'nurse_station') {
        addBox(g, 6.9, 0.92, 0.84, M.white, 0, 0.46, -3.35);
        addBox(g, 7.04, 0.08, 0.96, M.green, 0, 0.95, -3.35);
        [-3.42, 0, 3.42].forEach((px) => addBox(g, 0.06, 1.18, 0.06, M.steel, px, 1.58, -3.71));
        addBox(g, 6.92, 0.07, 0.07, M.steel, 0, 2.15, -3.71);
        [-1.71, 1.71].forEach((bx, idx) => {
          addBox(g, 3.34, 0.84, 0.03, M.clearGlass, bx, 1.7, -3.71);
          addBox(g, 1.3, 0.3, 0.03, M.clearGlass, bx - 1.02, 1.13, -3.71);
          addBox(g, 1.3, 0.3, 0.03, M.clearGlass, bx + 1.02, 1.13, -3.71);
          const sign = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.06), makeSignMat(idx === 0 ? 'ช่อง 2' : 'ช่อง 1', idx === 0 ? 'WINDOW 2' : 'WINDOW 1', '#15803d', '#ffffff'));
          sign.position.set(bx, 2.34, -3.71); g.add(sign);
          addBox(g, 0.46, 0.3, 0.04, M.screen, bx + 0.55, 1.2, -3.27);
        });
      } else if (id === 'side_counter') {
        addBox(g, 0.84, 0.92, 3.65, M.white, 0, 0.46, 0);
        addBox(g, 0.94, 0.08, 3.76, M.green, 0, 0.95, 0);
        [-1.78, 0, 1.78].forEach((pz) => addBox(g, 0.06, 1.18, 0.06, M.steel, 0.36, 1.58, pz));
        addBox(g, 0.07, 0.07, 3.64, M.steel, 0.36, 2.15, 0);
        addBox(g, 0.03, 0.84, 3.52, M.clearGlass, 0.36, 1.7, 0);
        addBox(g, 0.03, 0.3, 1.32, M.clearGlass, 0.36, 1.13, -1.1);
        addBox(g, 0.03, 0.3, 1.32, M.clearGlass, 0.36, 1.13, 1.1);
        const s10 = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 1.05), makeSignMat('เคาเตอร์ 10', 'COUNTER 10', '#15803d', '#ffffff'));
        s10.position.set(0.36, 2.34, 0); g.add(s10);
        addBox(g, 0.04, 0.3, 0.46, M.screen, -0.05, 1.18, 0.35);
      } else if (id === 'counter13') {
        addBox(g, 1.45, 0.05, 0.72, M.oak, 0, 0.74, 0.15);
        addBox(g, 1.4, 0.68, 0.05, M.white, 0, 0.36, -0.18);
        addBox(g, 0.38, 0.68, 0.62, M.white, 0.5, 0.36, 0.15);
        addBox(g, 0.44, 0.28, 0.04, M.screen, 0.22, 0.98, 0.05);
        const s13 = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.26, 0.04), makeSignMat('เคาเตอร์ 13', 'DESK 13', '#15803d', '#ffffff'));
        s13.position.set(-0.35, 0.92, -0.14); g.add(s13);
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
        addBox(g, 1.65, 1.82, 0.48, M.darkWood, -0.6, 0.91, 1.58);
      } else if (id === 'surgery_booking') {
        addBox(g, 1.4, 0.74, 0.72, M.oak, -0.25, 0.37, 0.05);
        addBox(g, 1.85, 0.95, 0.05, M.porcelain, 0.2, 1.48, -1.82);
      } else if (id === 'patient_restroom' || id === 'staff_restroom') {
        addBox(g, 0.46, 0.76, 0.56, M.porcelain, 0.6, 0.38, 1.35);
        addBox(g, 0.72, 0.78, 0.48, M.white, -0.9, 0.39, 0.1);
      } else if (id === 'dining') {
        addBox(g, 1.55, 0.74, 0.85, M.oak, -0.55, 0.37, 0.1);
        addBox(g, 1.1, 0.84, 0.56, M.white, 1.15, 0.42, 0.78);
        addBox(g, 0.68, 1.76, 0.68, M.steel, 2.05, 0.88, 0.62);
      } else if (id === 'storage') {
        [[1.6, -0.6], [1.6, 1.8], [-1.6, 0.6]].forEach(([x, z]) => {
          addBox(g, 0.56, 1.85, 2.05, M.darkMetal, x, 0.925, z);
          addBox(g, 0.48, 0.4, 1.8, M.cardboard, x, 0.55, z);
          addBox(g, 0.48, 0.4, 1.8, M.blue, x, 1.15, z);
        });
      } else if (id === 'waiting') {
        [-1.2, 0.55].forEach((z) => [-1.7, 1.9].forEach((x) => addBox(g, 2.4, 0.52, 0.48, M.teal, x, 0.4, z)));
        addBox(g, 1.6, 0.96, 0.06, M.screen, 0.1, 1.9, -2.25);
      } else if (id === 'elevator') {
        addBox(g, 1.48, 2.08, 0.08, M.steel, 0, 1.04, 0.76);
        addBox(g, 0.46, 0.16, 0.06, M.exitGreen, 0, 2.2, 0.84);
      } else if (id === 'fire_exit') {
        for (let i = 0; i < 6; i++) addBox(g, 2.0, 0.18, 0.26, M.steel, 0, 0.09 + i * 0.14, 0.65 - i * 0.22);
        addBox(g, 1.15, 2.02, 0.08, M.red, 0, 1.01, -0.78);
        addBox(g, 0.9, 0.34, 0.1, M.exitGreen, 0, 2.24, -0.82);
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
      } else {
        s.moveTo(r.x1, -r.z1); s.lineTo(r.x2, -r.z1); s.lineTo(r.x2, -r.z2); s.lineTo(r.cutout.x2, -r.z2); s.lineTo(r.cutout.x2, -r.cutout.z1); s.lineTo(r.x1, -r.cutout.z1);
      }
      s.closePath();

      const isNested = (r.id === 'washing' || r.id === 'head_room' || r.id === 'side_counter' || r.id === 'counter13' || r.id === 'bp_station');
      const fy = isNested ? 0.036 : 0.02;
      const geo = new THREE.ShapeGeometry(s); geo.rotateX(-Math.PI / 2);
      const pad = new THREE.Mesh(geo, new THREE.MeshStandardMaterial({ color: r.floorColor, roughness: 0.62 }));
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
        } else if (r.id === 'nurse_station' && r.cutout) {
          addDoorWall(r.x2, r.z1, r.x2, -1.0, 2.2, 1.2, M.wall, r.accentColor);
          addDoorWall(r.x1, r.z1, r.x1, r.cutout.z1, (r.cutout.z1 - r.z1) * 0.62, 1.2, M.wall, r.accentColor);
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
      sp.position.set(lx, 3.05, lz);
      labelsGroup.add(sp);
    });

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
    function animate(now) {
      requestAnimationFrame(animate);
      const dt = Math.min(0.05, (now - prev) / 1000); prev = now;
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
