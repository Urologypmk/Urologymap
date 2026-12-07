import * as THREE from 'three';
import {
  attachSeatedWorkAnimation,
  createScrubStaff,
  createSeatedDoctor,
  createSeatedPatient,
  type ActorUpdater,
} from './clinicCharacters';

export interface MaterialPalette {
  whiteCabinet: THREE.MeshStandardMaterial;
  warmOak: THREE.MeshStandardMaterial;
  darkWood: THREE.MeshStandardMaterial;
  brushedSteel: THREE.MeshStandardMaterial;
  chrome: THREE.MeshStandardMaterial;
  matteDarkMetal: THREE.MeshStandardMaterial;
  medicalTeal: THREE.MeshStandardMaterial;
  medicalBlue: THREE.MeshStandardMaterial;
  nurseGreen: THREE.MeshStandardMaterial;
  curtainFabric: THREE.MeshStandardMaterial;
  porcelain: THREE.MeshStandardMaterial;
  fireRed: THREE.MeshStandardMaterial;
  safetyYellow: THREE.MeshStandardMaterial;
  exitGreenEmissive: THREE.MeshStandardMaterial;
  glassPanel: THREE.MeshPhysicalMaterial;
  leadGlass: THREE.MeshPhysicalMaterial;
  screenEhr: THREE.MeshStandardMaterial;
  screenXray: THREE.MeshStandardMaterial;
  screenEndo: THREE.MeshStandardMaterial;
  screenEcg: THREE.MeshStandardMaterial;
  screenQueue: THREE.MeshStandardMaterial;
  plantLeaf: THREE.MeshStandardMaterial;
  potCeramic: THREE.MeshStandardMaterial;
  cardboard: THREE.MeshStandardMaterial;
  supplyBinBlue: THREE.MeshStandardMaterial;
  supplyBinWhite: THREE.MeshStandardMaterial;
  disposables: (THREE.Texture | THREE.Material)[];
}

function makeCanvasTexture(
  width: number,
  height: number,
  maxAniso: number,
  draw: (ctx: CanvasRenderingContext2D, w: number, h: number) => void,
  repeat?: [number, number],
): THREE.CanvasTexture {
  const canvas = document.createElement('canvas');
  canvas.width = width;
  canvas.height = height;
  const ctx = canvas.getContext('2d')!;
  draw(ctx, width, height);
  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;
  if (repeat) {
    tex.wrapS = THREE.RepeatWrapping;
    tex.wrapT = THREE.RepeatWrapping;
    tex.repeat.set(repeat[0], repeat[1]);
  }
  return tex;
}

export function createCorridorFloorTexture(maxAniso: number): THREE.CanvasTexture {
  return makeCanvasTexture(
    512,
    512,
    maxAniso,
    (ctx, w, h) => {
      // Calm honed architectural terrazzo-slate hospital floor (zero white glare)
      ctx.fillStyle = '#a8b2be';
      ctx.fillRect(0, 0, w, h);
      const step = 128;
      for (let y = 0; y < h; y += step) {
        for (let x = 0; x < w; x += step) {
          const alt = ((x / step + y / step) % 2) === 0;
          ctx.fillStyle = alt ? '#b6c0cb' : '#aeb8c4';
          ctx.fillRect(x + 2, y + 2, step - 4, step - 4);
        }
      }
      // Subtle deterministic matte terrazzo mineral flecks
      const flecks = ['#94a3b8', '#cbd5e1', '#8492a6', '#c1cad4'];
      for (let i = 0; i < 420; i++) {
        const fx = ((i * 73 + 19) % 508) + 2;
        const fy = ((i * 137 + 43) % 508) + 2;
        const r = (i % 3) + 1;
        ctx.fillStyle = flecks[i % flecks.length];
        ctx.globalAlpha = 0.32;
        ctx.fillRect(fx, fy, r, r);
      }
      ctx.globalAlpha = 1;
      // Clean recessed grout grid
      ctx.strokeStyle = 'rgba(71, 85, 105, 0.34)';
      ctx.lineWidth = 2;
      for (let i = 0; i <= w; i += step) {
        ctx.beginPath();
        ctx.moveTo(i, 0);
        ctx.lineTo(i, h);
        ctx.stroke();
        ctx.beginPath();
        ctx.moveTo(0, i);
        ctx.lineTo(w, i);
        ctx.stroke();
      }
    },
    [16, 10],
  );
}

/** Two-tone pastel green hospital wall texture (very pale pastel upper half + calm sage-pastel lower half) */
export function createTwoToneWallTexture(
  maxAniso: number,
  isOuter = false,
): THREE.CanvasTexture {
  return makeCanvasTexture(256, 256, maxAniso, (ctx, w, h) => {
    const upperColor = isOuter ? '#d8e7dc' : '#e3efe6'; // Very pale pastel green upper half
    const trimColor = isOuter ? '#b9d1c0' : '#c7dccd';  // Subtle horizontal chair-rail divider
    const lowerColor = isOuter ? '#8cb79b' : '#9ec5ab'; // Soft contrasting pastel sage lower half
    const baseColor = isOuter ? '#719b80' : '#80a98e';  // Architectural baseboard strip

    const splitY = Math.round(h * 0.52);
    // Top half (Canvas y = 0..splitY maps to 3D wall top)
    ctx.fillStyle = upperColor;
    ctx.fillRect(0, 0, w, splitY);

    // Subtle chair-rail divider molding
    ctx.fillStyle = trimColor;
    ctx.fillRect(0, splitY, w, 8);

    // Bottom half (Canvas y = splitY..h maps to 3D wall bottom)
    ctx.fillStyle = lowerColor;
    ctx.fillRect(0, splitY + 8, w, h - splitY - 8);

    // Subtle baseboard at floor line
    ctx.fillStyle = baseColor;
    ctx.fillRect(0, h - 14, w, 14);
  });
}

export function createSignTexture(
  textTop: string,
  textBottom: string,
  bg: string,
  fg: string,
  maxAniso: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(512, 256, maxAniso, (ctx, w, h) => {
    ctx.fillStyle = bg;
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = fg;
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);
    ctx.fillStyle = fg;
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    const topSize = textTop.length > 12 ? 50 : 64;
    ctx.font = `bold ${topSize}px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif`;
    ctx.fillText(textTop, w / 2, textBottom ? h * 0.38 : h * 0.5);
    if (textBottom) {
      ctx.font = 'bold 40px "Plus Jakarta Sans", sans-serif';
      ctx.fillText(textBottom, w / 2, h * 0.73);
    }
  });
}

/** High-contrast ISO-style green Fire Exit sign with bold vector directional arrow */
export function createFireExitSignTexture(
  arrowDir: 'left' | 'right' | 'none',
  maxAniso: number,
): THREE.CanvasTexture {
  return makeCanvasTexture(512, 256, maxAniso, (ctx, w, h) => {
    ctx.fillStyle = '#15803d';
    ctx.fillRect(0, 0, w, h);
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.strokeRect(12, 12, w - 24, h - 24);

    const drawBoldArrow = (cx: number, cy: number, dir: 'left' | 'right') => {
      ctx.save();
      ctx.translate(cx, cy);
      if (dir === 'right') ctx.scale(-1, 1);
      ctx.fillStyle = '#ffffff';
      ctx.beginPath();
      // Left-pointing bold chevron arrow
      ctx.moveTo(-64, 0);
      ctx.lineTo(-4, -52);
      ctx.lineTo(-4, -22);
      ctx.lineTo(62, -22);
      ctx.lineTo(62, 22);
      ctx.lineTo(-4, 22);
      ctx.lineTo(-4, 52);
      ctx.closePath();
      ctx.fill();
      ctx.restore();
    };

    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';

    if (arrowDir === 'left') {
      drawBoldArrow(100, h * 0.5, 'left');
      ctx.font = 'bold 58px "Noto Sans Thai", sans-serif';
      ctx.fillText('ทางหนีไฟ', 330, h * 0.37);
      ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('FIRE EXIT', 330, h * 0.72);
    } else if (arrowDir === 'right') {
      drawBoldArrow(412, h * 0.5, 'right');
      ctx.font = 'bold 58px "Noto Sans Thai", sans-serif';
      ctx.fillText('ทางหนีไฟ', 182, h * 0.37);
      ctx.font = 'bold 38px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('FIRE EXIT', 182, h * 0.72);
    } else {
      ctx.font = 'bold 64px "Noto Sans Thai", sans-serif';
      ctx.fillText('ทางหนีไฟ', w / 2, h * 0.37);
      ctx.font = 'bold 42px "Plus Jakarta Sans", sans-serif';
      ctx.fillText('FIRE EXIT', w / 2, h * 0.72);
    }
  });
}

/** Prominent 3D Fire Extinguisher safety symbol sprite (visible from overview & close-up) */
export function createFireExtinguisherMarkerSprite(maxAniso: number): THREE.Sprite {
  const tex = makeCanvasTexture(256, 256, maxAniso, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // Red circular safety badge with crisp white outer ring
    ctx.fillStyle = '#dc2626';
    ctx.beginPath();
    ctx.arc(w / 2, h / 2 - 14, 92, 0, Math.PI * 2);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Bold white fire extinguisher silhouette inside badge
    ctx.fillStyle = '#ffffff';
    // Cylinder body
    ctx.beginPath();
    ctx.roundRect(102, 82, 54, 92, 16);
    ctx.fill();
    // Neck & handle lever
    ctx.fillRect(120, 62, 18, 22);
    ctx.fillRect(104, 52, 56, 12);
    ctx.beginPath();
    ctx.moveTo(138, 52);
    ctx.lineTo(164, 42);
    ctx.lineTo(164, 54);
    ctx.lineTo(138, 60);
    ctx.closePath();
    ctx.fill();
    // Hose curving to left nozzle cone
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 9;
    ctx.lineCap = 'round';
    ctx.beginPath();
    ctx.moveTo(118, 66);
    ctx.quadraticCurveTo(78, 66, 78, 108);
    ctx.lineTo(78, 126);
    ctx.stroke();
    // Discharge horn cone
    ctx.beginPath();
    ctx.moveTo(78, 122);
    ctx.lineTo(64, 152);
    ctx.lineTo(92, 152);
    ctx.closePath();
    ctx.fill();
    // Red stripe detail across white cylinder
    ctx.fillStyle = '#dc2626';
    ctx.fillRect(112, 114, 34, 14);

    // Compact bottom Thai caption pill integrated cleanly into badge
    ctx.fillStyle = '#991b1b';
    ctx.beginPath();
    ctx.roundRect(38, 194, 180, 44, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px "Noto Sans Thai", sans-serif';
    ctx.fillText('ถังดับเพลิง', w / 2, 217);
  });

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.55, 1.55, 1);
  sprite.renderOrder = 24;
  return sprite;
}

/** Prominent 3D Fire Exit Staircase safety symbol sprite (บันไดหนีไฟ) */
export function createFireExitStairsMarkerSprite(maxAniso: number): THREE.Sprite {
  const tex = makeCanvasTexture(256, 256, maxAniso, (ctx, w, h) => {
    ctx.clearRect(0, 0, w, h);
    // ISO Emergency Green rounded square safety badge with crisp white border
    ctx.fillStyle = '#15803d';
    ctx.beginPath();
    ctx.roundRect(24, 14, 208, 174, 26);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 10;
    ctx.stroke();

    // Descending staircase pictogram (right-to-left or left-to-right steps)
    ctx.fillStyle = '#ffffff';
    ctx.beginPath();
    ctx.moveTo(54, 158);
    ctx.lineTo(54, 136);
    ctx.lineTo(84, 136);
    ctx.lineTo(84, 114);
    ctx.lineTo(114, 114);
    ctx.lineTo(114, 92);
    ctx.lineTo(146, 92);
    ctx.lineTo(146, 70);
    ctx.lineTo(198, 70);
    ctx.lineTo(198, 158);
    ctx.closePath();
    ctx.fill();

    // Running evacuation figure descending stairs
    ctx.fillStyle = '#ffffff';
    // Head
    ctx.beginPath();
    ctx.arc(100, 48, 13, 0, Math.PI * 2);
    ctx.fill();
    // Torso & limbs
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 11;
    ctx.lineCap = 'round';
    ctx.lineJoin = 'round';
    ctx.beginPath();
    ctx.moveTo(96, 62);
    ctx.lineTo(84, 92);
    // Front & back arms
    ctx.moveTo(64, 72);
    ctx.lineTo(94, 72);
    ctx.lineTo(120, 62);
    // Legs stepping down
    ctx.moveTo(84, 92);
    ctx.lineTo(66, 118);
    ctx.moveTo(84, 92);
    ctx.lineTo(106, 102);
    ctx.stroke();

    // Compact Thai caption pill below icon
    ctx.fillStyle = '#166534';
    ctx.beginPath();
    ctx.roundRect(26, 194, 204, 46, 10);
    ctx.fill();
    ctx.strokeStyle = '#ffffff';
    ctx.lineWidth = 4;
    ctx.stroke();
    ctx.fillStyle = '#ffffff';
    ctx.textAlign = 'center';
    ctx.textBaseline = 'middle';
    ctx.font = 'bold 26px "Noto Sans Thai", sans-serif';
    ctx.fillText('บันไดหนีไฟ', w / 2, 218);
  });

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(1.7, 1.7, 1);
  sprite.renderOrder = 24;
  return sprite;
}

export function createLabelSprite(
  title: string,
  accentHex: string,
  maxAniso: number,
): THREE.Sprite {
  const canvas = document.createElement('canvas');
  canvas.width = 512;
  canvas.height = 128;
  const ctx = canvas.getContext('2d')!;

  // Clean architectural label plate
  const r = 18;
  ctx.clearRect(0, 0, 512, 128);
  ctx.fillStyle = 'rgba(15, 23, 42, 0.9)';
  ctx.beginPath();
  ctx.roundRect(14, 18, 484, 92, r);
  ctx.fill();

  // Accent bar along top edge (subtle, architectural)
  ctx.fillStyle = accentHex;
  ctx.beginPath();
  ctx.roundRect(14, 18, 484, 10, [r, r, 0, 0]);
  ctx.fill();

  ctx.strokeStyle = 'rgba(255,255,255,0.22)';
  ctx.lineWidth = 2;
  ctx.beginPath();
  ctx.roundRect(14, 18, 484, 92, r);
  ctx.stroke();

  ctx.fillStyle = '#f8fafc';
  ctx.textAlign = 'center';
  ctx.textBaseline = 'middle';
  const fontSize = title.length > 22 ? 26 : title.length > 15 ? 32 : 42;
  ctx.font = `600 ${fontSize}px "Noto Sans Thai", "Plus Jakarta Sans", sans-serif`;
  ctx.fillText(title, 256, 70);

  const tex = new THREE.CanvasTexture(canvas);
  tex.colorSpace = THREE.SRGBColorSpace;
  tex.anisotropy = maxAniso;

  const mat = new THREE.SpriteMaterial({
    map: tex,
    transparent: true,
    depthTest: false,
    depthWrite: false,
  });
  const sprite = new THREE.Sprite(mat);
  sprite.scale.set(3.4, 0.85, 1);
  sprite.renderOrder = 20;
  return sprite;
}

export function createMaterialPalette(
  maxAniso: number,
  isSoftwareGl: boolean,
): MaterialPalette {
  const disposables: (THREE.Texture | THREE.Material)[] = [];

  const track = <T extends THREE.Texture | THREE.Material>(item: T): T => {
    disposables.push(item);
    return item;
  };

  // Procedural EHR monitor screen
  const ehrTex = track(
    makeCanvasTexture(256, 160, maxAniso, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0284c7';
      ctx.fillRect(0, 0, w, 24);
      ctx.fillStyle = '#e2e8f0';
      ctx.fillRect(14, 38, 92, 54);
      ctx.fillStyle = '#38bdf8';
      ctx.fillRect(118, 38, 124, 14);
      ctx.fillStyle = '#94a3b8';
      ctx.fillRect(118, 60, 100, 8);
      ctx.fillRect(118, 76, 114, 8);
      // Vital line chart
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(14, 126);
      for (let x = 14; x < 242; x += 18) {
        ctx.lineTo(x + 6, 126);
        ctx.lineTo(x + 9, 106);
        ctx.lineTo(x + 12, 138);
        ctx.lineTo(x + 15, 126);
      }
      ctx.stroke();
    }),
  );

  // Procedural Chest X-Ray monitor
  const xrayTex = track(
    makeCanvasTexture(256, 192, maxAniso, (ctx, w, h) => {
      ctx.fillStyle = '#090d16';
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w / 2, h / 2, 12, w / 2, h / 2, 85);
      grad.addColorStop(0, 'rgba(203, 213, 225, 0.85)');
      grad.addColorStop(0.6, 'rgba(100, 116, 139, 0.45)');
      grad.addColorStop(1, 'rgba(15, 23, 42, 0)');
      ctx.fillStyle = grad;
      ctx.fillRect(20, 16, w - 40, h - 32);
      // Spine & ribs silhouette
      ctx.fillStyle = 'rgba(241, 245, 249, 0.72)';
      ctx.fillRect(w / 2 - 7, 24, 14, 144);
      ctx.strokeStyle = 'rgba(226, 232, 240, 0.55)';
      ctx.lineWidth = 5;
      for (let i = 0; i < 6; i++) {
        const y = 44 + i * 20;
        ctx.beginPath();
        ctx.ellipse(w / 2, y, 54 - i * 2, 10, 0, 0, Math.PI);
        ctx.stroke();
      }
      ctx.fillStyle = '#38bdf8';
      ctx.font = 'bold 14px monospace';
      ctx.fillText('CXR PA', 14, 24);
    }),
  );

  // Procedural Endoscopy camera monitor
  const endoTex = track(
    makeCanvasTexture(256, 192, maxAniso, (ctx, w, h) => {
      ctx.fillStyle = '#0c0a09';
      ctx.fillRect(0, 0, w, h);
      const grad = ctx.createRadialGradient(w * 0.54, h * 0.5, 8, w * 0.54, h * 0.5, 76);
      grad.addColorStop(0, '#450a0a');
      grad.addColorStop(0.45, '#e11d48');
      grad.addColorStop(0.85, '#fb7185');
      grad.addColorStop(1, '#881337');
      ctx.fillStyle = grad;
      ctx.beginPath();
      ctx.arc(w * 0.54, h * 0.5, 74, 0, Math.PI * 2);
      ctx.fill();
      ctx.fillStyle = '#38bdf8';
      ctx.font = '12px monospace';
      ctx.fillText('ENDO HD', 12, 24);
      ctx.fillStyle = '#22c55e';
      ctx.fillText('LIVE', 12, 42);
    }),
  );

  // Procedural ECG monitor
  const ecgTex = track(
    makeCanvasTexture(256, 160, maxAniso, (ctx, w, h) => {
      ctx.fillStyle = '#020617';
      ctx.fillRect(0, 0, w, h);
      ctx.strokeStyle = '#22c55e';
      ctx.lineWidth = 3;
      ctx.beginPath();
      ctx.moveTo(10, 50);
      for (let x = 10; x < 175; x += 28) {
        ctx.lineTo(x + 8, 50);
        ctx.lineTo(x + 12, 24);
        ctx.lineTo(x + 16, 66);
        ctx.lineTo(x + 20, 50);
      }
      ctx.stroke();
      ctx.strokeStyle = '#38bdf8';
      ctx.beginPath();
      ctx.moveTo(10, 112);
      for (let x = 10; x < 175; x += 24) {
        ctx.quadraticCurveTo(x + 12, 86, x + 24, 112);
      }
      ctx.stroke();
      ctx.fillStyle = '#22c55e';
      ctx.font = 'bold 28px monospace';
      ctx.fillText('74', 194, 58);
      ctx.fillStyle = '#38bdf8';
      ctx.fillText('99', 194, 120);
    }),
  );

  // Queue TV Screen
  const queueTex = track(
    makeCanvasTexture(256, 160, maxAniso, (ctx, w, h) => {
      ctx.fillStyle = '#0f172a';
      ctx.fillRect(0, 0, w, h);
      ctx.fillStyle = '#0369a1';
      ctx.fillRect(0, 0, w, 34);
      ctx.fillStyle = '#ffffff';
      ctx.font = 'bold 18px "Noto Sans Thai", sans-serif';
      ctx.fillText('คิวห้องตรวจโรค', 16, 23);
      const rows = [
        ['A012', 'ตรวจ 1'],
        ['A015', 'ตรวจ 4'],
        ['B008', 'X-Ray'],
      ];
      rows.forEach(([q, rm], idx) => {
        const y = 52 + idx * 34;
        ctx.fillStyle = idx === 0 ? '#1e3a5f' : '#1e293b';
        ctx.fillRect(10, y - 14, w - 20, 28);
        ctx.fillStyle = '#fbbf24';
        ctx.font = 'bold 18px monospace';
        ctx.fillText(q, 20, y + 6);
        ctx.fillStyle = '#f8fafc';
        ctx.font = '16px "Noto Sans Thai", sans-serif';
        ctx.fillText(rm, 130, y + 6);
      });
    }),
  );

  return {
    whiteCabinet: track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.55, metalness: 0.04 })),
    warmOak: track(new THREE.MeshStandardMaterial({ color: 0xc99664, roughness: 0.66, metalness: 0.03 })),
    darkWood: track(new THREE.MeshStandardMaterial({ color: 0x5c4033, roughness: 0.58, metalness: 0.05 })),
    brushedSteel: track(new THREE.MeshStandardMaterial({ color: 0xcbd5e1, roughness: 0.24, metalness: 0.86 })),
    chrome: track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.14, metalness: 0.94 })),
    matteDarkMetal: track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.55, metalness: 0.45 })),
    medicalTeal: track(new THREE.MeshStandardMaterial({ color: 0x0d9488, roughness: 0.72, metalness: 0.04 })),
    medicalBlue: track(new THREE.MeshStandardMaterial({ color: 0x2563eb, roughness: 0.68, metalness: 0.05 })),
    nurseGreen: track(new THREE.MeshStandardMaterial({ color: 0x7cb342, roughness: 0.48, metalness: 0.06 })),
    curtainFabric: track(
      new THREE.MeshStandardMaterial({
        color: 0xbae6fd,
        roughness: 0.9,
        metalness: 0.0,
        transparent: true,
        opacity: 0.72,
        side: THREE.DoubleSide,
      }),
    ),
    porcelain: track(new THREE.MeshStandardMaterial({ color: 0xffffff, roughness: 0.16, metalness: 0.04 })),
    fireRed: track(new THREE.MeshStandardMaterial({ color: 0xdc2626, roughness: 0.28, metalness: 0.35 })),
    safetyYellow: track(new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.45, metalness: 0.1 })),
    exitGreenEmissive: track(
      new THREE.MeshStandardMaterial({
        color: 0x16a34a,
        emissive: 0x22c55e,
        emissiveIntensity: 0.85,
        roughness: 0.3,
      }),
    ),
    glassPanel: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xe0f2fe,
        roughness: 0.08,
        metalness: 0.05,
        transmission: isSoftwareGl ? 0 : 0.75,
        transparent: true,
        opacity: isSoftwareGl ? 0.32 : 0.88,
        ior: 1.5,
        thickness: 0.2,
      }),
    ),
    leadGlass: track(
      new THREE.MeshPhysicalMaterial({
        color: 0xb45309,
        roughness: 0.12,
        metalness: 0.08,
        transmission: isSoftwareGl ? 0 : 0.65,
        transparent: true,
        opacity: isSoftwareGl ? 0.42 : 0.85,
        ior: 1.7,
        thickness: 0.3,
      }),
    ),
    screenEhr: track(new THREE.MeshStandardMaterial({ map: ehrTex, emissiveMap: ehrTex, emissive: 0xffffff, emissiveIntensity: 0.45, roughness: 0.22 })),
    screenXray: track(new THREE.MeshStandardMaterial({ map: xrayTex, emissiveMap: xrayTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.2 })),
    screenEndo: track(new THREE.MeshStandardMaterial({ map: endoTex, emissiveMap: endoTex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.2 })),
    screenEcg: track(new THREE.MeshStandardMaterial({ map: ecgTex, emissiveMap: ecgTex, emissive: 0xffffff, emissiveIntensity: 0.55, roughness: 0.2 })),
    screenQueue: track(new THREE.MeshStandardMaterial({ map: queueTex, emissiveMap: queueTex, emissive: 0xffffff, emissiveIntensity: 0.5, roughness: 0.25 })),
    plantLeaf: track(new THREE.MeshStandardMaterial({ color: 0x2f855a, roughness: 0.78, metalness: 0.0 })),
    potCeramic: track(new THREE.MeshStandardMaterial({ color: 0xe2e8f0, roughness: 0.35, metalness: 0.05 })),
    cardboard: track(new THREE.MeshStandardMaterial({ color: 0xc29b6e, roughness: 0.88, metalness: 0.0 })),
    supplyBinBlue: track(new THREE.MeshStandardMaterial({ color: 0x0284c7, roughness: 0.45, metalness: 0.08 })),
    supplyBinWhite: track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.52, metalness: 0.04 })),
    disposables,
  };
}

function addShadowed(
  parent: THREE.Object3D,
  geo: THREE.BufferGeometry,
  mat: THREE.Material,
  x: number,
  y: number,
  z: number,
  rotY = 0,
  cast = true,
): THREE.Mesh {
  const m = new THREE.Mesh(geo, mat);
  m.position.set(x, y, z);
  m.rotation.y = rotY;
  m.castShadow = cast;
  m.receiveShadow = true;
  parent.add(m);
  return m;
}

/** 8-part Medical Examination Bed + Step Stool + Privacy Curtain */
export function createExamBed(p: MaterialPalette, includeCurtain = true): THREE.Group {
  const g = new THREE.Group();
  // 4 steel legs
  const legGeo = new THREE.CylinderGeometry(0.025, 0.025, 0.62, 10);
  const legPos: [number, number][] = [
    [-0.82, -0.32],
    [0.82, -0.32],
    [-0.82, 0.32],
    [0.82, 0.32],
  ];
  legPos.forEach(([lx, lz]) => addShadowed(g, legGeo, p.brushedSteel, lx, 0.31, lz));
  // Under-frame rails
  addShadowed(g, new THREE.BoxGeometry(1.72, 0.06, 0.7), p.whiteCabinet, 0, 0.61, 0);
  // Main padded vinyl mattress
  addShadowed(g, new THREE.BoxGeometry(1.38, 0.13, 0.74), p.medicalTeal, 0.18, 0.705, 0);
  // Articulated inclined headrest cushion
  const head = new THREE.Mesh(new THREE.BoxGeometry(0.46, 0.11, 0.72), p.medicalTeal);
  head.position.set(-0.68, 0.79, 0);
  head.rotation.z = -0.32;
  head.castShadow = true;
  head.receiveShadow = true;
  g.add(head);
  // White disposable sanitary paper strip
  addShadowed(g, new THREE.BoxGeometry(1.15, 0.015, 0.54), p.porcelain, 0.12, 0.775, 0, 0, false);
  // Pillow
  addShadowed(g, new THREE.BoxGeometry(0.28, 0.08, 0.48), p.whiteCabinet, -0.7, 0.87, 0);
  // Stainless 2-step stool alongside bed
  addShadowed(g, new THREE.BoxGeometry(0.4, 0.04, 0.28), p.matteDarkMetal, -0.1, 0.2, 0.56);
  addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), p.chrome, -0.26, 0.1, 0.46);
  addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), p.chrome, 0.06, 0.1, 0.46);
  addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), p.chrome, -0.26, 0.1, 0.66);
  addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 0.2, 8), p.chrome, 0.06, 0.1, 0.66);

  if (includeCurtain) {
    // Curtain rod & pleated curtain along front side
    addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 1.95, 8), p.chrome, 0, 1.95, 0.58, 0, false);
    const rod = g.children[g.children.length - 1];
    rod.rotation.z = Math.PI / 2;
    const curtain = new THREE.Mesh(new THREE.PlaneGeometry(0.75, 1.45), p.curtainFabric);
    curtain.position.set(0.58, 1.22, 0.58);
    g.add(curtain);
  }
  return g;
}

/** 6-part Swivel Office / Doctor Chair */
export function createSwivelChair(p: MaterialPalette, seatMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // 5-star base hub + stem
  addShadowed(g, new THREE.CylinderGeometry(0.24, 0.26, 0.05, 12), p.matteDarkMetal, 0, 0.04, 0);
  addShadowed(g, new THREE.CylinderGeometry(0.032, 0.038, 0.4, 10), p.chrome, 0, 0.24, 0);
  // Cushioned seat
  addShadowed(g, new THREE.BoxGeometry(0.46, 0.08, 0.44), seatMat, 0, 0.46, 0);
  // Curved backrest support + backrest
  addShadowed(g, new THREE.BoxGeometry(0.42, 0.46, 0.06), seatMat, 0, 0.72, -0.2);
  // Armrests
  addShadowed(g, new THREE.BoxGeometry(0.05, 0.18, 0.3), p.matteDarkMetal, -0.23, 0.57, -0.02);
  addShadowed(g, new THREE.BoxGeometry(0.05, 0.18, 0.3), p.matteDarkMetal, 0.23, 0.57, -0.02);
  return g;
}

/** 5-part Visitor / Patient Chair */
export function createVisitorChair(p: MaterialPalette, seatMat: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.016, 0.016, 0.44, 8);
  [
    [-0.19, -0.19],
    [0.19, -0.19],
    [-0.19, 0.19],
    [0.19, 0.19],
  ].forEach(([x, z]) => addShadowed(g, legGeo, p.chrome, x, 0.22, z));
  addShadowed(g, new THREE.BoxGeometry(0.44, 0.06, 0.42), seatMat, 0, 0.45, 0);
  addShadowed(g, new THREE.BoxGeometry(0.42, 0.38, 0.05), seatMat, 0, 0.67, -0.19);
  return g;
}

/** 9-part Clinical Doctor Desk + Monitor + Chairs */
export function createDoctorDesk(p: MaterialPalette, screenMat?: THREE.Material): THREE.Group {
  const g = new THREE.Group();
  // Oak desk surface
  addShadowed(g, new THREE.BoxGeometry(1.42, 0.05, 0.72), p.warmOak, 0, 0.74, 0);
  // White modesty panel & drawer pedestal
  addShadowed(g, new THREE.BoxGeometry(1.36, 0.46, 0.04), p.whiteCabinet, 0, 0.48, 0.28);
  addShadowed(g, new THREE.BoxGeometry(0.4, 0.68, 0.62), p.whiteCabinet, 0.48, 0.35, 0);
  // Steel legs on left side
  addShadowed(g, new THREE.BoxGeometry(0.05, 0.72, 0.64), p.brushedSteel, -0.66, 0.36, 0);
  // Monitor stand + LCD display
  addShadowed(g, new THREE.BoxGeometry(0.18, 0.02, 0.14), p.matteDarkMetal, 0.18, 0.775, 0.12);
  addShadowed(g, new THREE.BoxGeometry(0.05, 0.16, 0.04), p.matteDarkMetal, 0.18, 0.86, 0.14);
  addShadowed(g, new THREE.BoxGeometry(0.52, 0.34, 0.03), p.matteDarkMetal, 0.18, 1.03, 0.13);
  const screen = new THREE.Mesh(new THREE.PlaneGeometry(0.48, 0.29), screenMat ?? p.screenEhr);
  screen.position.set(0.18, 1.03, 0.112);
  screen.rotation.y = Math.PI;
  g.add(screen);
  // Keyboard
  addShadowed(g, new THREE.BoxGeometry(0.36, 0.015, 0.13), p.matteDarkMetal, 0.15, 0.775, -0.1, 0, false);
  // Medical chart folder
  addShadowed(g, new THREE.BoxGeometry(0.24, 0.02, 0.31), p.medicalBlue, -0.35, 0.775, -0.05, 0.15, false);

  // Doctor swivel chair behind desk
  const docChair = createSwivelChair(p, p.matteDarkMetal);
  docChair.position.set(-0.05, 0, -0.58);
  g.add(docChair);

  // 2 Patient / relative visitor chairs in front
  const pChair1 = createVisitorChair(p, p.medicalBlue);
  pChair1.position.set(-0.34, 0, 0.74);
  pChair1.rotation.y = Math.PI;
  g.add(pChair1);

  const pChair2 = createVisitorChair(p, p.medicalBlue);
  pChair2.position.set(0.28, 0, 0.74);
  pChair2.rotation.y = Math.PI;
  g.add(pChair2);

  return g;
}

/** 6-part Clinical Hand-Wash Sink Cabinet + Waste Bin */
export function createWashSink(p: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addShadowed(g, new THREE.BoxGeometry(0.76, 0.78, 0.5), p.whiteCabinet, 0, 0.39, 0);
  addShadowed(g, new THREE.BoxGeometry(0.78, 0.04, 0.52), p.porcelain, 0, 0.8, 0);
  // Recessed basin visual
  addShadowed(g, new THREE.BoxGeometry(0.46, 0.02, 0.32), p.brushedSteel, 0, 0.822, 0.02, 0, false);
  // Gooseneck faucet
  addShadowed(g, new THREE.CylinderGeometry(0.018, 0.018, 0.24, 8), p.chrome, 0, 0.94, -0.16);
  addShadowed(g, new THREE.CylinderGeometry(0.015, 0.015, 0.14, 8), p.chrome, 0, 1.05, -0.1);
  g.children[g.children.length - 1].rotation.x = Math.PI / 2;
  // Wall mirror above sink
  addShadowed(g, new THREE.BoxGeometry(0.56, 0.62, 0.03), p.chrome, 0, 1.46, -0.22);
  // Infectious waste pedal bin next to sink
  addShadowed(g, new THREE.CylinderGeometry(0.14, 0.12, 0.42, 12), p.fireRed, 0.56, 0.21, 0.02);
  return g;
}

/** 7-part Red Fire Extinguisher + Thai Wall Sign (for ห้องตรวจ 9) */
export function createFireExtinguisher(p: MaterialPalette, maxAniso: number): THREE.Group {
  const g = new THREE.Group();
  // Cylinder tank
  addShadowed(g, new THREE.CylinderGeometry(0.11, 0.11, 0.56, 16), p.fireRed, 0, 0.42, 0);
  // Rounded shoulder dome
  addShadowed(g, new THREE.SphereGeometry(0.11, 16, 10, 0, Math.PI * 2, 0, Math.PI / 2), p.fireRed, 0, 0.7, 0);
  // Brass/steel valve neck & handles
  addShadowed(g, new THREE.CylinderGeometry(0.032, 0.038, 0.12, 10), p.chrome, 0, 0.84, 0);
  addShadowed(g, new THREE.BoxGeometry(0.18, 0.03, 0.03), p.matteDarkMetal, 0.06, 0.9, 0);
  // Discharge hose & cone nozzle
  addShadowed(g, new THREE.CylinderGeometry(0.016, 0.016, 0.42, 8), p.matteDarkMetal, -0.13, 0.62, 0.03);
  addShadowed(g, new THREE.ConeGeometry(0.05, 0.12, 10), p.matteDarkMetal, -0.13, 0.36, 0.03);
  // White instruction label band
  addShadowed(g, new THREE.CylinderGeometry(0.113, 0.113, 0.16, 16), p.porcelain, 0, 0.48, 0, 0, false);

  // Wall safety placard above extinguisher
  const signTex = createSignTexture('ถังดับเพลิง', 'FIRE', '#dc2626', '#ffffff', maxAniso);
  p.disposables.push(signTex);
  const signMat = new THREE.MeshStandardMaterial({
    map: signTex,
    emissiveMap: signTex,
    emissive: 0xffffff,
    emissiveIntensity: 0.25,
    roughness: 0.35,
  });
  p.disposables.push(signMat);
  const signMesh = new THREE.Mesh(new THREE.BoxGeometry(0.54, 0.3, 0.03), signMat);
  signMesh.position.set(0, 1.32, -0.08);
  g.add(signMesh);

  return g;
}

/** Rolling Medical Instrument Cart / Trolley */
export function createMedicalCart(p: MaterialPalette, withMonitor = false): THREE.Group {
  const g = new THREE.Group();
  const legGeo = new THREE.CylinderGeometry(0.015, 0.015, 0.86, 8);
  [
    [-0.26, -0.18],
    [0.26, -0.18],
    [-0.26, 0.18],
    [0.26, 0.18],
  ].forEach(([x, z]) => addShadowed(g, legGeo, p.chrome, x, 0.45, z));
  // 2 stainless trays
  addShadowed(g, new THREE.BoxGeometry(0.58, 0.035, 0.42), p.brushedSteel, 0, 0.28, 0);
  addShadowed(g, new THREE.BoxGeometry(0.58, 0.035, 0.42), p.brushedSteel, 0, 0.84, 0);
  // Sterile supply canisters
  addShadowed(g, new THREE.CylinderGeometry(0.05, 0.05, 0.12, 12), p.chrome, -0.16, 0.92, -0.06);
  addShadowed(g, new THREE.CylinderGeometry(0.045, 0.045, 0.1, 12), p.chrome, -0.03, 0.91, -0.06);
  if (withMonitor) {
    addShadowed(g, new THREE.BoxGeometry(0.32, 0.24, 0.12), p.matteDarkMetal, 0.06, 1.02, 0.02);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.28, 0.19), p.screenEcg);
    scr.position.set(0.06, 1.02, 0.082);
    g.add(scr);
  }
  return g;
}

/** Wheeled IV Infusion Stand */
export function createIVStand(p: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addShadowed(g, new THREE.CylinderGeometry(0.22, 0.24, 0.04, 10), p.matteDarkMetal, 0, 0.04, 0);
  addShadowed(g, new THREE.CylinderGeometry(0.016, 0.02, 1.85, 8), p.chrome, 0, 0.95, 0);
  addShadowed(g, new THREE.BoxGeometry(0.32, 0.02, 0.02), p.chrome, 0, 1.86, 0);
  // Saline bag
  addShadowed(g, new THREE.BoxGeometry(0.11, 0.2, 0.05), p.glassPanel, 0.12, 1.72, 0);
  return g;
}

/** Potted Indoor Clinic Plant */
export function createPottedPlant(p: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  addShadowed(g, new THREE.CylinderGeometry(0.22, 0.17, 0.44, 14), p.potCeramic, 0, 0.22, 0);
  addShadowed(g, new THREE.CylinderGeometry(0.035, 0.045, 0.55, 8), p.darkWood, 0, 0.65, 0);
  // Multi-cluster foliage crown
  const clusters: [number, number, number, number][] = [
    [0, 1.05, 0, 0.34],
    [-0.18, 0.92, 0.12, 0.24],
    [0.18, 0.94, -0.1, 0.25],
    [0.05, 1.24, 0.06, 0.22],
  ];
  clusters.forEach(([x, y, z, r]) => addShadowed(g, new THREE.DodecahedronGeometry(r, 1), p.plantLeaf, x, y, z));
  return g;
}

/** Multi-seat Hospital Waiting Bench (backrest at local z = -0.2, seats face +Z) */
export function createWaitingBench(
  p: MaterialPalette,
  seats = 4,
  seatMat?: THREE.Material,
): THREE.Group {
  const g = new THREE.Group();
  const pitch = 0.58;
  const totalW = seats * pitch + 0.1;
  const legX = totalW / 2 - 0.18;
  const cushion = seatMat ?? p.medicalTeal;

  // Under-seat steel beam & chrome leg frames
  addShadowed(g, new THREE.BoxGeometry(totalW, 0.06, 0.08), p.matteDarkMetal, 0, 0.38, 0);
  addShadowed(g, new THREE.BoxGeometry(0.07, 0.38, 0.44), p.chrome, -legX, 0.19, 0);
  addShadowed(g, new THREE.BoxGeometry(0.07, 0.38, 0.44), p.chrome, legX, 0.19, 0);
  // Subtle armrests on outer ends
  addShadowed(g, new THREE.BoxGeometry(0.04, 0.18, 0.32), p.chrome, -totalW / 2 + 0.02, 0.54, -0.02);
  addShadowed(g, new THREE.BoxGeometry(0.04, 0.18, 0.32), p.chrome, totalW / 2 - 0.02, 0.54, -0.02);

  const startX = -((seats - 1) * pitch) / 2;
  for (let i = 0; i < seats; i++) {
    const sx = startX + i * pitch;
    addShadowed(g, new THREE.BoxGeometry(0.49, 0.065, 0.42), cushion, sx, 0.44, 0);
    addShadowed(g, new THREE.BoxGeometry(0.47, 0.38, 0.055), cushion, sx, 0.65, -0.2);
  }
  return g;
}

/** 7-part Clinical Ultrasound Machine Console (for ห้อง 11 นัดผ่าตัด/อัลตราซาวด์) */
export function createUltrasoundMachine(p: MaterialPalette): THREE.Group {
  const g = new THREE.Group();
  // Wheeled base & main white medical console tower
  addShadowed(g, new THREE.BoxGeometry(0.56, 0.08, 0.62), p.matteDarkMetal, 0, 0.08, 0);
  addShadowed(g, new THREE.BoxGeometry(0.48, 0.78, 0.52), p.whiteCabinet, 0, 0.5, -0.02);
  // Tilted keyboard & trackball control deck
  addShadowed(g, new THREE.BoxGeometry(0.54, 0.08, 0.44), p.brushedSteel, 0, 0.92, 0.08);
  addShadowed(g, new THREE.BoxGeometry(0.36, 0.03, 0.2), p.matteDarkMetal, -0.04, 0.97, 0.08, 0, false);
  // Transducer probe holders on side
  addShadowed(g, new THREE.CylinderGeometry(0.026, 0.02, 0.18, 8), p.medicalBlue, 0.28, 0.96, 0.02);
  addShadowed(g, new THREE.CylinderGeometry(0.026, 0.02, 0.18, 8), p.medicalTeal, 0.28, 0.96, 0.14);
  // Articulated monitor post + high-contrast ultrasound imaging screen
  addShadowed(g, new THREE.CylinderGeometry(0.03, 0.035, 0.36, 8), p.chrome, 0, 1.12, -0.14);
  addShadowed(g, new THREE.BoxGeometry(0.54, 0.38, 0.045), p.matteDarkMetal, 0, 1.38, -0.12);
  const usScr = new THREE.Mesh(new THREE.PlaneGeometry(0.49, 0.33), p.screenXray);
  usScr.position.set(0, 1.38, -0.095);
  g.add(usScr);
  return g;
}

export interface SeatedNurseOptions {
  hasGlasses?: boolean;
  capStripes?: 1 | 2;
}

/** Stylized Seated Thai Registered Nurse (crisp white lapel uniform + arched white cap with 1 or 2 black stripes, articulated) */
export function createSeatedNurse(
  p: MaterialPalette,
  actorUpdaters?: ActorUpdater[],
  phaseOffset = 0,
  options?: SeatedNurseOptions,
): THREE.Group {
  const g = new THREE.Group();
  const hasGlasses = options?.hasGlasses ?? false;
  const capStripes = options?.capStripes ?? 1;

  const uniformMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5fb,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const uniformShadeMat = new THREE.MeshStandardMaterial({
    color: 0xe5e7f2,
    roughness: 0.68,
    metalness: 0.02,
  });
  const capBlackStripeMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  const skinMat = new THREE.MeshStandardMaterial({ color: 0xf4c8a6, roughness: 0.65, metalness: 0.02 });
  const hairMat = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.5, metalness: 0.06 });
  const smileMat = new THREE.MeshStandardMaterial({ color: 0xd96b6b, roughness: 0.5 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.55 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.28,
  });
  p.disposables.push(uniformMat, uniformShadeMat, capBlackStripeMat, skinMat, hairMat, smileMat, frameMat, lensMat);

  // White nurse shoes & lower legs
  [-0.075, 0.075].forEach((lx) => {
    addShadowed(g, new THREE.BoxGeometry(0.085, 0.055, 0.17), p.porcelain, lx, 0.028, 0.3);
    addShadowed(g, new THREE.CylinderGeometry(0.046, 0.038, 0.32, 12), skinMat, lx, 0.21, 0.25);
  });

  // Crisp white seated uniform skirt draping neatly over knees
  addShadowed(g, new THREE.BoxGeometry(0.32, 0.13, 0.35), uniformMat, 0, 0.56, 0.08);
  const skirtFront = addShadowed(g, new THREE.CylinderGeometry(0.145, 0.172, 0.24, 16), uniformMat, 0, 0.43, 0.22);
  skirtFront.scale.set(1.12, 1, 0.72);
  const waist = addShadowed(g, new THREE.CylinderGeometry(0.13, 0.14, 0.04, 16), uniformShadeMat, 0, 0.635, -0.01);
  waist.scale.set(1.15, 1, 0.86);

  // Articulated upper body pivot at waist (y = 0.64)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.64, 0);
  g.add(upperBody);

  // Tailored white nurse uniform bodice + folded V-lapel collar + front buttons
  const torso = addShadowed(upperBody, new THREE.CylinderGeometry(0.125, 0.12, 0.37, 16), uniformMat, 0, 0.185, -0.01);
  torso.scale.set(1.18, 1, 0.85);
  const shoulders = addShadowed(upperBody, new THREE.SphereGeometry(0.14, 14, 12), uniformMat, 0, 0.335, -0.01);
  shoulders.scale.set(1.32, 0.48, 0.78);
  addShadowed(upperBody, new THREE.BoxGeometry(0.075, 0.09, 0.02), skinMat, 0, 0.35, 0.1, 0, false);
  const lapelL = addShadowed(upperBody, new THREE.BoxGeometry(0.065, 0.12, 0.018), p.porcelain, -0.055, 0.32, 0.112, 0, false);
  lapelL.rotation.z = 0.28;
  const lapelR = addShadowed(upperBody, new THREE.BoxGeometry(0.065, 0.12, 0.018), p.porcelain, 0.055, 0.32, 0.112, 0, false);
  lapelR.rotation.z = -0.28;
  [0.22, 0.12].forEach((by) => {
    addShadowed(upperBody, new THREE.CylinderGeometry(0.012, 0.012, 0.01, 10), uniformShadeMat, 0, by, 0.112, 0, false);
    upperBody.children[upperBody.children.length - 1].rotation.x = Math.PI / 2;
  });
  addShadowed(upperBody, new THREE.BoxGeometry(0.062, 0.028, 0.012), p.medicalBlue, 0.088, 0.24, 0.112, -0.15, false);

  // Articulated nurse arms resting forward toward counter height
  const makeNurseArm = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.195, 0.31, 0.01);
    const sleeve = addShadowed(piv, new THREE.CylinderGeometry(0.058, 0.064, 0.15, 12), uniformMat, 0, -0.04, 0);
    sleeve.rotation.z = side * 0.3;
    const upperArm = addShadowed(piv, new THREE.CylinderGeometry(0.039, 0.035, 0.16, 10), skinMat, side * 0.015, -0.13, 0.05);
    upperArm.rotation.x = -0.45;
    const forearm = addShadowed(piv, new THREE.CylinderGeometry(0.034, 0.029, 0.22, 10), skinMat, -side * 0.045, -0.11, 0.17);
    forearm.rotation.x = Math.PI / 2 - 0.35;
    forearm.rotation.z = side * 0.34;
    addShadowed(piv, new THREE.SphereGeometry(0.035, 10, 8), skinMat, -side * 0.095, -0.06, 0.26);
    upperBody.add(piv);
    return piv;
  };
  const leftArm = makeNurseArm(-1);
  const rightArm = makeNurseArm(1);

  // Articulated Head + Hair + Arched Nurse Cap group (pivots at neck y = 0.42)
  const head = new THREE.Group();
  head.position.set(0, 0.42, 0);
  upperBody.add(head);

  addShadowed(head, new THREE.CylinderGeometry(0.052, 0.06, 0.1, 12), skinMat, 0, 0.0, 0);
  const skull = addShadowed(head, new THREE.SphereGeometry(0.142, 20, 16), skinMat, 0, 0.13, 0.01);
  skull.scale.set(0.96, 1.02, 0.98);
  addShadowed(head, new THREE.SphereGeometry(0.014, 8, 8), hairMat, -0.048, 0.14, 0.138, 0, false);
  addShadowed(head, new THREE.SphereGeometry(0.014, 8, 8), hairMat, 0.048, 0.14, 0.138, 0, false);
  addShadowed(head, new THREE.BoxGeometry(0.048, 0.014, 0.012), smileMat, 0, 0.075, 0.138, 0, false);
  addShadowed(head, new THREE.SphereGeometry(0.025, 8, 8), skinMat, -0.135, 0.12, 0);
  addShadowed(head, new THREE.SphereGeometry(0.025, 8, 8), skinMat, 0.135, 0.12, 0);

  if (hasGlasses) {
    [-0.048, 0.048].forEach((gx) => {
      addShadowed(head, new THREE.TorusGeometry(0.036, 0.0055, 8, 18), frameMat, gx, 0.142, 0.148, 0, false);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.033, 14), lensMat);
      lens.position.set(gx, 0.142, 0.147);
      head.add(lens);
      addShadowed(head, new THREE.BoxGeometry(0.006, 0.007, 0.135), frameMat, Math.sign(gx) * 0.088, 0.142, 0.082, 0, false);
    });
    addShadowed(head, new THREE.BoxGeometry(0.026, 0.007, 0.007), frameMat, 0, 0.144, 0.15, 0, false);
  }

  const hairCap = addShadowed(head, new THREE.SphereGeometry(0.15, 20, 16), hairMat, 0, 0.145, -0.018);
  hairCap.scale.set(1.0, 1.0, 1.03);
  const bangL = addShadowed(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, -0.072, 0.22, 0.075);
  bangL.scale.set(1.25, 0.5, 0.78);
  const bangR = addShadowed(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0.072, 0.22, 0.075);
  bangR.scale.set(1.25, 0.5, 0.78);
  const lowBun = addShadowed(head, new THREE.SphereGeometry(0.075, 14, 12), hairMat, 0, 0.1, -0.175);
  lowBun.scale.set(1.08, 0.92, 0.85);

  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.15, -0.015);
  capGroup.rotation.x = -0.26;
  const capArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.168, 0.184, 0.115, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    uniformMat,
  );
  capArch.rotation.x = -Math.PI / 2;
  capArch.castShadow = true;
  capGroup.add(capArch);
  const capBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.166, 18, 12, 0, Math.PI * 2, 0, Math.PI * 0.48),
    uniformMat,
  );
  capBack.position.set(0, 0.005, -0.045);
  capBack.scale.set(1.02, 1.02, 0.45);
  capGroup.add(capBack);

  if (capStripes === 2) {
    // Two distinct parallel black velvet stripes across the arched white nurse cap
    const stripeFront = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1818, 0.1858, 0.017, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
      capBlackStripeMat,
    );
    stripeFront.position.set(0, 0.002, 0.039);
    stripeFront.rotation.x = -Math.PI / 2;
    capGroup.add(stripeFront);

    const stripeBack = new THREE.Mesh(
      new THREE.CylinderGeometry(0.1766, 0.1806, 0.017, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
      capBlackStripeMat,
    );
    stripeBack.position.set(0, 0.002, 0.006);
    stripeBack.rotation.x = -Math.PI / 2;
    capGroup.add(stripeBack);
  } else {
    const capStripe = new THREE.Mesh(
      new THREE.CylinderGeometry(0.181, 0.185, 0.026, 24, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
      capBlackStripeMat,
    );
    capStripe.position.set(0, 0.002, 0.032);
    capStripe.rotation.x = -Math.PI / 2;
    capGroup.add(capStripe);
  }
  head.add(capGroup);

  attachSeatedWorkAnimation({ upperBody, head, leftArm, rightArm }, phaseOffset, actorUpdaters, 'desk');
  return g;
}

/** Stylized Seated Female Clinic Staff in Yellow Blouse & Skirt with Hair Bun (optional glasses, articulated) */
export function createSeatedYellowStaff(
  p: MaterialPalette,
  actorUpdaters?: ActorUpdater[],
  phaseOffset = 0,
  options?: { hasGlasses?: boolean },
): THREE.Group {
  const fStaff = new THREE.Group();
  const hasGlasses = options?.hasGlasses ?? false;

  const yellowTopMat = new THREE.MeshStandardMaterial({ color: 0xfacc15, roughness: 0.72, metalness: 0.02 });
  const yellowSkirtMat = new THREE.MeshStandardMaterial({ color: 0xeab308, roughness: 0.78, metalness: 0.02 });
  const waistRibbonMat = new THREE.MeshStandardMaterial({ color: 0xca8a04, roughness: 0.65, metalness: 0.04 });
  const fSkinMat = new THREE.MeshStandardMaterial({ color: 0xf4c8a6, roughness: 0.66, metalness: 0.02 });
  const fHairMat = new THREE.MeshStandardMaterial({ color: 0x1e1916, roughness: 0.52, metalness: 0.06 });
  const fShoeMat = new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.45, metalness: 0.1 });
  const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.32, metalness: 0.55 });
  const lensMat = new THREE.MeshStandardMaterial({
    color: 0xe0f2fe,
    roughness: 0.1,
    metalness: 0.1,
    transparent: true,
    opacity: 0.28,
  });
  p.disposables.push(yellowTopMat, yellowSkirtMat, waistRibbonMat, fSkinMat, fHairMat, fShoeMat, frameMat, lensMat);

  // Flat shoes & lower legs under desk
  [-0.075, 0.075].forEach((lx) => {
    addShadowed(fStaff, new THREE.BoxGeometry(0.085, 0.055, 0.17), fShoeMat, lx, 0.028, 0.31);
    addShadowed(fStaff, new THREE.CylinderGeometry(0.046, 0.038, 0.32, 12), fSkinMat, lx, 0.21, 0.26);
  });

  // Yellow skirt seated on cushion & draping over knees
  addShadowed(fStaff, new THREE.BoxGeometry(0.32, 0.13, 0.36), yellowSkirtMat, 0, 0.56, 0.09);
  const skirtFront = addShadowed(fStaff, new THREE.CylinderGeometry(0.145, 0.175, 0.24, 16), yellowSkirtMat, 0, 0.43, 0.23);
  skirtFront.scale.set(1.12, 1, 0.72);
  const belt = addShadowed(fStaff, new THREE.CylinderGeometry(0.132, 0.142, 0.045, 16), waistRibbonMat, 0, 0.635, -0.01);
  belt.scale.set(1.15, 1, 0.86);

  // Articulated upper body pivot at waist (y = 0.64)
  const fUpper = new THREE.Group();
  fUpper.position.set(0, 0.64, 0);
  fStaff.add(fUpper);

  // Fitted yellow blouse torso + crisp collar & ID badge
  const torso = addShadowed(fUpper, new THREE.CylinderGeometry(0.125, 0.12, 0.36, 16), yellowTopMat, 0, 0.18, -0.01);
  torso.scale.set(1.18, 1, 0.84);
  const sh = addShadowed(fUpper, new THREE.SphereGeometry(0.14, 14, 12), yellowTopMat, 0, 0.33, -0.01);
  sh.scale.set(1.32, 0.48, 0.78);
  const collar = addShadowed(fUpper, new THREE.TorusGeometry(0.078, 0.016, 8, 16), p.porcelain, 0, 0.38, 0.0, 0, false);
  collar.rotation.x = Math.PI / 2;
  addShadowed(fUpper, new THREE.BoxGeometry(0.065, 0.085, 0.014), p.porcelain, 0.085, 0.23, 0.11, -0.15, false);

  // Articulated yellow-sleeve arms resting forward toward desk
  const makeStaffArm = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.19, 0.3, 0.01);
    const sleeve = addShadowed(piv, new THREE.SphereGeometry(0.068, 12, 10), yellowTopMat, 0, -0.01, 0);
    sleeve.scale.set(0.92, 1.15, 0.95);
    const upperArm = addShadowed(piv, new THREE.CylinderGeometry(0.04, 0.036, 0.18, 10), fSkinMat, side * 0.01, -0.11, 0.04);
    upperArm.rotation.x = -0.35;
    const forearm = addShadowed(piv, new THREE.CylinderGeometry(0.035, 0.03, 0.22, 10), fSkinMat, -side * 0.03, -0.155, 0.16);
    forearm.rotation.x = Math.PI / 2 - 0.12;
    forearm.rotation.z = side * 0.28;
    addShadowed(piv, new THREE.SphereGeometry(0.036, 10, 8), fSkinMat, -side * 0.07, -0.16, 0.26);
    fUpper.add(piv);
    return piv;
  };
  const fLeftArm = makeStaffArm(-1);
  const fRightArm = makeStaffArm(1);

  // Articulated neck, head & tied-up bun (pivot y = 0.42)
  const fHeadGroup = new THREE.Group();
  fHeadGroup.position.set(0, 0.42, 0);
  fUpper.add(fHeadGroup);

  addShadowed(fHeadGroup, new THREE.CylinderGeometry(0.052, 0.06, 0.1, 12), fSkinMat, 0, 0, 0.0);
  const fHead = addShadowed(fHeadGroup, new THREE.SphereGeometry(0.142, 20, 16), fSkinMat, 0, 0.13, 0.01);
  fHead.scale.set(0.96, 1.02, 0.98);
  addShadowed(fHeadGroup, new THREE.SphereGeometry(0.014, 8, 8), fHairMat, -0.048, 0.14, 0.138, 0, false);
  addShadowed(fHeadGroup, new THREE.SphereGeometry(0.014, 8, 8), fHairMat, 0.048, 0.14, 0.138, 0, false);
  addShadowed(fHeadGroup, new THREE.SphereGeometry(0.026, 8, 8), fSkinMat, -0.135, 0.12, 0.0);
  addShadowed(fHeadGroup, new THREE.SphereGeometry(0.026, 8, 8), fSkinMat, 0.135, 0.12, 0.0);

  if (hasGlasses) {
    [-0.048, 0.048].forEach((gx) => {
      addShadowed(fHeadGroup, new THREE.TorusGeometry(0.036, 0.0055, 8, 18), frameMat, gx, 0.142, 0.148, 0, false);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.033, 14), lensMat);
      lens.position.set(gx, 0.142, 0.147);
      fHeadGroup.add(lens);
      addShadowed(fHeadGroup, new THREE.BoxGeometry(0.006, 0.007, 0.135), frameMat, Math.sign(gx) * 0.088, 0.142, 0.082, 0, false);
    });
    addShadowed(fHeadGroup, new THREE.BoxGeometry(0.026, 0.007, 0.007), frameMat, 0, 0.144, 0.15, 0, false);
  }

  const hairCap = addShadowed(fHeadGroup, new THREE.SphereGeometry(0.15, 20, 16), fHairMat, 0, 0.15, -0.018);
  hairCap.scale.set(1.0, 1.02, 1.03);
  const bangL = addShadowed(fHeadGroup, new THREE.SphereGeometry(0.075, 12, 10), fHairMat, -0.072, 0.23, 0.075);
  bangL.scale.set(1.2, 0.55, 0.8);
  const bangR = addShadowed(fHeadGroup, new THREE.SphereGeometry(0.075, 12, 10), fHairMat, 0.072, 0.23, 0.075);
  bangR.scale.set(1.2, 0.55, 0.8);
  const tie = addShadowed(fHeadGroup, new THREE.TorusGeometry(0.048, 0.014, 8, 16), yellowTopMat, 0, 0.15, -0.145, 0, false);
  tie.rotation.x = 0.25;
  const bun = addShadowed(fHeadGroup, new THREE.SphereGeometry(0.082, 14, 12), fHairMat, 0, 0.155, -0.195);
  bun.scale.set(1.05, 0.96, 0.88);

  attachSeatedWorkAnimation({ upperBody: fUpper, head: fHeadGroup, leftArm: fLeftArm, rightArm: fRightArm }, phaseOffset, actorUpdaters, 'desk');
  return fStaff;
}

/** Complete Room Interior Populator */
export function populateRoomInterior(
  roomId: string,
  cx: number,
  cz: number,
  p: MaterialPalette,
  maxAniso: number,
  actorUpdaters?: ActorUpdater[],
): THREE.Group {
  const g = new THREE.Group();
  g.position.set(cx, 0, cz);

  // 1. Standard Examination Rooms (1-9)
  if (roomId.startsWith('exam')) {
    const num = Number(roomId.replace('exam', ''));
    const isTopRow = num >= 7; // exam 7, 8, 9 middle row
    const flip = num === 3 ? -1 : num % 2 === 0 ? -1 : 1;

    // Doctor desk + chairs + assigned animated seated physician (white lab coat + stethoscope)
    const desk = createDoctorDesk(p, num === 4 ? p.screenEcg : p.screenEhr);
    const doctor = createSeatedDoctor(p, num, actorUpdaters);
    doctor.position.set(-0.05, 0, -0.56);
    desk.add(doctor);

    // Active consulting patients seated in select examination rooms
    if (num === 1 || num === 3 || num === 5 || num === 8) {
      const consultPatient = createSeatedPatient(
        p,
        {
          gender: num % 2 === 0 ? 'female' : 'male',
          elderly: num === 5,
          shirtIdx: (num * 2 + 1) % 10,
          pantsIdx: num % 5,
          skinIdx: num % 4,
          hairIdx: num % 3,
          hasGlasses: num === 1 || num === 5,
        },
        'bench',
      );
      consultPatient.group.position.set(-0.34, 0, 0.72);
      consultPatient.group.rotation.y = Math.PI;
      desk.add(consultPatient.group);
      attachSeatedWorkAnimation(consultPatient, num * 1.13 + 0.5, actorUpdaters, 'patient');
    }

    desk.position.set(isTopRow ? -0.85 : -0.85 * flip, 0, isTopRow ? -0.1 : 0.65);
    desk.rotation.y = isTopRow ? Math.PI / 2 : flip > 0 ? 0.2 : -0.2;
    if (num === 7) {
      desk.scale.set(0.84, 1, 0.84);
      desk.position.set(-0.68, 0, -0.1);
    }
    g.add(desk);

    // Exam bed
    const bed = createExamBed(p, true);
    bed.position.set(isTopRow ? 1.0 : 1.0 * flip, 0, isTopRow ? 0.1 : -0.45);
    bed.rotation.y = isTopRow ? Math.PI / 2 : Math.PI / 2;
    if (num === 7) {
      bed.scale.set(0.86, 1, 0.86);
      bed.position.set(0.82, 0, 0.1);
    }
    g.add(bed);

    // Wash sink against back/side wall
    const sink = createWashSink(p);
    if (isTopRow) {
      sink.position.set(-1.3, 0, 1.55);
      sink.rotation.y = Math.PI;
    } else {
      sink.position.set(-1.2 * flip, 0, num === 1 || num === 2 ? 2.45 : 1.72);
      sink.rotation.y = Math.PI;
    }
    g.add(sink);

    // Subtle specialized equipment in select rooms
    if (num === 4 || num === 6) {
      const cart = createMedicalCart(p, true);
      cart.position.set(0.05, 0, 1.4);
      g.add(cart);
    } else if (num === 2) {
      // Digital weighing scale + height rod
      addShadowed(g, new THREE.BoxGeometry(0.4, 0.08, 0.44), p.whiteCabinet, 0.1, 0.04, 1.5);
      addShadowed(g, new THREE.CylinderGeometry(0.02, 0.02, 1.85, 8), p.chrome, 0.1, 0.95, 1.68);
      addShadowed(g, new THREE.BoxGeometry(0.24, 0.04, 0.22), p.matteDarkMetal, 0.1, 1.76, 1.58);
    } else if (num === 9) {
      // CRITICAL MATCH TO FLOOR PLAN: Red Fire Extinguisher + prominent symbol badge in Exam Room 9!
      const ext = createFireExtinguisher(p, maxAniso);
      ext.position.set(1.58, 0, -1.32);
      ext.rotation.y = -Math.PI / 2;
      g.add(ext);

      // Prominent floating safety symbol badge directly above the extinguisher so it's unmistakable from overview
      const marker = createFireExtinguisherMarkerSprite(maxAniso);
      marker.position.set(1.55, 2.72, -1.25);
      p.disposables.push(marker.material, marker.material.map!);
      g.add(marker);
    }
    return g;
  }

  // 2. ห้องส่องกล้อง (Endoscopy Suite)
  if (roomId === 'endoscopy') {
    // Articulated endoscopy stretcher in center
    const bed = createExamBed(p, false);
    bed.position.set(-0.3, 0, 0.05);
    g.add(bed);
    // Endoscopy video tower (3-tier rack + live endoscopy screen + coiled scope)
    const tower = new THREE.Group();
    tower.position.set(-1.65, 0, -0.75);
    tower.rotation.y = 0.55;
    addShadowed(tower, new THREE.BoxGeometry(0.68, 1.38, 0.56), p.whiteCabinet, 0, 0.69, 0);
    addShadowed(tower, new THREE.BoxGeometry(0.58, 0.16, 0.46), p.matteDarkMetal, 0, 0.52, 0.06);
    addShadowed(tower, new THREE.BoxGeometry(0.58, 0.16, 0.46), p.matteDarkMetal, 0, 0.86, 0.06);
    // High-res monitor on top
    addShadowed(tower, new THREE.BoxGeometry(0.66, 0.46, 0.05), p.matteDarkMetal, 0, 1.66, 0.02);
    const endoScr = new THREE.Mesh(new THREE.PlaneGeometry(0.6, 0.4), p.screenEndo);
    endoScr.position.set(0, 1.66, 0.048);
    tower.add(endoScr);
    // Scope hanger pole + coiled black scope
    addShadowed(tower, new THREE.CylinderGeometry(0.015, 0.015, 1.9, 8), p.chrome, 0.42, 0.95, 0);
    addShadowed(tower, new THREE.TorusGeometry(0.14, 0.018, 8, 18), p.matteDarkMetal, 0.42, 1.48, 0.04);
    g.add(tower);

    // Overhead articulated surgical LED lamp
    addShadowed(g, new THREE.CylinderGeometry(0.04, 0.04, 0.65, 10), p.chrome, -0.2, 2.35, -0.2);
    addShadowed(g, new THREE.CylinderGeometry(0.36, 0.28, 0.1, 18), p.whiteCabinet, -0.2, 2.02, 0.05);
    addShadowed(g, new THREE.CylinderGeometry(0.24, 0.24, 0.02, 16), p.porcelain, -0.2, 1.96, 0.05, 0, false);

    // Instrument cart + doctor stool + sink
    const cart = createMedicalCart(p, true);
    cart.position.set(1.55, 0, -0.6);
    g.add(cart);
    const sink = createWashSink(p);
    sink.position.set(2.55, 0, -1.55);
    g.add(sink);
    const stool = createSwivelChair(p, p.medicalTeal);
    stool.position.set(-0.3, 0, -0.95);
    g.add(stool);

    // Endoscopy room staff member: short & stout build, glasses, black-and-white curly hair, green surgical scrubs (animated)
    const staff = new THREE.Group();
    staff.position.set(0.62, 0, 0.98);
    staff.rotation.y = Math.PI - 0.3;
    const endoBody = new THREE.Group();
    staff.add(endoBody);

    const scrubGreenMat = new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.78, metalness: 0.02 });
    const scrubTrimMat = new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8, metalness: 0.02 });
    const skinMat = new THREE.MeshStandardMaterial({ color: 0xf1c29b, roughness: 0.68, metalness: 0.02 });
    const hairBlackMat = new THREE.MeshStandardMaterial({ color: 0x171717, roughness: 0.88, metalness: 0.02 });
    const hairWhiteMat = new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.85, metalness: 0.02 });
    const hairSaltMat = new THREE.MeshStandardMaterial({ color: 0x64748b, roughness: 0.86, metalness: 0.02 });
    const frameMat = new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.35, metalness: 0.55 });
    p.disposables.push(scrubGreenMat, scrubTrimMat, skinMat, hairBlackMat, hairWhiteMat, hairSaltMat, frameMat);

    // Articulated short stout legs & clogs (hip pivot y = 0.49)
    const makeEndoLeg = (sx: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(sx, 0.49, 0);
      addShadowed(piv, new THREE.CylinderGeometry(0.105, 0.095, 0.4, 14), scrubGreenMat, 0, -0.2, 0);
      addShadowed(piv, new THREE.BoxGeometry(0.14, 0.09, 0.22), p.matteDarkMetal, 0, -0.445, 0.03);
      endoBody.add(piv);
      return piv;
    };
    const endoLeftLeg = makeEndoLeg(-0.135);
    const endoRightLeg = makeEndoLeg(0.135);

    // Plump rounded torso in green scrubs
    const belly = addShadowed(endoBody, new THREE.SphereGeometry(0.32, 20, 16), scrubGreenMat, 0, 0.72, 0.02);
    belly.scale.set(1.06, 0.94, 0.95);
    addShadowed(endoBody, new THREE.CylinderGeometry(0.31, 0.34, 0.26, 18), scrubGreenMat, 0, 0.57, 0.01);
    const shoulders = addShadowed(endoBody, new THREE.SphereGeometry(0.28, 16, 12), scrubGreenMat, 0, 0.91, 0);
    shoulders.scale.set(1.12, 0.52, 0.82);
    addShadowed(endoBody, new THREE.BoxGeometry(0.14, 0.08, 0.05), scrubTrimMat, 0, 0.96, 0.22, 0, false);
    addShadowed(endoBody, new THREE.BoxGeometry(0.08, 0.1, 0.015), p.porcelain, 0.14, 0.85, 0.29, -0.18, false);
    addShadowed(endoBody, new THREE.BoxGeometry(0.075, 0.025, 0.018), p.medicalBlue, 0.14, 0.885, 0.295, -0.18, false);

    // Articulated chubby arms (clipboard on right/left side)
    const makeEndoArm = (side: number): THREE.Group => {
      const piv = new THREE.Group();
      piv.position.set(side * 0.35, 0.9, 0.02);
      const sleeve = addShadowed(piv, new THREE.CylinderGeometry(0.085, 0.08, 0.22, 12), scrubGreenMat, 0, -0.06, 0);
      sleeve.rotation.z = side * 0.34;
      const forearm = addShadowed(piv, new THREE.CylinderGeometry(0.062, 0.056, 0.22, 12), skinMat, side * 0.06, -0.23, 0.06);
      forearm.rotation.z = side * 0.16;
      forearm.rotation.x = -0.32;
      addShadowed(piv, new THREE.SphereGeometry(0.06, 10, 10), skinMat, side * 0.07, -0.34, 0.12);
      if (side === -1) {
        addShadowed(piv, new THREE.BoxGeometry(0.2, 0.26, 0.02), p.medicalBlue, 0.01, -0.3, 0.22, 0.35, false);
        addShadowed(piv, new THREE.BoxGeometry(0.16, 0.21, 0.024), p.porcelain, 0.01, -0.3, 0.225, 0.35, false);
      }
      endoBody.add(piv);
      return piv;
    };
    const endoLeftArm = makeEndoArm(-1);
    const endoRightArm = makeEndoArm(1);

    // Articulated head group (neck pivot y = 1.03)
    const endoHead = new THREE.Group();
    endoHead.position.set(0, 1.03, 0);
    endoBody.add(endoHead);

    addShadowed(endoHead, new THREE.CylinderGeometry(0.085, 0.105, 0.1, 12), skinMat, 0, 0, 0);
    const head = addShadowed(endoHead, new THREE.SphereGeometry(0.185, 20, 16), skinMat, 0, 0.16, 0);
    head.scale.set(1.03, 0.96, 1.0);
    addShadowed(endoHead, new THREE.SphereGeometry(0.04, 10, 8), skinMat, -0.185, 0.15, -0.01);
    addShadowed(endoHead, new THREE.SphereGeometry(0.04, 10, 8), skinMat, 0.185, 0.15, -0.01);
    addShadowed(endoHead, new THREE.SphereGeometry(0.028, 10, 8), skinMat, 0, 0.13, 0.185, 0, false);
    addShadowed(endoHead, new THREE.SphereGeometry(0.018, 8, 8), frameMat, -0.068, 0.17, 0.168, 0, false);
    addShadowed(endoHead, new THREE.SphereGeometry(0.018, 8, 8), frameMat, 0.068, 0.17, 0.168, 0, false);

    [-0.068, 0.068].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.052, 0.009, 8, 18), frameMat);
      rim.position.set(gx, 0.17, 0.182);
      endoHead.add(rim);
      const lens = new THREE.Mesh(new THREE.CircleGeometry(0.046, 16), p.glassPanel);
      lens.position.set(gx, 0.17, 0.18);
      endoHead.add(lens);
    });
    addShadowed(endoHead, new THREE.BoxGeometry(0.036, 0.014, 0.014), frameMat, 0, 0.175, 0.184, 0, false);
    addShadowed(endoHead, new THREE.BoxGeometry(0.012, 0.014, 0.18), frameMat, -0.125, 0.175, 0.095, 0, false);
    addShadowed(endoHead, new THREE.BoxGeometry(0.012, 0.014, 0.18), frameMat, 0.125, 0.175, 0.095, 0, false);

    const curls: [number, number, number, number, number][] = [
      [0.0, 0.35, 0.02, 0.072, 0], [-0.08, 0.33, 0.07, 0.066, 1], [0.09, 0.33, 0.06, 0.066, 0],
      [-0.15, 0.28, 0.03, 0.064, 0], [0.15, 0.28, 0.03, 0.064, 1], [0.0, 0.32, 0.11, 0.062, 1],
      [-0.07, 0.29, 0.13, 0.056, 0], [0.08, 0.29, 0.12, 0.058, 2], [-0.17, 0.21, -0.03, 0.062, 1],
      [0.17, 0.21, -0.03, 0.062, 0], [-0.14, 0.3, -0.06, 0.068, 2], [0.14, 0.3, -0.06, 0.068, 0],
      [0.0, 0.34, -0.08, 0.072, 1], [-0.07, 0.31, -0.13, 0.068, 0], [0.07, 0.31, -0.13, 0.068, 1],
      [-0.15, 0.23, -0.11, 0.066, 0], [0.15, 0.23, -0.11, 0.066, 1], [0.0, 0.24, -0.16, 0.07, 0],
      [-0.09, 0.19, -0.16, 0.064, 1], [0.09, 0.19, -0.16, 0.064, 0], [-0.15, 0.14, -0.12, 0.058, 2],
      [0.15, 0.14, -0.12, 0.058, 0], [0.0, 0.14, -0.17, 0.062, 1], [-0.08, 0.11, -0.15, 0.055, 0],
      [0.08, 0.11, -0.15, 0.055, 1],
    ];
    const curlMats = [hairBlackMat, hairWhiteMat, hairSaltMat];
    curls.forEach(([cxp, cyp, czp, cr, ci]) => {
      addShadowed(endoHead, new THREE.SphereGeometry(cr, 10, 8), curlMats[ci], cxp, cyp, czp);
    });

    // Real-time stepping patrol around the endoscopy bed, video tower, and instrument cart
    if (actorUpdaters) {
      const ePts = [
        { x: 0.62, z: 0.98, pause: 2.2, lookYaw: Math.PI - 0.3 },
        { x: -0.78, z: 1.02, pause: 2.0, lookYaw: Math.PI + 0.45 },
        { x: 1.18, z: 0.82, pause: 2.0, lookYaw: Math.PI - 0.1 },
      ];
      let eSeg = 0;
      let eProg = 0;
      let ePause = 1.4;
      let eCycle = 0;
      let eYaw = ePts[0].lookYaw;
      actorUpdaters.push((dt, elapsed) => {
        if (ePause > 0) {
          ePause -= dt;
          endoLeftLeg.rotation.x *= 0.84;
          endoRightLeg.rotation.x *= 0.84;
          endoLeftArm.rotation.x = Math.sin(elapsed * 1.4) * 0.06;
          endoRightArm.rotation.x = Math.sin(elapsed * 1.8) * 0.14;
          endoBody.position.y *= 0.84;
          let d = ePts[eSeg].lookYaw - eYaw;
          while (d > Math.PI) d -= Math.PI * 2;
          while (d < -Math.PI) d += Math.PI * 2;
          eYaw += d * Math.min(1, dt * 4.2);
          staff.rotation.y = eYaw;
          endoHead.rotation.y = Math.sin(elapsed * 0.9) * 0.28;
          return;
        }
        const a = ePts[eSeg];
        const next = (eSeg + 1) % ePts.length;
        const b = ePts[next];
        const len = Math.hypot(b.x - a.x, b.z - a.z) || 0.001;
        const step = 0.56 * dt;
        eProg += step / len;
        if (eProg >= 1) {
          eProg = 0;
          eSeg = next;
          ePause = b.pause;
        }
        const ca = ePts[eSeg];
        const cb = ePts[(eSeg + 1) % ePts.length];
        staff.position.set(THREE.MathUtils.lerp(ca.x, cb.x, eProg), 0, THREE.MathUtils.lerp(ca.z, cb.z, eProg));
        let d = Math.atan2(cb.x - ca.x, cb.z - ca.z) - eYaw;
        while (d > Math.PI) d -= Math.PI * 2;
        while (d < -Math.PI) d += Math.PI * 2;
        eYaw += d * Math.min(1, dt * 5.5);
        staff.rotation.y = eYaw;
        eCycle += step * 5.4;
        const sw = Math.sin(eCycle) * 0.4;
        endoLeftLeg.rotation.x = sw;
        endoRightLeg.rotation.x = -sw;
        endoLeftArm.rotation.x = Math.sin(eCycle) * 0.06;
        endoRightArm.rotation.x = sw * 0.65;
        endoBody.position.y = Math.abs(Math.sin(eCycle)) * 0.024;
        endoHead.rotation.y = Math.sin(eCycle * 0.3) * 0.1;
      });
    }

    g.add(staff);
    return g;
  }

  // 3. ห้อง X-Ray (Radiology Room)
  if (roomId === 'xray') {
    // Motorized radiography table
    addShadowed(g, new THREE.BoxGeometry(1.15, 0.68, 0.62), p.whiteCabinet, -0.2, 0.34, 0.1);
    addShadowed(g, new THREE.BoxGeometry(2.15, 0.08, 0.82), p.matteDarkMetal, -0.2, 0.72, 0.1);
    addShadowed(g, new THREE.BoxGeometry(1.9, 0.04, 0.7), p.brushedSteel, -0.2, 0.77, 0.1);

    // Overhead X-Ray tube crane + collimator
    addShadowed(g, new THREE.BoxGeometry(2.6, 0.08, 0.12), p.brushedSteel, -0.2, 2.38, 0.1);
    addShadowed(g, new THREE.CylinderGeometry(0.05, 0.05, 0.85, 10), p.chrome, -0.2, 1.94, 0.1);
    addShadowed(g, new THREE.CylinderGeometry(0.16, 0.16, 0.48, 14), p.whiteCabinet, -0.2, 1.52, 0.1);
    g.children[g.children.length - 1].rotation.z = Math.PI / 2;
    addShadowed(g, new THREE.BoxGeometry(0.24, 0.2, 0.24), p.matteDarkMetal, -0.2, 1.32, 0.1);
    // Yellow radiation caution collar
    addShadowed(g, new THREE.BoxGeometry(0.26, 0.04, 0.26), p.safetyYellow, -0.2, 1.4, 0.1);

    // Upright Chest Bucky Stand on right wall
    addShadowed(g, new THREE.BoxGeometry(0.14, 1.95, 0.22), p.brushedSteel, 2.95, 0.98, 0.0);
    addShadowed(g, new THREE.BoxGeometry(0.12, 0.64, 0.58), p.whiteCabinet, 2.82, 1.28, 0.0);
    addShadowed(g, new THREE.BoxGeometry(0.02, 0.52, 0.48), p.matteDarkMetal, 2.75, 1.28, 0.0);

    // Lead-glass protective control booth (left corner)
    addShadowed(g, new THREE.BoxGeometry(0.1, 1.05, 1.95), p.matteDarkMetal, -1.75, 0.525, -0.85);
    addShadowed(g, new THREE.BoxGeometry(0.06, 0.92, 1.75), p.leadGlass, -1.75, 1.5, -0.85, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.12, 0.1, 1.95), p.matteDarkMetal, -1.75, 2.0, -0.85);
    // Operator control console inside booth
    addShadowed(g, new THREE.BoxGeometry(0.68, 0.78, 1.35), p.whiteCabinet, -2.55, 0.39, -0.95);
    addShadowed(g, new THREE.BoxGeometry(0.05, 0.38, 0.52), p.matteDarkMetal, -2.35, 1.02, -0.95);
    const xScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.34), p.screenXray);
    xScr.position.set(-2.32, 1.02, -0.95);
    xScr.rotation.y = Math.PI / 2;
    g.add(xScr);
    // Radiation warning sign on wall
    const radTex = createSignTexture('X-RAY', 'RADIATION', '#facc15', '#0f172a', maxAniso);
    p.disposables.push(radTex);
    const radMat = new THREE.MeshStandardMaterial({ map: radTex, roughness: 0.4 });
    p.disposables.push(radMat);
    const radSign = new THREE.Mesh(new THREE.BoxGeometry(0.64, 0.34, 0.03), radMat);
    radSign.position.set(1.6, 1.55, -1.88);
    g.add(radSign);

    // X-Ray Male Radiologic Staff: short buzzcut/skinhead hair, green surgical scrubs (animated patrol)
    const xrayStaff = createScrubStaff(
      p,
      {
        gender: 'male',
        hairStyle: 'buzzcut',
        skinIdx: 1,
        holdingClipboard: true,
        speed: 0.68,
        phaseOffset: 0.8,
        waypoints: [
          { x: 1.25, z: 0.85, pause: 2.2, lookAtYaw: -Math.PI * 0.72 },
          { x: 2.05, z: 0.05, pause: 2.4, lookAtYaw: Math.PI / 2 },
          { x: 1.35, z: 1.15, pause: 0.3 },
          { x: -0.95, z: 1.18, pause: 1.8, lookAtYaw: Math.PI },
          { x: -1.15, z: 0.75, pause: 2.0, lookAtYaw: -Math.PI * 0.75 },
          { x: -0.95, z: 1.18, pause: 0.2 },
          { x: 1.35, z: 1.15, pause: 0.2 },
        ],
      },
      actorUpdaters,
    );
    g.add(xrayStaff);
    return g;
  }

  // 4. ห้องซักล้าง (Instrument Washing Sub-room)
  if (roomId === 'washing') {
    // Double deep stainless scrub sink counter
    addShadowed(g, new THREE.BoxGeometry(2.2, 0.82, 0.62), p.brushedSteel, -0.35, 0.41, -0.35);
    addShadowed(g, new THREE.BoxGeometry(0.75, 0.04, 0.46), p.matteDarkMetal, -0.85, 0.82, -0.35, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.75, 0.04, 0.46), p.matteDarkMetal, 0.05, 0.82, -0.35, 0, false);
    // Dual gooseneck faucets
    addShadowed(g, new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), p.chrome, -0.85, 0.96, -0.56);
    addShadowed(g, new THREE.CylinderGeometry(0.016, 0.016, 0.28, 8), p.chrome, 0.05, 0.96, -0.56);
    // Ultrasonic washer + drying rack
    addShadowed(g, new THREE.BoxGeometry(0.5, 0.28, 0.38), p.whiteCabinet, 1.1, 0.96, -0.35);
    addShadowed(g, new THREE.BoxGeometry(0.72, 0.82, 0.56), p.whiteCabinet, 1.1, 0.41, -0.35);
    return g;
  }

  // 4b. ตู้เครื่องมือส่องกล้อง 2 ตู้ (2 Upright Glass-Door Endoscope Storage & Drying Cabinets)
  if (roomId === 'endo_cabinets') {
    [-0.52, 0.52].forEach((cxOff) => {
      const cab = new THREE.Group();
      cab.position.set(cxOff, 0, -0.1);
      // Outer upright medical cabinet carcass & base plinth
      addShadowed(cab, new THREE.BoxGeometry(0.92, 0.1, 0.58), p.matteDarkMetal, 0, 0.05, 0);
      addShadowed(cab, new THREE.BoxGeometry(0.9, 2.02, 0.54), p.whiteCabinet, 0, 1.11, 0);
      // Dark interior recessed backing panel for contrast behind hanging endoscopes
      addShadowed(cab, new THREE.BoxGeometry(0.76, 1.62, 0.04), p.matteDarkMetal, 0, 1.06, -0.22, 0, false);
      // Top HEPA/UV control panel fascia & green sterile indicator light
      addShadowed(cab, new THREE.BoxGeometry(0.84, 0.18, 0.04), p.matteDarkMetal, 0, 2.01, 0.26, 0, false);
      addShadowed(cab, new THREE.BoxGeometry(0.18, 0.06, 0.02), p.exitGreenEmissive, -0.22, 2.01, 0.285, 0, false);
      // Interior stainless top hanger bar + 3 suspended flexible endoscopes
      addShadowed(cab, new THREE.BoxGeometry(0.72, 0.04, 0.04), p.chrome, 0, 1.76, 0.02, 0, false);
      [-0.22, 0, 0.22].forEach((sx) => {
        // Scope control head & hanging flexible insertion tube
        addShadowed(cab, new THREE.BoxGeometry(0.08, 0.18, 0.08), p.medicalBlue, sx, 1.62, 0.04, 0, false);
        addShadowed(cab, new THREE.CylinderGeometry(0.018, 0.018, 1.15, 8), p.matteDarkMetal, sx, 0.96, 0.04, 0, false);
        addShadowed(cab, new THREE.TorusGeometry(0.075, 0.014, 6, 12), p.matteDarkMetal, sx, 0.42, 0.05, 0, false);
      });
      // Full-height clear glass front door & vertical chrome handle facing South (+Z)
      addShadowed(cab, new THREE.BoxGeometry(0.82, 1.72, 0.03), p.glassPanel, 0, 1.06, 0.27, 0, false);
      addShadowed(cab, new THREE.BoxGeometry(0.03, 0.34, 0.05), p.chrome, 0.34, 1.08, 0.3, 0, false);
      g.add(cab);
    });
    // Clean header sign above the 2 endoscope cabinets
    const ecTex = createSignTexture('ตู้เครื่องมือส่องกล้อง', 'ENDOSCOPE CABINETS', '#ea580c', '#ffffff', maxAniso);
    p.disposables.push(ecTex);
    const ecMat = new THREE.MeshStandardMaterial({ map: ecTex, roughness: 0.35 });
    p.disposables.push(ecMat);
    const ecSign = new THREE.Mesh(new THREE.BoxGeometry(1.18, 0.26, 0.04), ecMat);
    ecSign.position.set(0, 2.28, -0.08);
    g.add(ecSign);
    return g;
  }

  // 5. ห้องหัตถการ (Procedure & Treatment Room — L-shaped around ห้องซักล้าง)
  if (roomId === 'procedure') {
    // Note center of outer box is (12.8, -6.6); open floor is south half (z > -0.5) and east half (x > 0)
    const bed = createExamBed(p, true);
    bed.position.set(1.5, 0, -0.1);
    bed.rotation.y = Math.PI / 2;
    g.add(bed);

    const cart = createMedicalCart(p, true);
    cart.position.set(-0.3, 0, 0.6);
    g.add(cart);

    const iv = createIVStand(p);
    iv.position.set(0.65, 0, -0.65);
    g.add(iv);

    // Tall medical supply cabinet against west wall (below washing room)
    addShadowed(g, new THREE.BoxGeometry(0.55, 1.75, 1.4), p.whiteCabinet, -3.15, 0.88, 0.7);
    addShadowed(g, new THREE.BoxGeometry(0.04, 1.1, 1.2), p.glassPanel, -2.86, 1.15, 0.7, 0, false);

    // Nurse workstation desk in lower-left
    addShadowed(g, new THREE.BoxGeometry(1.2, 0.74, 0.6), p.warmOak, -1.65, 0.37, 0.85);
    const stool = createSwivelChair(p, p.medicalTeal);
    stool.position.set(-1.65, 0, 0.25);
    g.add(stool);

    // 2 Female Procedure Room Staff wearing green surgical scrubs (animated room rounds)
    const procStaff1 = createScrubStaff(
      p,
      {
        gender: 'female',
        hairStyle: 'bun',
        skinIdx: 0,
        holdingClipboard: true,
        speed: 0.66,
        phaseOffset: 0.4,
        waypoints: [
          { x: 0.52, z: 0.05, pause: 2.2, lookAtYaw: Math.PI / 2 - 0.1 },
          { x: 0.52, z: 1.25, pause: 1.6, lookAtYaw: -Math.PI / 2 },
          { x: 2.55, z: 1.15, pause: 0.3 },
          { x: 2.55, z: -0.45, pause: 2.3, lookAtYaw: -Math.PI / 2 },
          { x: 2.55, z: 1.15, pause: 0.3 },
          { x: 0.52, z: 1.25, pause: 0.3 },
        ],
      },
      actorUpdaters,
    );
    g.add(procStaff1);

    const procStaff2 = createScrubStaff(
      p,
      {
        gender: 'female',
        hairStyle: 'ponytail',
        skinIdx: 3,
        holdingClipboard: false,
        speed: 0.64,
        phaseOffset: 2.3,
        waypoints: [
          { x: -0.92, z: -0.05, pause: 2.0, lookAtYaw: Math.PI / 2 + 0.2 },
          { x: -2.42, z: 0.15, pause: 2.4, lookAtYaw: -Math.PI / 2 },
          { x: -2.42, z: 1.48, pause: 0.3 },
          { x: -0.82, z: 1.48, pause: 2.0, lookAtYaw: Math.PI },
          { x: -2.42, z: 1.48, pause: 0.2 },
          { x: -2.42, z: 0.15, pause: 0.2 },
        ],
      },
      actorUpdaters,
    );
    g.add(procStaff2);
    return g;
  }

  // 5a. ตู้ผ้า (Clean Linen & Patient Gown Cabinet beside Changing Room 1 & top bench, facing Procedure Room door)
  if (roomId === 'linen_cabinet') {
    // Base plinth & tall white hospital linen cabinet carcass backed against top wall (z = -11.5)
    addShadowed(g, new THREE.BoxGeometry(1.26, 0.08, 0.58), p.matteDarkMetal, 0, 0.04, -0.06);
    addShadowed(g, new THREE.BoxGeometry(1.24, 1.88, 0.54), p.whiteCabinet, 0, 1.02, -0.06);
    // Lower closed storage doors & chrome handles
    addShadowed(g, new THREE.BoxGeometry(0.58, 0.48, 0.03), p.supplyBinWhite, -0.3, 0.34, 0.215);
    addShadowed(g, new THREE.BoxGeometry(0.58, 0.48, 0.03), p.supplyBinWhite, 0.3, 0.34, 0.215);
    addShadowed(g, new THREE.BoxGeometry(0.025, 0.14, 0.04), p.chrome, -0.06, 0.44, 0.24, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.025, 0.14, 0.04), p.chrome, 0.06, 0.44, 0.24, 0, false);
    // Upper recessed interior backing & 3 shelves stocked with neatly folded hospital linens & patient gowns
    addShadowed(g, new THREE.BoxGeometry(1.12, 1.24, 0.03), p.porcelain, 0, 1.26, -0.29, 0, false);
    const linenStackMats = [p.medicalTeal, p.porcelain, p.medicalBlue];
    [0.64, 1.04, 1.44].forEach((sy, rowIdx) => {
      addShadowed(g, new THREE.BoxGeometry(1.12, 0.025, 0.44), p.brushedSteel, 0, sy, -0.04, 0, false);
      [-0.36, 0.0, 0.36].forEach((lx, colIdx) => {
        const stackMat = linenStackMats[(rowIdx + colIdx) % linenStackMats.length];
        addShadowed(g, new THREE.BoxGeometry(0.28, 0.08, 0.32), stackMat, lx, sy + 0.055, -0.02, 0, false);
        addShadowed(g, new THREE.BoxGeometry(0.27, 0.08, 0.3), stackMat, lx, sy + 0.14, -0.02, 0, false);
        addShadowed(g, new THREE.BoxGeometry(0.26, 0.075, 0.29), stackMat, lx, sy + 0.22, -0.02, 0, false);
      });
    });
    // Double clear-glass upper doors facing South (+Z) toward Procedure Room door + chrome handles
    addShadowed(g, new THREE.BoxGeometry(0.56, 1.28, 0.03), p.glassPanel, -0.3, 1.26, 0.215, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.56, 1.28, 0.03), p.glassPanel, 0.3, 1.26, 0.215, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.03, 1.3, 0.04), p.whiteCabinet, 0, 1.26, 0.215, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.025, 0.28, 0.045), p.chrome, -0.06, 1.18, 0.245, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.025, 0.28, 0.045), p.chrome, 0.06, 1.18, 0.245, 0, false);
    // Top cabinet header sign
    const lcTex = createSignTexture('ตู้ผ้า', 'CLEAN LINEN', '#0d9488', '#ffffff', maxAniso);
    p.disposables.push(lcTex);
    const lcMat = new THREE.MeshStandardMaterial({ map: lcTex, roughness: 0.35 });
    p.disposables.push(lcMat);
    const lcSign = new THREE.Mesh(new THREE.BoxGeometry(0.84, 0.24, 0.04), lcMat);
    lcSign.position.set(0, 2.1, -0.04);
    g.add(lcSign);
    return g;
  }

  // 5b. ห้องเปลี่ยนชุดผู้ป่วย 1 & 2 (Compact Patient Changing Booths facing West toward corridor)
  if (roomId === 'changing1' || roomId === 'changing2') {
    // Compact wooden changing bench against east back wall
    addShadowed(g, new THREE.BoxGeometry(0.34, 0.05, 0.86), p.warmOak, 0.4, 0.44, 0);
    addShadowed(g, new THREE.BoxGeometry(0.3, 0.42, 0.05), p.matteDarkMetal, 0.4, 0.21, -0.34);
    addShadowed(g, new THREE.BoxGeometry(0.3, 0.42, 0.05), p.matteDarkMetal, 0.4, 0.21, 0.34);
    // Full-length changing mirror on north wall
    addShadowed(g, new THREE.BoxGeometry(0.54, 1.48, 0.04), p.chrome, 0.04, 1.12, -0.6);
    // Clothes hook rail + hanging patient gown on south wall
    addShadowed(g, new THREE.BoxGeometry(0.48, 0.08, 0.04), p.brushedSteel, 0.08, 1.56, 0.59);
    addShadowed(g, new THREE.BoxGeometry(0.32, 0.72, 0.06), p.medicalTeal, 0.08, 1.16, 0.54);
    return g;
  }

  // 5c. ตู้ล็อกเกอร์เก็บของผู้ป่วย 5 ชั้น 5 แถว (25 Compartments facing West)
  if (roomId === 'patient_lockers') {
    // Plinth base & main locker cabinet body backed against east outer wall (local x = +0.16)
    addShadowed(g, new THREE.BoxGeometry(0.52, 0.08, 2.02), p.matteDarkMetal, 0.16, 0.04, 0);
    addShadowed(g, new THREE.BoxGeometry(0.5, 1.84, 1.98), p.matteDarkMetal, 0.16, 1.0, 0);
    // Top cap trim
    addShadowed(g, new THREE.BoxGeometry(0.54, 0.04, 2.02), p.brushedSteel, 0.16, 1.94, 0);

    // 5 columns (along Z) × 5 tiers (along Y) = 25 distinct locker doors facing -X
    const doorGeo = new THREE.BoxGeometry(0.032, 0.315, 0.345);
    const ventGeo = new THREE.BoxGeometry(0.015, 0.025, 0.18);
    const lockGeo = new THREE.BoxGeometry(0.024, 0.048, 0.024);
    for (let col = 0; col < 5; col++) {
      const lz = -0.76 + col * 0.38;
      for (let tier = 0; tier < 5; tier++) {
        const ly = 0.27 + tier * 0.36;
        const doorMat = (col + tier) % 2 === 0 ? p.whiteCabinet : p.supplyBinWhite;
        addShadowed(g, doorGeo, doorMat, -0.1, ly, lz);
        // Subtle top ventilation slot & chrome key-lock handle on right side of each door
        addShadowed(g, ventGeo, p.matteDarkMetal, -0.118, ly + 0.105, lz, 0, false);
        addShadowed(g, lockGeo, p.chrome, -0.122, ly - 0.01, lz + 0.12, 0, false);
      }
    }

    // Header label plaque above the locker bank
    const lkTex = createSignTexture('ล็อกเกอร์ผู้ป่วย', 'PATIENT LOCKERS', '#0284c7', '#ffffff', maxAniso);
    p.disposables.push(lkTex);
    const lkMat = new THREE.MeshStandardMaterial({ map: lkTex, roughness: 0.35 });
    p.disposables.push(lkMat);
    const lkSign = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.28, 1.05), lkMat);
    lkSign.position.set(0.16, 2.12, 0);
    g.add(lkSign);
    return g;
  }

  // 5d. ถังทิ้งผ้า 5 ถัง (5 Clinical Wheeled Pedal Soiled-Linen Hamper Bins facing West)
  if (roomId === 'linen_bins') {
    const lidMats = [
      p.medicalBlue,
      p.medicalBlue,
      p.medicalTeal,
      p.safetyYellow,
      p.safetyYellow,
    ];
    [-1.0, -0.5, 0.0, 0.5, 1.0].forEach((bz, idx) => {
      const bin = new THREE.Group();
      bin.position.set(0.14, 0, bz);
      // Stainless wheeled base & 4 corner casters
      addShadowed(bin, new THREE.BoxGeometry(0.4, 0.045, 0.4), p.brushedSteel, 0, 0.075, 0);
      [
        [-0.15, -0.15],
        [0.15, -0.15],
        [-0.15, 0.15],
        [0.15, 0.15],
      ].forEach(([cx, cz]) =>
        addShadowed(bin, new THREE.CylinderGeometry(0.028, 0.028, 0.04, 8), p.matteDarkMetal, cx, 0.03, cz),
      );
      // Main tall linen hamper body (white clinical bin with inner linen bag rim)
      addShadowed(bin, new THREE.BoxGeometry(0.38, 0.68, 0.38), p.whiteCabinet, 0, 0.44, 0);
      // Color-coded hinged hospital linen sorting lid (slightly domed/beveled)
      addShadowed(bin, new THREE.BoxGeometry(0.41, 0.06, 0.41), lidMats[idx], 0, 0.81, 0);
      addShadowed(bin, new THREE.BoxGeometry(0.28, 0.035, 0.28), lidMats[idx], 0, 0.855, 0);
      // Chrome rear push handle & front foot pedal facing corridor (-X)
      addShadowed(bin, new THREE.BoxGeometry(0.025, 0.14, 0.32), p.chrome, 0.2, 0.86, 0);
      addShadowed(bin, new THREE.BoxGeometry(0.1, 0.025, 0.18), p.matteDarkMetal, -0.22, 0.08, 0);
      g.add(bin);
    });
    return g;
  }

  // 6. เคาเตอร์พยาบาล (Clear Glass Partition wall-to-wall with zero gap: ช่อง 2 west, ช่อง 1 east)
  if (roomId === 'nurse_station') {
    const counter = new THREE.Group();
    counter.position.set(0, 0, -2.85);

    // Lower white cabinet & signature medical lime-green counter top spanning full 8.46m wall-to-wall
    addShadowed(counter, new THREE.BoxGeometry(8.46, 0.92, 0.84), p.whiteCabinet, 0, 0.46, 0);
    addShadowed(counter, new THREE.BoxGeometry(8.5, 0.08, 0.94), p.nurseGreen, 0, 0.95, 0);
    addShadowed(counter, new THREE.BoxGeometry(8.46, 0.16, 0.04), p.nurseGreen, 0, 0.72, -0.43);

    // Clear glass partition wall flush with west & east walls (posts at -4.2, 0, +4.2)
    [-4.2, 0, 4.2].forEach((px) => {
      addShadowed(counter, new THREE.BoxGeometry(0.06, 1.18, 0.06), p.brushedSteel, px, 1.58, -0.4);
    });
    addShadowed(counter, new THREE.BoxGeometry(8.46, 0.07, 0.07), p.brushedSteel, 0, 2.15, -0.4);

    // Clear glass panes for ช่อง 2 (west) and ช่อง 1 (east), meeting side walls with zero walk-through gap
    [-2.1, 2.1].forEach((bayX, idx) => {
      // Upper clear glass pane above pass-through opening
      addShadowed(counter, new THREE.BoxGeometry(4.14, 0.84, 0.03), p.glassPanel, bayX, 1.7, -0.4, 0, false);
      // Side clear glass strips framing the central pass-through slot
      addShadowed(counter, new THREE.BoxGeometry(1.68, 0.3, 0.03), p.glassPanel, bayX - 1.22, 1.13, -0.4, 0, false);
      addShadowed(counter, new THREE.BoxGeometry(1.68, 0.3, 0.03), p.glassPanel, bayX + 1.22, 1.13, -0.4, 0, false);
      // Stainless slot sill trim
      addShadowed(counter, new THREE.BoxGeometry(0.76, 0.02, 0.12), p.chrome, bayX, 1.0, -0.4, 0, false);

      // Overhead double-sided channel number sign: ช่อง 2 (west/-X) and ช่อง 1 (east/+X)
      const labelNum = idx === 0 ? 'ช่อง 2' : 'ช่อง 1';
      const subLabel = idx === 0 ? 'WINDOW 2' : 'WINDOW 1';
      const chTex = createSignTexture(labelNum, subLabel, '#15803d', '#ffffff', maxAniso);
      p.disposables.push(chTex);
      const chMat = new THREE.MeshStandardMaterial({
        map: chTex,
        emissiveMap: chTex,
        emissive: 0xffffff,
        emissiveIntensity: 0.25,
        roughness: 0.3,
      });
      p.disposables.push(chMat);
      const signBox = new THREE.Mesh(new THREE.BoxGeometry(0.95, 0.36, 0.06), chMat);
      signBox.position.set(bayX, 2.34, -0.4);
      counter.add(signBox);

      // Nurse computer workstation & ergonomic swivel chair behind each window
      addShadowed(counter, new THREE.BoxGeometry(0.48, 0.32, 0.03), p.matteDarkMetal, bayX + 0.55, 1.2, 0.06);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.44, 0.28), p.screenEhr);
      scr.position.set(bayX + 0.55, 1.2, 0.078);
      counter.add(scr);
      addShadowed(counter, new THREE.BoxGeometry(0.36, 0.018, 0.13), p.matteDarkMetal, bayX + 0.5, 1.0, 0.26, 0, false);

      const chair = createSwivelChair(p, p.nurseGreen);
      chair.position.set(bayX, 0, 0.86);
      chair.rotation.y = Math.PI;
      counter.add(chair);

      // Window 2 (idx === 0, west): Thai Registered Nurse; Window 1 (idx === 1, east): Yellow-uniform female staff
      const windowStaff =
        idx === 0
          ? createSeatedNurse(p, actorUpdaters, 0.4)
          : createSeatedYellowStaff(p, actorUpdaters, 2.5, { hasGlasses: false });
      windowStaff.position.set(bayX, 0, 0.84);
      windowStaff.rotation.y = Math.PI;
      counter.add(windowStaff);
    });

    g.add(counter);
    return g;
  }

  // 7. เคาเตอร์ 10 (Vertical Right Glass Counter flush wall-to-wall z=-1.6..2.0 with zero gap)
  if (roomId === 'side_counter') {
    // Counter base & medical green top spanning full 3.52m from north wall (-1.6) to closed south wall (2.0)
    addShadowed(g, new THREE.BoxGeometry(0.86, 0.92, 3.52), p.whiteCabinet, 0.04, 0.46, 0);
    addShadowed(g, new THREE.BoxGeometry(0.96, 0.08, 3.58), p.nurseGreen, 0.04, 0.95, 0);
    addShadowed(g, new THREE.BoxGeometry(0.04, 0.16, 3.52), p.nurseGreen, 0.47, 0.72, 0);

    // Clear glass partition flush with east wall line (local x = +0.44 -> world x = -8.26)
    [-1.76, 0, 1.76].forEach((pz) => {
      addShadowed(g, new THREE.BoxGeometry(0.06, 1.18, 0.06), p.brushedSteel, 0.44, 1.58, pz);
    });
    addShadowed(g, new THREE.BoxGeometry(0.07, 0.07, 3.58), p.brushedSteel, 0.44, 2.15, 0);
    // Upper clear glass panes wall-to-wall
    addShadowed(g, new THREE.BoxGeometry(0.03, 0.84, 3.46), p.glassPanel, 0.44, 1.7, 0, 0, false);
    // Lower side glass strips leaving pass-through window in center
    addShadowed(g, new THREE.BoxGeometry(0.03, 0.3, 1.32), p.glassPanel, 0.44, 1.13, -1.08, 0, false);
    addShadowed(g, new THREE.BoxGeometry(0.03, 0.3, 1.32), p.glassPanel, 0.44, 1.13, 1.08, 0, false);

    // Overhead Counter 10 sign
    const c10Tex = createSignTexture('เคาเตอร์ 10', 'COUNTER 10', '#15803d', '#ffffff', maxAniso);
    p.disposables.push(c10Tex);
    const c10Mat = new THREE.MeshStandardMaterial({
      map: c10Tex,
      emissiveMap: c10Tex,
      emissive: 0xffffff,
      emissiveIntensity: 0.25,
      roughness: 0.3,
    });
    p.disposables.push(c10Mat);
    const c10Sign = new THREE.Mesh(new THREE.BoxGeometry(0.06, 0.36, 1.05), c10Mat);
    c10Sign.position.set(0.44, 2.34, 0);
    g.add(c10Sign);

    // 2 Computer workstations, swivel chairs & 2 seated Thai Registered Nurses behind Counter 10
    [-0.82, 0.82].forEach((sz) => {
      addShadowed(g, new THREE.BoxGeometry(0.03, 0.3, 0.46), p.matteDarkMetal, -0.02, 1.18, sz + 0.36);
      const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.42, 0.26), p.screenEhr);
      scr.position.set(-0.04, 1.18, sz + 0.36);
      scr.rotation.y = -Math.PI / 2;
      g.add(scr);

      const stool = createSwivelChair(p, p.nurseGreen);
      stool.position.set(-0.82, 0, sz);
      stool.rotation.y = Math.PI / 2;
      g.add(stool);

      // Corner seat next to the inside computer desk (sz > 0): wears glasses + 2 black stripes on nurse cap
      const isCornerDeskNurse = sz > 0;
      const nurse = createSeatedNurse(
        p,
        actorUpdaters,
        sz * 1.9 + 3.2,
        isCornerDeskNurse ? { hasGlasses: true, capStripes: 2 } : undefined,
      );
      nurse.position.set(-0.8, 0, sz);
      nurse.rotation.y = Math.PI / 2;
      g.add(nurse);
    });
    return g;
  }

  // 7b. โต๊ะเคาเตอร์ 13 (Walkway Desk beside เคาเตอร์ 10, facing East +X matching โต๊ะเคาเตอร์ 12)
  if (roomId === 'counter13') {
    // Desk body running North-South, facing East (+X) identically to Counter 12
    addShadowed(g, new THREE.BoxGeometry(0.68, 0.05, 1.44), p.warmOak, 0.18, 0.74, 0);
    addShadowed(g, new THREE.BoxGeometry(0.05, 0.68, 1.38), p.whiteCabinet, 0.49, 0.36, 0);
    addShadowed(g, new THREE.BoxGeometry(0.6, 0.68, 0.36), p.whiteCabinet, 0.18, 0.36, 0.5);
    addShadowed(g, new THREE.BoxGeometry(0.6, 0.72, 0.05), p.brushedSteel, 0.18, 0.36, -0.68);

    // Desktop monitor facing staff (-X) & document tray
    addShadowed(g, new THREE.BoxGeometry(0.03, 0.28, 0.44), p.matteDarkMetal, 0.26, 0.98, 0.24);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), p.screenEhr);
    scr.position.set(0.242, 0.98, 0.24);
    scr.rotation.y = -Math.PI / 2;
    g.add(scr);
    addShadowed(g, new THREE.BoxGeometry(0.3, 0.04, 0.26), p.medicalBlue, 0.18, 0.78, -0.34, 0, false);

    // Counter 13 tabletop placard sign facing East corridor (+X)
    const c13Tex = createSignTexture('เคาเตอร์ 13', 'DESK 13', '#15803d', '#ffffff', maxAniso);
    p.disposables.push(c13Tex);
    const c13Mat = new THREE.MeshStandardMaterial({ map: c13Tex, roughness: 0.35 });
    p.disposables.push(c13Mat);
    const signStand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.56), c13Mat);
    signStand.position.set(0.46, 0.92, -0.34);
    g.add(signStand);

    // Staff swivel chair behind desk facing East (+X) + Seated yellow-uniform female staff with glasses
    const staffChair = createSwivelChair(p, p.nurseGreen);
    staffChair.position.set(-0.42, 0, -0.05);
    staffChair.rotation.y = Math.PI / 2;
    g.add(staffChair);

    const fStaff13 = createSeatedYellowStaff(p, actorUpdaters, 3.4, { hasGlasses: true });
    fStaff13.position.set(-0.4, 0, -0.05);
    fStaff13.rotation.y = Math.PI / 2;
    g.add(fStaff13);
    return g;
  }

  // 7c. โต๊ะเคาเตอร์ 12 (Backed against Exam 2 east wall x=-8.0, flush at z=5.7, facing East +X)
  if (roomId === 'counter12') {
    // Desk body running North-South, backed against Exam 2 east wall (-X), facing East (+X) into corridor
    addShadowed(g, new THREE.BoxGeometry(0.68, 0.05, 1.44), p.warmOak, 0.18, 0.74, 0);
    addShadowed(g, new THREE.BoxGeometry(0.05, 0.68, 1.38), p.whiteCabinet, 0.49, 0.36, 0);
    addShadowed(g, new THREE.BoxGeometry(0.6, 0.68, 0.36), p.whiteCabinet, 0.18, 0.36, 0.5);
    addShadowed(g, new THREE.BoxGeometry(0.6, 0.72, 0.05), p.brushedSteel, 0.18, 0.36, -0.68);

    // Desktop monitor facing staff (-X) & document tray
    addShadowed(g, new THREE.BoxGeometry(0.03, 0.28, 0.44), p.matteDarkMetal, 0.26, 0.98, 0.24);
    const scr = new THREE.Mesh(new THREE.PlaneGeometry(0.4, 0.24), p.screenEhr);
    scr.position.set(0.242, 0.98, 0.24);
    scr.rotation.y = -Math.PI / 2;
    g.add(scr);
    addShadowed(g, new THREE.BoxGeometry(0.3, 0.04, 0.26), p.medicalBlue, 0.18, 0.78, -0.34, 0, false);

    // Counter 12 tabletop placard sign facing East corridor (+X)
    const c12Tex = createSignTexture('เคาเตอร์ 12', 'DESK 12', '#15803d', '#ffffff', maxAniso);
    p.disposables.push(c12Tex);
    const c12Mat = new THREE.MeshStandardMaterial({ map: c12Tex, roughness: 0.35 });
    p.disposables.push(c12Mat);
    const signStand = new THREE.Mesh(new THREE.BoxGeometry(0.04, 0.26, 0.56), c12Mat);
    signStand.position.set(0.46, 0.92, -0.34);
    g.add(signStand);

    // Staff swivel chair behind desk (against Exam 2 east wall, facing East +X)
    const staffChair = createSwivelChair(p, p.nurseGreen);
    staffChair.position.set(-0.42, 0, -0.05);
    staffChair.rotation.y = Math.PI / 2;
    g.add(staffChair);

    // Seated female staff at Desk 12: hair tied up in a bun, wearing a yellow blouse & skirt
    const fStaff = createSeatedYellowStaff(p, actorUpdaters, 1.85, { hasGlasses: false });
    fStaff.position.set(-0.4, 0, -0.05);
    fStaff.rotation.y = Math.PI / 2;
    g.add(fStaff);
    return g;
  }

  // 8. ห้องหัวหน้า (Head Nurse Office)
  if (roomId === 'head_room') {
    const desk = createDoctorDesk(p, p.screenEhr);
    desk.position.set(-0.2, 0, -0.25);
    desk.rotation.y = Math.PI;
    g.add(desk);
    // Tall bookshelf / filing cabinet against south wall
    addShadowed(g, new THREE.BoxGeometry(1.7, 1.85, 0.48), p.darkWood, -0.6, 0.925, 1.52);
    addShadowed(g, new THREE.BoxGeometry(1.5, 1.0, 0.04), p.glassPanel, -0.6, 1.25, 1.27, 0, false);
    const plant = createPottedPlant(p);
    plant.position.set(1.25, 0, 1.3);
    g.add(plant);
    return g;
  }

  // 8b. ตู้เย็นยาและโต๊ะคอม (Corner Medicine Fridge facing Exam 1 + Computer Desk with back to Exam 1)
  if (roomId === 'med_fridge_desk') {
    // 1) Pharmacy / Vaccine Refrigerator at west corner next to door (local x = -0.92, z = -0.26), facing South (+Z) toward Exam 1
    const fridge = new THREE.Group();
    fridge.position.set(-0.92, 0, -0.26);
    addShadowed(fridge, new THREE.BoxGeometry(0.74, 0.08, 0.68), p.matteDarkMetal, 0, 0.04, 0);
    addShadowed(fridge, new THREE.BoxGeometry(0.72, 1.84, 0.64), p.whiteCabinet, 0, 1.0, 0);
    // Digital temperature readout header bar (2-8°C) on top front (+Z)
    addShadowed(fridge, new THREE.BoxGeometry(0.68, 0.22, 0.04), p.medicalBlue, 0, 1.81, 0.31, 0, false);
    const frTex = createSignTexture('ตู้เย็นยา', '2–8°C PHARMA', '#0284c7', '#ffffff', maxAniso);
    p.disposables.push(frTex);
    const frMat = new THREE.MeshStandardMaterial({ map: frTex, roughness: 0.32 });
    p.disposables.push(frMat);
    const frSign = new THREE.Mesh(new THREE.PlaneGeometry(0.64, 0.2), frMat);
    frSign.position.set(0, 1.81, 0.335);
    fridge.add(frSign);
    // Interior refrigerated cabinet recess + 4 stainless shelves stocked with medication boxes
    addShadowed(fridge, new THREE.BoxGeometry(0.6, 1.46, 0.04), p.porcelain, 0, 0.92, -0.26, 0, false);
    const medMats = [p.medicalBlue, p.medicalTeal, p.fireRed, p.supplyBinWhite];
    [0.34, 0.72, 1.1, 1.46].forEach((sy, sIdx) => {
      addShadowed(fridge, new THREE.BoxGeometry(0.6, 0.025, 0.46), p.brushedSteel, 0, sy, 0.02, 0, false);
      [-0.18, 0.0, 0.18].forEach((mx, mIdx) => {
        addShadowed(fridge, new THREE.BoxGeometry(0.14, 0.18, 0.18), medMats[(sIdx + mIdx) % medMats.length], mx, sy + 0.11, 0.05, 0, false);
      });
    });
    // Clear glass door + vertical chrome handle facing South (+Z) toward Exam 1
    addShadowed(fridge, new THREE.BoxGeometry(0.66, 1.54, 0.03), p.glassPanel, 0, 0.92, 0.32, 0, false);
    addShadowed(fridge, new THREE.BoxGeometry(0.03, 0.38, 0.05), p.chrome, 0.27, 1.0, 0.35, 0, false);
    g.add(fridge);

    // 2) Computer Desk immediately next to fridge (local x = +0.48, z = -0.26), backed against z = 2.0 wall
    // Operator sits on south side facing North (-Z) toward screen -> back to Exam Room 1!
    const desk = new THREE.Group();
    desk.position.set(0.48, 0, -0.26);
    addShadowed(desk, new THREE.BoxGeometry(1.36, 0.05, 0.64), p.warmOak, 0, 0.74, 0);
    addShadowed(desk, new THREE.BoxGeometry(0.36, 0.68, 0.56), p.whiteCabinet, 0.46, 0.36, 0);
    addShadowed(desk, new THREE.BoxGeometry(0.05, 0.72, 0.56), p.brushedSteel, -0.64, 0.36, 0);
    addShadowed(desk, new THREE.BoxGeometry(1.3, 0.46, 0.04), p.whiteCabinet, 0, 0.48, -0.28);
    // PC Tower under left side of desk
    addShadowed(desk, new THREE.BoxGeometry(0.2, 0.44, 0.42), p.matteDarkMetal, -0.46, 0.22, -0.04);
    // LCD Monitor & keyboard facing South (+Z) toward seated user
    addShadowed(desk, new THREE.BoxGeometry(0.18, 0.02, 0.14), p.matteDarkMetal, -0.05, 0.775, -0.16);
    addShadowed(desk, new THREE.BoxGeometry(0.04, 0.16, 0.04), p.matteDarkMetal, -0.05, 0.86, -0.18);
    addShadowed(desk, new THREE.BoxGeometry(0.5, 0.32, 0.03), p.matteDarkMetal, -0.05, 1.02, -0.17);
    const compScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.27), p.screenEhr);
    compScr.position.set(-0.05, 1.02, -0.152);
    desk.add(compScr);
    addShadowed(desk, new THREE.BoxGeometry(0.38, 0.016, 0.13), p.matteDarkMetal, -0.05, 0.775, 0.08, 0, false);
    // Swivel chair on south side facing North (-Z) -> user has back to Exam 1
    const chair = createSwivelChair(p, p.matteDarkMetal);
    chair.position.set(-0.05, 0, 0.56);
    chair.rotation.y = Math.PI;
    desk.add(chair);
    g.add(desk);
    return g;
  }

  // 9. ห้อง 11 นัดผ่าตัด/อัลตราซาวด์ (Room 11 Surgery Scheduling & Ultrasound)
  if (roomId === 'surgery_booking') {
    // Surgical consultation desk on left half + assigned animated seated doctor & patient
    const desk = createDoctorDesk(p, p.screenEhr);
    const doc11 = createSeatedDoctor(p, 11, actorUpdaters);
    doc11.position.set(-0.05, 0, -0.56);
    desk.add(doc11);
    const pt11 = createSeatedPatient(
      p,
      { gender: 'female', shirtIdx: 6, pantsIdx: 0, skinIdx: 0, hairIdx: 1 },
      'bench',
    );
    pt11.group.position.set(-0.34, 0, 0.72);
    pt11.group.rotation.y = Math.PI;
    desk.add(pt11.group);
    attachSeatedWorkAnimation(pt11, 5.1, actorUpdaters, 'patient');
    desk.scale.set(0.8, 1, 0.8);
    desk.position.set(-1.12, 0, -0.15);
    g.add(desk);

    // Wall surgical schedule whiteboard on north wall
    addShadowed(g, new THREE.BoxGeometry(1.55, 0.88, 0.05), p.porcelain, -0.95, 1.48, -1.82);
    addShadowed(g, new THREE.BoxGeometry(1.6, 0.93, 0.03), p.brushedSteel, -0.95, 1.48, -1.84);

    // Ultrasound exam bed on right half
    const usBed = createExamBed(p, false);
    usBed.scale.set(0.86, 1, 0.86);
    usBed.position.set(1.22, 0, 0.25);
    usBed.rotation.y = Math.PI / 2;
    g.add(usBed);

    // Dedicated Ultrasound Imaging Console beside the bed
    const usMachine = createUltrasoundMachine(p);
    usMachine.position.set(0.28, 0, -0.45);
    usMachine.rotation.y = Math.PI / 3;
    g.add(usMachine);

    // Compact medical file & ultrasound gel cabinet
    addShadowed(g, new THREE.BoxGeometry(0.46, 1.45, 0.85), p.whiteCabinet, 1.92, 0.725, -1.35);
    return g;
  }

  // 10. ห้องน้ำผู้ป่วย (Patient Restroom — accessible)
  if (roomId === 'patient_restroom') {
    // Porcelain toilet + tank
    addShadowed(g, new THREE.BoxGeometry(0.46, 0.78, 0.24), p.porcelain, 0.65, 0.39, 1.5);
    addShadowed(g, new THREE.CylinderGeometry(0.22, 0.16, 0.42, 14), p.porcelain, 0.65, 0.21, 1.18);
    // Stainless accessible safety grab bars
    addShadowed(g, new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), p.chrome, 1.2, 0.68, 1.18);
    g.children[g.children.length - 1].rotation.x = Math.PI / 2;
    addShadowed(g, new THREE.CylinderGeometry(0.022, 0.022, 0.72, 8), p.chrome, 0.15, 0.68, 1.18);
    g.children[g.children.length - 1].rotation.x = Math.PI / 2;
    // Sink vanity
    const sink = createWashSink(p);
    sink.position.set(-0.95, 0, 0.2);
    sink.rotation.y = Math.PI / 2;
    g.add(sink);
    return g;
  }

  // 11. ห้องน้ำเจ้าหน้าที่ (Staff Restroom — 2 stalls + twin sink)
  if (roomId === 'staff_restroom') {
    // 2 toilet stalls on south half
    [-0.78, 0.78].forEach((tx) => {
      addShadowed(g, new THREE.BoxGeometry(0.44, 0.76, 0.22), p.porcelain, tx, 0.38, 1.9);
      addShadowed(g, new THREE.CylinderGeometry(0.2, 0.15, 0.4, 14), p.porcelain, tx, 0.2, 1.58);
    });
    // Cubicle divider walls
    addShadowed(g, new THREE.BoxGeometry(0.06, 1.75, 1.45), p.whiteCabinet, 0, 0.9, 1.45);
    addShadowed(g, new THREE.BoxGeometry(3.0, 1.75, 0.06), p.whiteCabinet, 0, 0.9, 0.72);
    // Twin washbasins on east wall
    const sink1 = createWashSink(p);
    sink1.position.set(1.18, 0, -0.95);
    sink1.rotation.y = -Math.PI / 2;
    g.add(sink1);
    return g;
  }

  // 12. ห้องอาหาร (Staff Dining & Pantry — L-shaped, main dining bay at local z = -0.3..+2.1)
  if (roomId === 'dining') {
    // Dining table + 4 chairs inside wide lower dining area (world z = 9.1..11.5)
    addShadowed(g, new THREE.BoxGeometry(1.55, 0.05, 0.85), p.warmOak, -0.55, 0.74, 0.98);
    [
      [-1.22, 0.63],
      [0.12, 0.63],
      [-1.22, 1.33],
      [0.12, 1.33],
    ].forEach(([lx, lz]) => addShadowed(g, new THREE.CylinderGeometry(0.025, 0.025, 0.72, 8), p.matteDarkMetal, lx, 0.36, lz));
    [
      [-0.95, 0.3, 0],
      [-0.15, 0.3, 0],
      [-0.95, 1.66, Math.PI],
      [-0.15, 1.66, Math.PI],
    ].forEach(([x, z, r]) => {
      const c = createVisitorChair(p, p.darkWood);
      c.position.set(x, 0, z);
      c.rotation.y = r;
      g.add(c);
    });
    // Pantry counter + microwave + stainless refrigerator on right
    addShadowed(g, new THREE.BoxGeometry(1.1, 0.84, 0.56), p.whiteCabinet, 1.15, 0.42, 1.68);
    addShadowed(g, new THREE.BoxGeometry(0.46, 0.28, 0.34), p.matteDarkMetal, 1.05, 0.98, 1.68);
    addShadowed(g, new THREE.BoxGeometry(0.68, 1.76, 0.68), p.brushedSteel, 2.05, 0.88, 1.52);
    return g;
  }

  // 13. ห้องคลัง (Medical Supply Storage)
  if (roomId === 'storage') {
    // 3 heavy-duty industrial shelving racks along east, west, and south walls
    const buildRack = (x: number, z: number, rotY: number) => {
      const rack = new THREE.Group();
      rack.position.set(x, 0, z);
      rack.rotation.y = rotY;
      // 4 upright steel posts
      [
        [-1.0, -0.26],
        [1.0, -0.26],
        [-1.0, 0.26],
        [1.0, 0.26],
      ].forEach(([px, pz]) => addShadowed(rack, new THREE.BoxGeometry(0.05, 1.9, 0.05), p.matteDarkMetal, px, 0.95, pz));
      // 4 shelves + stocked boxes
      [0.24, 0.76, 1.28, 1.8].forEach((sy, level) => {
        addShadowed(rack, new THREE.BoxGeometry(2.06, 0.04, 0.56), p.brushedSteel, 0, sy, 0);
        if (level < 3) {
          const boxMats = [p.cardboard, p.supplyBinBlue, p.supplyBinWhite, p.cardboard];
          for (let i = 0; i < 4; i++) {
            const bx = -0.72 + i * 0.48;
            addShadowed(
              rack,
              new THREE.BoxGeometry(0.4, 0.34 + ((i + level) % 2) * 0.06, 0.42),
              boxMats[(i + level) % boxMats.length],
              bx,
              sy + 0.2,
              0,
            );
          }
        }
      });
      g.add(rack);
    };
    buildRack(1.62, -0.6, Math.PI / 2);
    buildRack(1.62, 1.8, Math.PI / 2);
    buildRack(-1.62, 0.6, Math.PI / 2);
    buildRack(0.0, 2.95, 0);
    // Stainless transport cart in center aisle
    const cart = createMedicalCart(p, false);
    cart.position.set(-0.2, 0, -1.2);
    g.add(cart);
    return g;
  }

  // 13b. จุดวัดความดัน (Blood Pressure Check Station — right beside ห้องส่องกล้อง & entrance door)
  if (roomId === 'bp_station') {
    // Dedicated vital-sign measurement table backing against ห้องส่องกล้อง (east side)
    addShadowed(g, new THREE.BoxGeometry(0.74, 0.05, 2.3), p.warmOak, 0.88, 0.74, 0.15);
    [
      [0.58, -0.92],
      [1.18, -0.92],
      [0.58, 1.22],
      [1.18, 1.22],
    ].forEach(([lx, lz]) =>
      addShadowed(g, new THREE.CylinderGeometry(0.024, 0.024, 0.72, 8), p.brushedSteel, lx, 0.36, lz),
    );

    // 2 Automatic arm-cuff digital Blood Pressure monitors facing west into waiting lobby + patient chairs
    [-0.45, 0.72].forEach((bz) => {
      addShadowed(g, new THREE.BoxGeometry(0.42, 0.24, 0.34), p.whiteCabinet, 0.84, 0.88, bz);
      addShadowed(g, new THREE.CylinderGeometry(0.095, 0.095, 0.32, 16), p.medicalBlue, 0.81, 0.94, bz);
      g.children[g.children.length - 1].rotation.z = Math.PI / 2;
      addShadowed(g, new THREE.BoxGeometry(0.04, 0.14, 0.22), p.matteDarkMetal, 0.67, 1.05, bz);
      const bpScr = new THREE.Mesh(new THREE.PlaneGeometry(0.18, 0.1), p.screenEcg);
      bpScr.position.set(0.648, 1.05, bz);
      bpScr.rotation.y = -Math.PI / 2;
      g.add(bpScr);

      // Patient chair on west side facing east toward BP unit
      const chair = createVisitorChair(p, p.medicalTeal);
      chair.position.set(-0.08, 0, bz);
      chair.rotation.y = Math.PI / 2;
      g.add(chair);
    });

    // Digital weighing scale + height rod beside BP table near the entrance doorway
    addShadowed(g, new THREE.BoxGeometry(0.44, 0.08, 0.44), p.whiteCabinet, 0.88, 0.04, -1.42);
    addShadowed(g, new THREE.CylinderGeometry(0.022, 0.022, 1.95, 8), p.chrome, 1.08, 0.98, -1.42);
    addShadowed(g, new THREE.BoxGeometry(0.26, 0.04, 0.22), p.matteDarkMetal, 0.96, 1.82, -1.42);

    // Standing Thai signage board: จุดวัดความดัน
    addShadowed(g, new THREE.CylinderGeometry(0.18, 0.2, 0.04, 12), p.matteDarkMetal, -0.82, 0.02, -1.35);
    addShadowed(g, new THREE.CylinderGeometry(0.02, 0.02, 1.48, 8), p.chrome, -0.82, 0.76, -1.35);
    const bpTex = createSignTexture('จุดวัดความดัน', 'BLOOD PRESSURE', '#0284c7', '#ffffff', maxAniso);
    p.disposables.push(bpTex);
    const bpMat = new THREE.MeshStandardMaterial({
      map: bpTex,
      emissiveMap: bpTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.2,
      roughness: 0.35,
    });
    p.disposables.push(bpMat);
    const bpSign = new THREE.Mesh(new THREE.BoxGeometry(0.76, 0.4, 0.04), bpMat);
    bpSign.position.set(-0.82, 1.54, -1.35);
    g.add(bpSign);
    return g;
  }

  // 13c. ถังขยะแยกประเภท 4 ถัง (4 Color-Coded Hospital Waste Bins along west wall in front of Elevator)
  if (roomId === 'trash_bins') {
    const binColors = [p.nurseGreen, p.safetyYellow, p.medicalBlue, p.fireRed];
    [-0.78, -0.26, 0.26, 0.78].forEach((bz, idx) => {
      const bin = new THREE.Group();
      bin.position.set(-0.15, 0, bz);
      // Colored waste bin body
      addShadowed(bin, new THREE.BoxGeometry(0.36, 0.64, 0.36), binColors[idx], 0, 0.33, 0);
      // Sloped swing-top lid cap
      addShadowed(bin, new THREE.BoxGeometry(0.39, 0.14, 0.39), binColors[idx], 0, 0.72, 0);
      addShadowed(bin, new THREE.BoxGeometry(0.05, 0.12, 0.26), p.matteDarkMetal, 0.19, 0.72, 0, 0, false);
      // White sorting symbol label on corridor face (+X) & foot pedal
      addShadowed(bin, new THREE.BoxGeometry(0.02, 0.22, 0.24), p.porcelain, 0.185, 0.42, 0, 0, false);
      addShadowed(bin, new THREE.BoxGeometry(0.09, 0.025, 0.16), p.matteDarkMetal, 0.21, 0.04, 0);
      g.add(bin);
    });
    return g;
  }

  // 14. พื้นที่หน้าห้องตรวจโรค (Waiting Lobby)
  if (roomId === 'waiting') {
    // 2 rows of 4-seat hospital waiting benches across the waiting lobby
    [-1.2, 0.55].forEach((rz) => {
      [-1.9, 1.8].forEach((rx) => {
        const bench = createWaitingBench(p, 4);
        bench.position.set(rx, 0, rz);
        g.add(bench);
      });
    });
    // Queue ticket kiosk + Queue Display TV
    addShadowed(g, new THREE.BoxGeometry(0.54, 1.42, 0.42), p.whiteCabinet, 4.3, 0.71, -0.5);
    addShadowed(g, new THREE.BoxGeometry(0.42, 0.32, 0.04), p.matteDarkMetal, 4.3, 1.18, -0.28);
    const tvScr = new THREE.Mesh(new THREE.PlaneGeometry(1.5, 0.92), p.screenQueue);
    tvScr.position.set(0.0, 1.9, -2.25);
    g.add(tvScr);
    addShadowed(g, new THREE.BoxGeometry(1.6, 1.0, 0.06), p.matteDarkMetal, 0.0, 1.9, -2.29);

    // Potted plant near lower-left waiting area (clear of elevator trash bins)
    const p1 = createPottedPlant(p);
    p1.position.set(-4.1, 0, 1.85);
    g.add(p1);
    return g;
  }

  // 15. ลิฟท์ (Elevator)
  if (roomId === 'elevator') {
    // Brushed stainless elevator doors + LED indicator
    addShadowed(g, new THREE.BoxGeometry(0.72, 2.08, 0.08), p.brushedSteel, -0.38, 1.04, 0.76);
    addShadowed(g, new THREE.BoxGeometry(0.72, 2.08, 0.08), p.brushedSteel, 0.38, 1.04, 0.76);
    addShadowed(g, new THREE.BoxGeometry(1.75, 0.24, 0.14), p.matteDarkMetal, 0, 2.2, 0.8);
    addShadowed(g, new THREE.BoxGeometry(0.42, 0.14, 0.04), p.exitGreenEmissive, 0, 2.2, 0.88, 0, false);
    // Elevator lobby floor mat
    addShadowed(g, new THREE.BoxGeometry(1.8, 0.02, 0.9), p.matteDarkMetal, 0, 0.02, 1.45, 0, false);
    return g;
  }

  // 16. บันไดหนีไฟ (Fire Exit Staircase)
  if (roomId === 'fire_exit') {
    // Descending concrete steps with yellow anti-slip nosing
    for (let i = 0; i < 6; i++) {
      addShadowed(g, new THREE.BoxGeometry(2.1, 0.18, 0.28), p.brushedSteel, 0, 0.09 + i * 0.14, 0.65 - i * 0.22);
      addShadowed(g, new THREE.BoxGeometry(2.1, 0.025, 0.05), p.safetyYellow, 0, 0.19 + i * 0.14, 0.53 - i * 0.22, 0, false);
    }
    // Red fire-rated push-bar door frame + glowing green EXIT sign above
    addShadowed(g, new THREE.BoxGeometry(1.15, 2.02, 0.08), p.fireRed, 0, 1.01, -0.78);
    addShadowed(g, new THREE.BoxGeometry(0.84, 0.08, 0.12), p.chrome, 0, 0.98, -0.84);
    const exitTex = createSignTexture('ทางหนีไฟ', 'EXIT', '#15803d', '#ffffff', maxAniso);
    p.disposables.push(exitTex);
    const exitMat = new THREE.MeshStandardMaterial({
      map: exitTex,
      emissiveMap: exitTex,
      emissive: 0xffffff,
      emissiveIntensity: 0.65,
      roughness: 0.25,
    });
    p.disposables.push(exitMat);
    const exitBox = new THREE.Mesh(new THREE.BoxGeometry(0.92, 0.36, 0.1), exitMat);
    exitBox.position.set(0, 2.24, -0.82);
    g.add(exitBox);

    // Prominent ISO green Fire Exit Staircase symbol badge above stairwell
    const stairMarker = createFireExitStairsMarkerSprite(maxAniso);
    stairMarker.position.set(0, 3.65, 0.05);
    p.disposables.push(stairMarker.material, stairMarker.material.map!);
    g.add(stairMarker);
    return g;
  }

  return g;
}

/** Corridor waiting seating, overhead Entrance 1 & 2 signage, and illuminated Fire Exit signs */
export function createCorridorFurnishings(
  p: MaterialPalette,
  maxAniso: number,
  actorUpdaters?: ActorUpdater[],
): { furnitureGroup: THREE.Group; signsGroup: THREE.Group } {
  const furnitureGroup = new THREE.Group();
  const signsGroup = new THREE.Group();

  // 1. Waiting chairs directly in front of เคาเตอร์ 10 (2 rows facing -X toward Counter 10)
  [-6.65, -5.45].forEach((bx) => {
    [-0.75, 1.25].forEach((bz) => {
      const bench = createWaitingBench(p, 3, p.medicalTeal);
      bench.position.set(bx, 0, bz);
      bench.rotation.y = -Math.PI / 2;
      furnitureGroup.add(bench);
    });
  });

  // 2a. Wall-backed waiting chairs directly in front of ห้องตรวจ 1 and ห้องตรวจ 2 (matching ห้องตรวจ 8–9 style)
  // Backrests against north wall of Exam 1–2 (moved forward to z = 5.7), facing -Z into corridor, clear of room doors
  [-15.45, -11.05].forEach((bx) => {
    const bench = createWaitingBench(p, 3, p.medicalTeal);
    bench.position.set(bx, 0, 5.35);
    bench.rotation.y = Math.PI;
    furnitureGroup.add(bench);
  });

  // 2b. Back-to-back waiting chairs in the central corridor between ห้องตรวจ 3–6 and middle exam row
  // North row faces -Z toward ห้องตรวจ 9, 8, 7, ห้อง 11; South row faces +Z toward ห้องตรวจ 3–6
  [-4.2, -0.9, 2.4, 5.7].forEach((bx) => {
    const northBench = createWaitingBench(p, 4, p.medicalTeal);
    northBench.position.set(bx, 0, 4.21);
    northBench.rotation.y = Math.PI;
    furnitureGroup.add(northBench);

    const southBench = createWaitingBench(p, 4, p.medicalTeal);
    southBench.position.set(bx, 0, 4.69);
    southBench.rotation.y = 0;
    furnitureGroup.add(southBench);
  });

  // 2c. Wall-backed waiting chairs directly in front of ห้องตรวจ 9, 8, and 7 (south wall z = 1.6, facing +Z)
  [-2.65, 1.8, 7.45].forEach((bx) => {
    const frontBench = createWaitingBench(p, 3, p.medicalTeal);
    frontBench.position.set(bx, 0, 1.95);
    frontBench.rotation.y = 0;
    furnitureGroup.add(frontBench);
  });

  // 3. Single-row wall-backed waiting chairs along ประตู 2 corridor from ห้องส่องกล้อง to ห้องหัตถการ
  // (3rd bench at x = 4.0 opposite ห้อง X-Ray door removed & replaced with 2 Endoscope Storage Cabinets)
  [-2.8, 0.6, 7.4, 10.8, 14.0].forEach((bx) => {
    const topBench = createWaitingBench(p, 4, p.medicalTeal);
    topBench.position.set(bx, 0, -11.15);
    topBench.rotation.y = 0;
    furnitureGroup.add(topBench);
  });

  // 3b. Unlabeled wall-facing computer desk INSIDE behind เคาเตอร์ 10 (against inside face of z = 2.0 wall, NOT head_room wall)
  const c10WallDesk = new THREE.Group();
  c10WallDesk.position.set(-11.0, 0, 1.6);
  c10WallDesk.rotation.y = Math.PI;
  addShadowed(c10WallDesk, new THREE.BoxGeometry(1.36, 0.05, 0.64), p.warmOak, 0, 0.74, 0);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.36, 0.68, 0.56), p.whiteCabinet, 0.46, 0.36, 0);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.05, 0.72, 0.56), p.brushedSteel, -0.64, 0.36, 0);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(1.3, 0.46, 0.04), p.whiteCabinet, 0, 0.48, -0.28);
  // PC tower under desk + monitor & keyboard facing seated staff so operator faces South (+Z) into the wall
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.2, 0.44, 0.42), p.matteDarkMetal, -0.46, 0.22, -0.04);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.18, 0.02, 0.14), p.matteDarkMetal, -0.05, 0.775, -0.16);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.04, 0.16, 0.04), p.matteDarkMetal, -0.05, 0.86, -0.18);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.5, 0.32, 0.03), p.matteDarkMetal, -0.05, 1.02, -0.17);
  const c10DeskScr = new THREE.Mesh(new THREE.PlaneGeometry(0.46, 0.27), p.screenEhr);
  c10DeskScr.position.set(-0.05, 1.02, -0.152);
  c10WallDesk.add(c10DeskScr);
  addShadowed(c10WallDesk, new THREE.BoxGeometry(0.38, 0.016, 0.13), p.matteDarkMetal, -0.05, 0.775, 0.08, 0, false);
  const c10DeskChair = createSwivelChair(p, p.matteDarkMetal);
  c10DeskChair.position.set(-0.05, 0, 0.56);
  c10DeskChair.rotation.y = Math.PI;
  c10WallDesk.add(c10DeskChair);
  // Seated yellow-uniform staff working at the computer desk behind Counter 10
  const c10DeskStaff = createSeatedYellowStaff(p, actorUpdaters, 4.15, { hasGlasses: false });
  c10DeskStaff.position.set(-0.05, 0, 0.54);
  c10DeskStaff.rotation.y = Math.PI;
  c10WallDesk.add(c10DeskStaff);
  furnitureGroup.add(c10WallDesk);

  // 3c. Long harmonious document table spanning from Exam-1 computer desk (x = -14.20) to Counter 13 (x = -9.85) along z = 2.0 wall
  // Features alternating clinical document piles and tiered/vertical document shelf organizers
  const longDocTable = new THREE.Group();
  longDocTable.position.set(-12.025, 0, 2.4);
  // Continuous warm oak tabletop matching computer desk & Counter 13 height (0.74m) and depth (0.60m)
  addShadowed(longDocTable, new THREE.BoxGeometry(4.35, 0.05, 0.6), p.warmOak, 0, 0.74, 0);
  addShadowed(longDocTable, new THREE.BoxGeometry(4.26, 0.46, 0.04), p.whiteCabinet, 0, 0.48, -0.26);
  // Brushed steel leg frames & subtle under-table storage pedestal + low archive shelf
  [-2.12, 0.0, 2.12].forEach((lx) => {
    addShadowed(longDocTable, new THREE.BoxGeometry(0.05, 0.72, 0.54), p.brushedSteel, lx, 0.36, 0);
  });
  addShadowed(longDocTable, new THREE.BoxGeometry(0.44, 0.68, 0.52), p.whiteCabinet, 0.96, 0.36, -0.02);
  addShadowed(longDocTable, new THREE.BoxGeometry(1.96, 0.035, 0.44), p.whiteCabinet, -1.06, 0.18, -0.04);
  // Under-table paper ream & blue archive box on lower shelf
  addShadowed(longDocTable, new THREE.BoxGeometry(0.36, 0.24, 0.3), p.supplyBinBlue, -1.55, 0.32, -0.04);
  addShadowed(longDocTable, new THREE.BoxGeometry(0.34, 0.2, 0.28), p.supplyBinWhite, -0.65, 0.3, -0.04);

  // Helper: Stacked clinical document pile
  const addDocPile = (px: number, pz: number, rotY: number, accentMat: THREE.Material) => {
    const pile = new THREE.Group();
    pile.position.set(px, 0.765, pz);
    pile.rotation.y = rotY;
    addShadowed(pile, new THREE.BoxGeometry(0.24, 0.032, 0.32), p.porcelain, 0, 0.016, 0, 0, false);
    addShadowed(pile, new THREE.BoxGeometry(0.25, 0.018, 0.33), accentMat, 0.01, 0.04, 0.01, 0.06, false);
    addShadowed(pile, new THREE.BoxGeometry(0.22, 0.024, 0.3), p.porcelain, -0.01, 0.06, -0.01, -0.05, false);
    longDocTable.add(pile);
  };

  // Helper: Multi-tier desktop document tray shelf
  const addTrayRack = (px: number, pz: number, tiers: number) => {
    const rack = new THREE.Group();
    rack.position.set(px, 0.765, pz);
    const totalH = tiers * 0.105 + 0.04;
    addShadowed(rack, new THREE.BoxGeometry(0.025, totalH, 0.3), p.matteDarkMetal, -0.17, totalH / 2, 0, 0, false);
    addShadowed(rack, new THREE.BoxGeometry(0.025, totalH, 0.3), p.matteDarkMetal, 0.17, totalH / 2, 0, 0, false);
    addShadowed(rack, new THREE.BoxGeometry(0.36, totalH, 0.02), p.matteDarkMetal, 0, totalH / 2, -0.15, 0, false);
    const folderMats = [p.medicalBlue, p.medicalTeal, p.nurseGreen];
    for (let t = 0; t < tiers; t++) {
      const ty = 0.03 + t * 0.105;
      addShadowed(rack, new THREE.BoxGeometry(0.34, 0.018, 0.31), p.whiteCabinet, 0, ty, 0.01, 0, false);
      addShadowed(rack, new THREE.BoxGeometry(0.25, 0.028, 0.28), p.porcelain, -0.01, ty + 0.022, 0.02, 0, false);
      addShadowed(rack, new THREE.BoxGeometry(0.26, 0.014, 0.27), folderMats[t % folderMats.length], 0.01, ty + 0.042, 0.01, 0, false);
    }
    longDocTable.add(rack);
  };

  // Slot 1: Document stack near computer desk
  addDocPile(-1.74, 0.03, 0.08, p.medicalBlue);
  addDocPile(-1.46, -0.04, -0.1, p.medicalTeal);

  // Slot 2: 3-tier document tray shelf
  addTrayRack(-1.02, -0.06, 3);

  // Slot 3: Alternating loose clinical charts & forms
  addDocPile(-0.46, 0.04, -0.06, p.nurseGreen);
  addDocPile(-0.18, -0.03, 0.12, p.medicalBlue);

  // Slot 4: Upright ring-binder & file organizer shelf
  const binderShelf = new THREE.Group();
  binderShelf.position.set(0.38, 0.765, -0.1);
  addShadowed(binderShelf, new THREE.BoxGeometry(0.7, 0.025, 0.28), p.whiteCabinet, 0, 0.012, 0, 0, false);
  addShadowed(binderShelf, new THREE.BoxGeometry(0.7, 0.34, 0.025), p.whiteCabinet, 0, 0.18, -0.13, 0, false);
  addShadowed(binderShelf, new THREE.BoxGeometry(0.025, 0.34, 0.28), p.whiteCabinet, -0.34, 0.18, 0, 0, false);
  addShadowed(binderShelf, new THREE.BoxGeometry(0.025, 0.34, 0.28), p.whiteCabinet, 0.34, 0.18, 0, 0, false);
  const binderMats = [p.medicalBlue, p.medicalTeal, p.whiteCabinet, p.nurseGreen, p.medicalBlue, p.medicalTeal];
  binderMats.forEach((bm, idx) => {
    const bx = -0.25 + idx * 0.1;
    addShadowed(binderShelf, new THREE.BoxGeometry(0.072, 0.3, 0.24), bm, bx, 0.175, 0.01, 0, false);
    addShadowed(binderShelf, new THREE.BoxGeometry(0.048, 0.08, 0.01), p.porcelain, bx, 0.22, 0.132, 0, false);
  });
  longDocTable.add(binderShelf);

  // Slot 5: Staggered document stacks + pen holder cup
  addDocPile(1.04, 0.03, 0.07, p.medicalTeal);
  addDocPile(1.32, -0.03, -0.09, p.nurseGreen);
  addShadowed(longDocTable, new THREE.CylinderGeometry(0.04, 0.036, 0.11, 10), p.matteDarkMetal, 1.48, 0.82, -0.14, 0, false);

  // Slot 6: 2-tier document tray shelf right next to Counter 13
  addTrayRack(1.82, -0.06, 2);

  furnitureGroup.add(longDocTable);

  // Helper to build a double-sided overhead hanging architectural sign
  const createOverheadSign = (
    frontTex: THREE.CanvasTexture,
    backTex: THREE.CanvasTexture,
    emissivePower: number,
    width: number,
    height: number,
    x: number,
    y: number,
    z: number,
    rotY = 0,
    topTex?: THREE.CanvasTexture,
  ) => {
    const signGroup = new THREE.Group();
    signGroup.position.set(x, y, z);
    signGroup.rotation.y = rotY;

    // Dark aluminum slim housing & suspension rods
    addShadowed(signGroup, new THREE.BoxGeometry(width + 0.08, height + 0.06, 0.1), p.matteDarkMetal, 0, 0, 0, 0, false);
    addShadowed(signGroup, new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), p.chrome, -width * 0.34, -height / 2 - 0.14, 0, 0, false);
    addShadowed(signGroup, new THREE.CylinderGeometry(0.016, 0.016, 0.34, 8), p.chrome, width * 0.34, -height / 2 - 0.14, 0, 0, false);

    const makeFaceMat = (tex: THREE.CanvasTexture) => {
      p.disposables.push(tex);
      const m = new THREE.MeshStandardMaterial({
        map: tex,
        emissiveMap: tex,
        emissive: 0xffffff,
        emissiveIntensity: emissivePower,
        roughness: 0.25,
      });
      p.disposables.push(m);
      return m;
    };

    const frontMat = makeFaceMat(frontTex);
    const backMat = backTex === frontTex ? frontMat : makeFaceMat(backTex);

    const frontFace = new THREE.Mesh(new THREE.PlaneGeometry(width, height), frontMat);
    frontFace.position.z = 0.053;
    signGroup.add(frontFace);

    const backFace = new THREE.Mesh(new THREE.PlaneGeometry(width, height), backMat);
    backFace.position.z = -0.053;
    backFace.rotation.y = Math.PI;
    signGroup.add(backFace);

    // Optional top-readable strip for 2D top-down camera views (points along group -X)
    if (topTex) {
      const topMat = topTex === frontTex ? frontMat : makeFaceMat(topTex);
      const topFace = new THREE.Mesh(new THREE.PlaneGeometry(width, 0.36), topMat);
      topFace.position.y = height / 2 + 0.036;
      topFace.rotation.x = -Math.PI / 2;
      signGroup.add(topFace);
    }

    signsGroup.add(signGroup);
  };

  // 4. Overhead Entrance Door Signs (standing with back to Elevator: right = ประตูทางเข้า 1, left = ประตู 2)
  const ent1Tex = createSignTexture('ประตูทางเข้า 1', 'ENTRANCE 1', '#0369a1', '#ffffff', maxAniso);
  createOverheadSign(ent1Tex, ent1Tex, 0.3, 1.55, 0.5, -6.5, 2.74, -4.6, 0);
  const ent2Tex = createSignTexture('ประตู 2', 'ENTRANCE 2', '#0369a1', '#ffffff', maxAniso);
  createOverheadSign(ent2Tex, ent2Tex, 0.3, 1.4, 0.5, -4.8, 2.74, -10.05, Math.PI / 2);

  // 5. Glowing Green Emergency Fire Exit Signs (ป้ายทางหนีไฟ)
  // Convention: frontFace has LEFT arrow (points along local -X), backFace has RIGHT arrow (also points along local -X!)
  //   - rotY = 0          -> local -X = world -X (West, toward บันไดหนีไฟ)
  //   - rotY = Math.PI/2  -> local -X = world +Z (South, down corridor toward บันไดหนีไฟ)
  const exitLeftTex = createFireExitSignTexture('left', maxAniso);
  const exitRightTex = createFireExitSignTexture('right', maxAniso);
  const fireExitPlacements: [number, number, number][] = [
    // Far-left vertical corridor -> points South (+Z) straight into บันไดหนีไฟ
    [-17.9, 6.2, Math.PI / 2],
    // Lower-left horizontal corridor -> points West (-X) to far-left corridor -> บันไดหนีไฟ
    [-12.2, 3.85, 0],
    // Lower-center horizontal corridor -> points West (-X) toward บันไดหนีไฟ
    [1.2, 4.45, 0],
    // Lower-right horizontal corridor -> points West (-X) toward บันไดหนีไฟ
    [12.6, 2.9, 0],
    // Middle corridor between diagnostic & middle exam rooms -> points West (-X) toward central exit route
    [5.6, -3.45, 0],
    // Top corridor (Door 2 hallway) -> points West (-X) toward Door 2 & exit route
    [5.6, -9.9, 0],
    // Central vertical corridor (in front of Counter 10) -> points South (+Z) to lower corridor -> บันไดหนีไฟ
    [-6.0, -2.0, Math.PI / 2],
    // Far-right vertical corridor (east of Procedure room) -> points South (+Z) to lower corridor
    [17.6, -5.5, Math.PI / 2],
  ];
  fireExitPlacements.forEach(([sx, sz, rotY]) => {
    createOverheadSign(exitLeftTex, exitRightTex, 0.62, 1.32, 0.48, sx, 2.68, sz, rotY, exitLeftTex);
  });

  return { furnitureGroup, signsGroup };
}
