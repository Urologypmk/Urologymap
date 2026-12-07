import * as THREE from 'three';
import type { MaterialPalette } from './clinicProps';

function addPart(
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

export type ActorUpdater = (dt: number, elapsed: number) => void;

export interface LivingClinicController {
  group: THREE.Group;
  update: (dt: number, elapsed: number) => void;
}

export interface RoomWaypoint {
  x: number;
  z: number;
  pause?: number;
  lookAtYaw?: number;
}

export function attachSeatedWorkAnimation(
  parts: {
    upperBody: THREE.Group;
    head: THREE.Group;
    leftArm?: THREE.Group;
    rightArm?: THREE.Group;
  },
  phase: number,
  updaters?: ActorUpdater[],
  mode: 'desk' | 'patient' = 'desk',
): void {
  if (!updaters) return;
  const baseLeftX = parts.leftArm ? parts.leftArm.rotation.x : 0;
  const baseRightX = parts.rightArm ? parts.rightArm.rotation.x : 0;
  updaters.push((_dt, elapsed) => {
    const t = elapsed + phase;
    parts.upperBody.rotation.x = Math.sin(t * 1.45) * 0.022;
    if (mode === 'desk') {
      // Natural glances between visitor/window and computer monitor + subtle nodding
      parts.head.rotation.y = Math.sin(t * 0.72) * 0.28 + Math.sin(t * 0.31) * 0.1;
      parts.head.rotation.x = Math.sin(t * 1.15) * 0.065;
      if (parts.leftArm) {
        parts.leftArm.rotation.x = baseLeftX + Math.sin(t * 3.8) * 0.045;
      }
      if (parts.rightArm) {
        parts.rightArm.rotation.x = baseRightX + Math.cos(t * 4.2) * 0.055;
      }
    } else {
      parts.head.rotation.y = Math.sin(t * 0.65) * 0.2;
      parts.head.rotation.x = Math.sin(t * 0.5) * 0.05;
    }
  });
}

interface SharedCharMaterials {
  coatWhite: THREE.MeshStandardMaterial;
  scrubGreen: THREE.MeshStandardMaterial;
  scrubTrim: THREE.MeshStandardMaterial;
  skins: THREE.MeshStandardMaterial[];
  hairs: THREE.MeshStandardMaterial[];
  shirts: THREE.MeshStandardMaterial[];
  pants: THREE.MeshStandardMaterial[];
  gownTeal: THREE.MeshStandardMaterial;
  shoeDark: THREE.MeshStandardMaterial;
  shoeWhite: THREE.MeshStandardMaterial;
  stethBlack: THREE.MeshStandardMaterial;
  buzzcutMat: THREE.MeshStandardMaterial;
  wcFabric: THREE.MeshStandardMaterial;
  wcTire: THREE.MeshStandardMaterial;
}

const matCache = new WeakMap<MaterialPalette, SharedCharMaterials>();

function getCharMaterials(p: MaterialPalette): SharedCharMaterials {
  const cached = matCache.get(p);
  if (cached) return cached;

  const track = (mat: THREE.MeshStandardMaterial) => {
    p.disposables.push(mat);
    return mat;
  };

  const mats: SharedCharMaterials = {
    coatWhite: track(new THREE.MeshStandardMaterial({ color: 0xf8fafc, roughness: 0.62, metalness: 0.02 })),
    scrubGreen: track(new THREE.MeshStandardMaterial({ color: 0x15803d, roughness: 0.76, metalness: 0.02 })),
    scrubTrim: track(new THREE.MeshStandardMaterial({ color: 0x166534, roughness: 0.8, metalness: 0.02 })),
    skins: [
      track(new THREE.MeshStandardMaterial({ color: 0xf3c6a3, roughness: 0.68 })),
      track(new THREE.MeshStandardMaterial({ color: 0xe5b28c, roughness: 0.68 })),
      track(new THREE.MeshStandardMaterial({ color: 0xd9a17a, roughness: 0.7 })),
      track(new THREE.MeshStandardMaterial({ color: 0xf6d3b6, roughness: 0.66 })),
    ],
    hairs: [
      track(new THREE.MeshStandardMaterial({ color: 0x1a1715, roughness: 0.62 })), // Jet black
      track(new THREE.MeshStandardMaterial({ color: 0x3b2a20, roughness: 0.65 })), // Dark brown
      track(new THREE.MeshStandardMaterial({ color: 0x71717a, roughness: 0.72 })), // Salt & pepper gray
      track(new THREE.MeshStandardMaterial({ color: 0xd4d4d8, roughness: 0.74 })), // Elderly silver-white
    ],
    shirts: [
      track(new THREE.MeshStandardMaterial({ color: 0x38bdf8, roughness: 0.76 })), // Sky blue
      track(new THREE.MeshStandardMaterial({ color: 0xfb7185, roughness: 0.76 })), // Coral pink
      track(new THREE.MeshStandardMaterial({ color: 0xa78bfa, roughness: 0.76 })), // Soft lavender
      track(new THREE.MeshStandardMaterial({ color: 0x4d7c0f, roughness: 0.78 })), // Olive polo
      track(new THREE.MeshStandardMaterial({ color: 0xf59e0b, roughness: 0.75 })), // Warm mustard
      track(new THREE.MeshStandardMaterial({ color: 0xe11d48, roughness: 0.74 })), // Maroon/berry
      track(new THREE.MeshStandardMaterial({ color: 0x0ea5e9, roughness: 0.74 })), // Cerulean
      track(new THREE.MeshStandardMaterial({ color: 0xd6d3d1, roughness: 0.78 })), // Warm cream/beige
      track(new THREE.MeshStandardMaterial({ color: 0x1d4ed8, roughness: 0.75 })), // Royal navy
      track(new THREE.MeshStandardMaterial({ color: 0xf472b6, roughness: 0.76 })), // Pastel rose
    ],
    pants: [
      track(new THREE.MeshStandardMaterial({ color: 0x1e293b, roughness: 0.82 })), // Dark slate
      track(new THREE.MeshStandardMaterial({ color: 0x334155, roughness: 0.82 })), // Charcoal
      track(new THREE.MeshStandardMaterial({ color: 0x1e3a5f, roughness: 0.82 })), // Denim navy
      track(new THREE.MeshStandardMaterial({ color: 0x78716c, roughness: 0.84 })), // Khaki taupe
      track(new THREE.MeshStandardMaterial({ color: 0x44403c, roughness: 0.82 })), // Warm brown
    ],
    gownTeal: track(new THREE.MeshStandardMaterial({ color: 0x7dd3fc, roughness: 0.82 })),
    shoeDark: track(new THREE.MeshStandardMaterial({ color: 0x1f2937, roughness: 0.5 })),
    shoeWhite: track(new THREE.MeshStandardMaterial({ color: 0xf1f5f9, roughness: 0.48 })),
    stethBlack: track(new THREE.MeshStandardMaterial({ color: 0x0f172a, roughness: 0.42, metalness: 0.25 })),
    buzzcutMat: track(new THREE.MeshStandardMaterial({ color: 0x262626, roughness: 0.92 })),
    wcFabric: track(new THREE.MeshStandardMaterial({ color: 0x1e3a8a, roughness: 0.82 })),
    wcTire: track(new THREE.MeshStandardMaterial({ color: 0x111827, roughness: 0.88 })),
  };

  matCache.set(p, mats);
  return mats;
}

/** Seated Physician in crisp white lab coat + stethoscope for Exam Rooms 1–9 & Room 11 (articulated) */
export function createSeatedDoctor(
  p: MaterialPalette,
  variantIndex: number,
  updaters?: ActorUpdater[],
): THREE.Group {
  const m = getCharMaterials(p);
  const g = new THREE.Group();

  const isFemale = variantIndex % 3 === 1;
  const skinMat = m.skins[variantIndex % m.skins.length];
  const hairMat = m.hairs[variantIndex % 3 === 2 ? 2 : variantIndex % 2];
  const innerShirtMat = m.shirts[(variantIndex * 3) % m.shirts.length];
  const trouserMat = m.pants[variantIndex % m.pants.length];
  const hasGlasses = variantIndex % 2 === 0;

  // Shoes & lower legs tucked neatly under desk
  [-0.085, 0.085].forEach((lx) => {
    addPart(g, new THREE.BoxGeometry(0.095, 0.06, 0.19), m.shoeDark, lx, 0.03, 0.31);
    addPart(g, new THREE.CylinderGeometry(0.056, 0.048, 0.36, 12), trouserMat, lx, 0.23, 0.25);
  });

  // Seated lap & white doctor lab coat skirt
  addPart(g, new THREE.BoxGeometry(0.35, 0.14, 0.38), trouserMat, 0, 0.56, 0.08);
  addPart(g, new THREE.BoxGeometry(0.38, 0.14, 0.34), m.coatWhite, 0, 0.57, 0.04);

  // Articulated upper body pivot at waist (y = 0.63)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, 0.63, 0);
  g.add(upperBody);

  // Torso: inner collared shirt/tie + open-front crisp white medical coat
  const innerTorso = addPart(upperBody, new THREE.CylinderGeometry(0.13, 0.125, 0.38, 14), innerShirtMat, 0, 0.21, 0.0);
  innerTorso.scale.set(1.15, 1, 0.85);
  const coatBack = addPart(upperBody, new THREE.CylinderGeometry(0.145, 0.142, 0.42, 16, 1, false, Math.PI * 0.18, Math.PI * 1.64), m.coatWhite, 0, 0.21, -0.01);
  coatBack.scale.set(1.18, 1, 0.9);
  const coatLapelL = addPart(upperBody, new THREE.BoxGeometry(0.085, 0.36, 0.045), m.coatWhite, -0.095, 0.21, 0.105);
  coatLapelL.rotation.y = 0.2;
  const coatLapelR = addPart(upperBody, new THREE.BoxGeometry(0.085, 0.36, 0.045), m.coatWhite, 0.095, 0.21, 0.105);
  coatLapelR.rotation.y = -0.2;
  if (!isFemale) {
    addPart(upperBody, new THREE.BoxGeometry(0.036, 0.24, 0.018), m.stethBlack, 0, 0.22, 0.115, 0, false);
  }
  const sh = addPart(upperBody, new THREE.SphereGeometry(0.155, 14, 12), m.coatWhite, 0, 0.37, -0.01);
  sh.scale.set(isFemale ? 1.25 : 1.38, 0.48, 0.82);

  // Iconic stethoscope draped around neck
  const stethRing = addPart(upperBody, new THREE.TorusGeometry(0.11, 0.013, 8, 18), m.stethBlack, 0, 0.38, 0.02, 0, false);
  stethRing.rotation.x = Math.PI / 2 + 0.32;
  addPart(upperBody, new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), m.stethBlack, -0.09, 0.25, 0.125, 0, false);
  addPart(upperBody, new THREE.CylinderGeometry(0.01, 0.01, 0.18, 8), m.stethBlack, 0.09, 0.25, 0.125, 0, false);
  const bell = addPart(upperBody, new THREE.CylinderGeometry(0.028, 0.028, 0.014, 12), p.chrome, 0.09, 0.15, 0.132, 0, false);
  bell.rotation.x = Math.PI / 2;

  // Articulated arms in white coat sleeves reaching forward to desk
  const makeDocArm = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * 0.21, 0.35, 0.01);
    const upper = addPart(piv, new THREE.CylinderGeometry(0.052, 0.048, 0.24, 10), m.coatWhite, 0, -0.11, 0.04);
    upper.rotation.x = -0.45;
    upper.rotation.z = side * 0.14;
    const fore = addPart(piv, new THREE.CylinderGeometry(0.044, 0.04, 0.24, 10), m.coatWhite, -side * 0.05, -0.19, 0.18);
    fore.rotation.x = Math.PI / 2 - 0.1;
    fore.rotation.z = side * 0.26;
    addPart(piv, new THREE.SphereGeometry(0.038, 10, 8), skinMat, -side * 0.1, -0.195, 0.3);
    upperBody.add(piv);
    return piv;
  };
  const leftArm = makeDocArm(-1);
  const rightArm = makeDocArm(1);

  // Articulated Head group
  const head = new THREE.Group();
  head.position.set(0, 0.45, 0);
  upperBody.add(head);

  addPart(head, new THREE.CylinderGeometry(0.058, 0.066, 0.1, 12), skinMat, 0, 0.0, 0);
  const skull = addPart(head, new THREE.SphereGeometry(0.148, 18, 14), skinMat, 0, 0.14, 0.01);
  skull.scale.set(0.96, 1.03, 0.98);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, -0.05, 0.15, 0.145, 0, false);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, 0.05, 0.15, 0.145, 0, false);

  if (hasGlasses) {
    [-0.052, 0.052].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.038, 0.007, 6, 14), m.stethBlack);
      rim.position.set(gx, 0.15, 0.152);
      head.add(rim);
    });
    addPart(head, new THREE.BoxGeometry(0.028, 0.01, 0.01), m.stethBlack, 0, 0.155, 0.154, 0, false);
  }

  const hairCap = addPart(head, new THREE.SphereGeometry(0.154, 16, 14), hairMat, 0, 0.165, -0.018);
  hairCap.scale.set(1.0, 0.98, 1.02);
  if (isFemale) {
    const bun = addPart(head, new THREE.SphereGeometry(0.075, 12, 10), hairMat, 0, 0.13, -0.18);
    bun.scale.set(1.05, 0.95, 0.88);
  } else {
    const topHair = addPart(head, new THREE.SphereGeometry(0.12, 12, 10), hairMat, 0, 0.24, 0.02);
    topHair.scale.set(1.15, 0.55, 1.08);
  }

  attachSeatedWorkAnimation({ upperBody, head, leftArm, rightArm }, variantIndex * 1.37, updaters, 'desk');
  return g;
}

/** Articulated Standing / Walking Staff in Green Surgical Scrubs (X-Ray Buzzcut Male, Procedure 2 Females, Corridor Staff) */
export function createScrubStaff(
  p: MaterialPalette,
  spec: {
    gender: 'male' | 'female';
    hairStyle: 'buzzcut' | 'bun' | 'ponytail';
    skinIdx?: number;
    holdingClipboard?: boolean;
    waypoints?: RoomWaypoint[];
    speed?: number;
    phaseOffset?: number;
  },
  updaters?: ActorUpdater[],
): THREE.Group {
  const m = getCharMaterials(p);
  const g = new THREE.Group();
  const body = new THREE.Group();
  g.add(body);

  const isMale = spec.gender === 'male';
  const skinMat = m.skins[(spec.skinIdx ?? 0) % m.skins.length];
  const hairMat = m.hairs[0];

  const legSpread = isMale ? 0.105 : 0.088;
  const legR = isMale ? 0.068 : 0.056;
  const legH = isMale ? 0.72 : 0.66;
  const hipY = 0.065 + legH;

  // Articulated legs
  const makeLeg = (lx: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(lx, hipY, 0);
    addPart(piv, new THREE.CylinderGeometry(legR, legR * 0.88, legH, 12), m.scrubGreen, 0, -legH / 2, 0);
    addPart(piv, new THREE.BoxGeometry(0.105, 0.065, 0.21), isMale ? m.shoeDark : m.shoeWhite, 0, -legH - 0.032, 0.03);
    body.add(piv);
    return piv;
  };
  const leftLeg = makeLeg(-legSpread);
  const rightLeg = makeLeg(legSpread);

  // Hip & green scrub tunic torso
  const torsoH = isMale ? 0.52 : 0.46;
  const hip = addPart(body, new THREE.CylinderGeometry(isMale ? 0.155 : 0.145, isMale ? 0.17 : 0.16, 0.22, 16), m.scrubGreen, 0, hipY + 0.04, 0);
  hip.scale.set(1.18, 1, 0.82);

  const torsoY = hipY + 0.08 + torsoH / 2;
  const torso = addPart(body, new THREE.CylinderGeometry(isMale ? 0.168 : 0.132, isMale ? 0.148 : 0.125, torsoH, 16), m.scrubGreen, 0, torsoY, 0);
  torso.scale.set(isMale ? 1.24 : 1.18, 1, 0.8);

  const shY = torsoY + torsoH / 2 - 0.02;
  const sh = addPart(body, new THREE.SphereGeometry(isMale ? 0.165 : 0.14, 14, 12), m.scrubGreen, 0, shY, 0);
  sh.scale.set(isMale ? 1.4 : 1.28, 0.48, 0.78);

  // V-neck collar & hospital ID badge
  addPart(body, new THREE.BoxGeometry(0.12, 0.08, 0.04), m.scrubTrim, 0, shY + 0.02, 0.115, 0, false);
  addPart(body, new THREE.BoxGeometry(0.072, 0.095, 0.014), p.porcelain, isMale ? 0.11 : 0.088, shY - 0.12, isMale ? 0.145 : 0.115, -0.15, false);
  addPart(body, new THREE.BoxGeometry(0.068, 0.024, 0.016), p.medicalBlue, isMale ? 0.11 : 0.088, shY - 0.088, isMale ? 0.148 : 0.118, -0.15, false);

  // Articulated arms (clipboard attached to left arm pivot if holdingClipboard)
  const armX = isMale ? 0.235 : 0.19;
  const makeArm = (side: number): THREE.Group => {
    const piv = new THREE.Group();
    piv.position.set(side * armX, shY - 0.02, 0);
    const sleeve = addPart(piv, new THREE.CylinderGeometry(0.056, 0.052, 0.2, 10), m.scrubGreen, 0, -0.06, 0.01);
    sleeve.rotation.z = side * 0.16;
    const isHoldingArm = spec.holdingClipboard && side === -1;
    const fore = addPart(
      piv,
      new THREE.CylinderGeometry(0.042, 0.036, 0.28, 10),
      skinMat,
      side * 0.025,
      isHoldingArm ? -0.24 : -0.27,
      isHoldingArm ? 0.13 : 0.03,
    );
    fore.rotation.x = isHoldingArm ? -1.05 : -0.12;
    fore.rotation.z = side * 0.08;
    addPart(
      piv,
      new THREE.SphereGeometry(0.04, 10, 8),
      skinMat,
      side * 0.025,
      isHoldingArm ? -0.29 : -0.41,
      isHoldingArm ? 0.25 : 0.05,
    );
    if (isHoldingArm) {
      addPart(piv, new THREE.BoxGeometry(0.21, 0.27, 0.02), p.medicalBlue, 0.06, -0.24, 0.28, 0.3, false);
      addPart(piv, new THREE.BoxGeometry(0.17, 0.22, 0.024), p.porcelain, 0.06, -0.24, 0.285, 0.3, false);
    }
    body.add(piv);
    return piv;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Articulated Head group
  const neckY = shY + 0.08;
  const head = new THREE.Group();
  head.position.set(0, neckY, 0);
  body.add(head);

  addPart(head, new THREE.CylinderGeometry(isMale ? 0.064 : 0.052, isMale ? 0.072 : 0.06, 0.1, 12), skinMat, 0, 0, 0);
  const headR = isMale ? 0.15 : 0.138;
  const skull = addPart(head, new THREE.SphereGeometry(headR, 20, 16), skinMat, 0, 0.145, 0.01);
  skull.scale.set(0.95, 1.04, 0.98);
  addPart(head, new THREE.SphereGeometry(0.028, 8, 8), skinMat, -headR + 0.004, 0.14, 0);
  addPart(head, new THREE.SphereGeometry(0.028, 8, 8), skinMat, headR - 0.004, 0.14, 0);
  addPart(head, new THREE.SphereGeometry(0.015, 8, 8), m.stethBlack, -0.05, 0.155, headR - 0.002, 0, false);
  addPart(head, new THREE.SphereGeometry(0.015, 8, 8), m.stethBlack, 0.05, 0.155, headR - 0.002, 0, false);

  if (spec.hairStyle === 'buzzcut') {
    const buzz = new THREE.Mesh(
      new THREE.SphereGeometry(headR + 0.006, 20, 14, 0, Math.PI * 2, 0, Math.PI * 0.56),
      m.buzzcutMat,
    );
    buzz.position.set(0, 0.153, -0.004);
    buzz.scale.set(0.96, 1.03, 0.99);
    buzz.rotation.x = -0.18;
    buzz.castShadow = true;
    head.add(buzz);
  } else {
    const hairCap = addPart(head, new THREE.SphereGeometry(headR + 0.012, 18, 14), hairMat, 0, 0.165, -0.016);
    hairCap.scale.set(1.0, 1.0, 1.03);
    const bangL = addPart(head, new THREE.SphereGeometry(0.068, 10, 8), hairMat, -0.065, 0.235, 0.072);
    bangL.scale.set(1.2, 0.5, 0.78);
    const bangR = addPart(head, new THREE.SphereGeometry(0.068, 10, 8), hairMat, 0.065, 0.235, 0.072);
    bangR.scale.set(1.2, 0.5, 0.78);
    if (spec.hairStyle === 'bun') {
      const tie = addPart(head, new THREE.TorusGeometry(0.044, 0.012, 8, 14), m.scrubGreen, 0, 0.165, -0.142, 0, false);
      tie.rotation.x = 0.25;
      const bun = addPart(head, new THREE.SphereGeometry(0.076, 14, 10), hairMat, 0, 0.17, -0.19);
      bun.scale.set(1.05, 0.95, 0.88);
    } else {
      const tie = addPart(head, new THREE.TorusGeometry(0.042, 0.012, 8, 14), m.scrubGreen, 0, 0.155, -0.14, 0, false);
      tie.rotation.x = 0.25;
      const tail = addPart(head, new THREE.CylinderGeometry(0.042, 0.056, 0.24, 12), hairMat, 0, 0.045, -0.185);
      tail.rotation.x = 0.22;
    }
  }

  // Attach real-time room patrol or active standing animation
  if (updaters) {
    const phase = spec.phaseOffset ?? 0;
    const pts = spec.waypoints;
    if (pts && pts.length >= 2) {
      let segIdx = 0;
      let segProg = 0;
      let pauseTimer = pts[0].pause ?? 1.2;
      let walkCycle = phase;
      const speed = spec.speed ?? 0.68;
      g.position.set(pts[0].x, 0, pts[0].z);
      let currentYaw = pts[0].lookAtYaw ?? Math.atan2(pts[1].x - pts[0].x, pts[1].z - pts[0].z);
      g.rotation.y = currentYaw;

      updaters.push((dt, elapsed) => {
        if (pauseTimer > 0) {
          pauseTimer -= dt;
          leftLeg.rotation.x *= 0.84;
          rightLeg.rotation.x *= 0.84;
          if (!spec.holdingClipboard) leftArm.rotation.x *= 0.84;
          else leftArm.rotation.x = Math.sin(elapsed * 1.4 + phase) * 0.05;
          rightArm.rotation.x = Math.sin(elapsed * 1.8 + phase) * 0.14;
          body.position.y *= 0.84;
          const desiredYaw = pts[segIdx].lookAtYaw;
          if (desiredYaw !== undefined) {
            currentYaw += normalizeAngle(desiredYaw - currentYaw) * Math.min(1, dt * 4.5);
            g.rotation.y = currentYaw;
          }
          head.rotation.y = Math.sin(elapsed * 0.95 + phase) * 0.3;
          head.rotation.x = Math.sin(elapsed * 0.7 + phase) * 0.06;
          return;
        }
        const a = pts[segIdx];
        const nextIdx = (segIdx + 1) % pts.length;
        const b = pts[nextIdx];
        const segLen = Math.hypot(b.x - a.x, b.z - a.z) || 0.001;
        const stepDist = speed * dt;
        segProg += stepDist / segLen;
        if (segProg >= 1) {
          segProg = 0;
          segIdx = nextIdx;
          pauseTimer = b.pause ?? 1.8;
        }
        const ca = pts[segIdx];
        const cb = pts[(segIdx + 1) % pts.length];
        g.position.set(
          THREE.MathUtils.lerp(ca.x, cb.x, segProg),
          0,
          THREE.MathUtils.lerp(ca.z, cb.z, segProg),
        );
        const targetYaw = Math.atan2(cb.x - ca.x, cb.z - ca.z);
        currentYaw += normalizeAngle(targetYaw - currentYaw) * Math.min(1, dt * 6.0);
        g.rotation.y = currentYaw;

        walkCycle += stepDist * 4.6;
        const swing = Math.sin(walkCycle) * 0.44;
        leftLeg.rotation.x = swing;
        rightLeg.rotation.x = -swing;
        leftArm.rotation.x = spec.holdingClipboard ? Math.sin(walkCycle) * 0.06 : -swing * 0.65;
        rightArm.rotation.x = swing * 0.65;
        body.position.y = Math.abs(Math.sin(walkCycle)) * 0.026;
        head.rotation.y = Math.sin(walkCycle * 0.3) * 0.1;
      });
    } else {
      updaters.push((_dt, elapsed) => {
        const t = elapsed + phase;
        head.rotation.y = Math.sin(t * 0.85) * 0.28;
        head.rotation.x = Math.sin(t * 0.6) * 0.06;
        rightArm.rotation.x = Math.sin(t * 1.5) * 0.12;
        body.position.y = Math.sin(t * 1.8) * 0.006;
      });
    }
  }

  return g;
}

/** Articulated Standing / Walking Thai Registered Nurse (white uniform + curved black-striped nurse cap + clipboard) */
function createArticulatedWalkingNurse(p: MaterialPalette, skinIdx = 0): ArticulatedWalker {
  const m = getCharMaterials(p);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const uniformMat = new THREE.MeshStandardMaterial({
    color: 0xf4f5fb,
    roughness: 0.62,
    metalness: 0.02,
    side: THREE.DoubleSide,
  });
  const capStripeMat = new THREE.MeshStandardMaterial({
    color: 0x111827,
    roughness: 0.55,
    metalness: 0.05,
    side: THREE.DoubleSide,
  });
  p.disposables.push(uniformMat, capStripeMat);

  const skinMat = m.skins[skinIdx % m.skins.length];
  const hairMat = m.hairs[0];

  const hipY = 0.72;
  const makeLeg = (xOff: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, hipY, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.048, 0.038, 0.66, 10), skinMat, 0, -0.33, 0);
    addPart(pivot, new THREE.BoxGeometry(0.088, 0.055, 0.18), p.porcelain, 0, -0.69, 0.03);
    body.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.08);
  const rightLeg = makeLeg(0.08);

  // Crisp white knee-length nurse dress skirt + tailored bodice
  const skirt = addPart(body, new THREE.CylinderGeometry(0.145, 0.2, 0.42, 16), uniformMat, 0, hipY - 0.1, 0);
  skirt.scale.set(1.12, 1, 0.85);
  const torso = addPart(body, new THREE.CylinderGeometry(0.125, 0.122, 0.44, 16), uniformMat, 0, hipY + 0.3, 0);
  torso.scale.set(1.16, 1, 0.84);
  const shY = hipY + 0.5;
  const sh = addPart(body, new THREE.SphereGeometry(0.138, 14, 10), uniformMat, 0, shY, 0);
  sh.scale.set(1.28, 0.48, 0.78);
  // Blue name badge & folded lapels
  addPart(body, new THREE.BoxGeometry(0.062, 0.028, 0.012), p.medicalBlue, 0.085, shY - 0.12, 0.115, -0.15, false);

  const makeArm = (side: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.19, shY - 0.02, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.05, 0.048, 0.16, 10), uniformMat, 0, -0.08, 0);
    if (side === -1) {
      // Left arm bent holding patient chart clipboard
      const fa = addPart(pivot, new THREE.CylinderGeometry(0.035, 0.03, 0.28, 10), skinMat, 0.02, -0.23, 0.12);
      fa.rotation.x = -1.0;
      addPart(pivot, new THREE.BoxGeometry(0.2, 0.26, 0.02), p.medicalBlue, 0.05, -0.24, 0.25, 0.28, false);
      addPart(pivot, new THREE.BoxGeometry(0.16, 0.21, 0.024), p.porcelain, 0.05, -0.24, 0.255, 0.28, false);
    } else {
      addPart(pivot, new THREE.CylinderGeometry(0.036, 0.03, 0.32, 10), skinMat, 0, -0.3, 0);
      addPart(pivot, new THREE.SphereGeometry(0.035, 8, 8), skinMat, 0, -0.47, 0);
    }
    body.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Head + low bun + iconic curved white Thai nurse cap with crisp black stripe
  const head = new THREE.Group();
  head.position.set(0, shY + 0.06, 0);
  body.add(head);
  addPart(head, new THREE.CylinderGeometry(0.05, 0.058, 0.09, 10), skinMat, 0, 0.03, 0);
  const skull = addPart(head, new THREE.SphereGeometry(0.14, 18, 14), skinMat, 0, 0.16, 0.01);
  skull.scale.set(0.96, 1.02, 0.98);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), hairMat, -0.046, 0.17, 0.136, 0, false);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), hairMat, 0.046, 0.17, 0.136, 0, false);
  const hairCap = addPart(head, new THREE.SphereGeometry(0.148, 18, 14), hairMat, 0, 0.175, -0.018);
  hairCap.scale.set(1.0, 1.0, 1.03);
  const lowBun = addPart(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0, 0.13, -0.17);
  lowBun.scale.set(1.06, 0.92, 0.85);

  // Curved arched white nurse cap + black velvet stripe
  const capGroup = new THREE.Group();
  capGroup.position.set(0, 0.18, -0.015);
  capGroup.rotation.x = -0.26;
  const capArch = new THREE.Mesh(
    new THREE.CylinderGeometry(0.165, 0.18, 0.11, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    uniformMat,
  );
  capArch.rotation.x = -Math.PI / 2;
  capArch.castShadow = true;
  capGroup.add(capArch);
  const capBack = new THREE.Mesh(
    new THREE.SphereGeometry(0.163, 16, 10, 0, Math.PI * 2, 0, Math.PI * 0.48),
    uniformMat,
  );
  capBack.position.set(0, 0.005, -0.045);
  capBack.scale.set(1.02, 1.02, 0.45);
  capGroup.add(capBack);
  const capStripe = new THREE.Mesh(
    new THREE.CylinderGeometry(0.178, 0.182, 0.026, 20, 1, true, -Math.PI * 0.45, Math.PI * 0.9),
    capStripeMat,
  );
  capStripe.position.set(0, 0.002, 0.032);
  capStripe.rotation.x = -Math.PI / 2;
  capGroup.add(capStripe);
  head.add(capGroup);

  root.scale.setScalar(0.96);
  return { root, body, leftLeg, rightLeg, leftArm, rightArm, head };
}

/** Articulated Standing / Walking Green-Scrub Clinic Staff for Corridor Rounds */
function createArticulatedWalkingScrubStaff(
  p: MaterialPalette,
  gender: 'male' | 'female',
  skinIdx = 1,
): ArticulatedWalker {
  const m = getCharMaterials(p);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const isMale = gender === 'male';
  const skinMat = m.skins[skinIdx % m.skins.length];
  const hairMat = m.hairs[0];

  const hipY = 0.76;
  const makeLeg = (xOff: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, hipY, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.06, 0.05, 0.7, 10), m.scrubGreen, 0, -0.35, 0);
    addPart(pivot, new THREE.BoxGeometry(0.095, 0.06, 0.19), isMale ? m.shoeDark : m.shoeWhite, 0, -0.73, 0.03);
    body.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-0.095);
  const rightLeg = makeLeg(0.095);

  const pelvis = addPart(body, new THREE.CylinderGeometry(0.145, 0.155, 0.18, 14), m.scrubGreen, 0, hipY + 0.02, 0);
  pelvis.scale.set(1.16, 1, 0.8);
  const torso = addPart(body, new THREE.CylinderGeometry(0.145, 0.135, 0.48, 14), m.scrubGreen, 0, hipY + 0.3, 0);
  torso.scale.set(1.2, 1, 0.82);
  const shY = hipY + 0.51;
  const sh = addPart(body, new THREE.SphereGeometry(0.15, 14, 10), m.scrubGreen, 0, shY, 0);
  sh.scale.set(1.32, 0.48, 0.8);
  addPart(body, new THREE.BoxGeometry(0.11, 0.075, 0.036), m.scrubTrim, 0, shY + 0.02, 0.11, 0, false);
  addPart(body, new THREE.BoxGeometry(0.068, 0.09, 0.014), p.porcelain, 0.095, shY - 0.12, 0.13, -0.15, false);

  const makeArm = (side: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * 0.21, shY - 0.02, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.052, 0.048, 0.18, 10), m.scrubGreen, 0, -0.09, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.038, 0.032, 0.32, 10), skinMat, 0, -0.32, 0);
    addPart(pivot, new THREE.SphereGeometry(0.038, 8, 8), skinMat, 0, -0.49, 0);
    body.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  const head = new THREE.Group();
  head.position.set(0, shY + 0.06, 0);
  body.add(head);
  addPart(head, new THREE.CylinderGeometry(0.056, 0.064, 0.09, 10), skinMat, 0, 0.03, 0);
  const skull = addPart(head, new THREE.SphereGeometry(0.142, 18, 14), skinMat, 0, 0.165, 0.01);
  skull.scale.set(0.96, 1.03, 0.98);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, -0.048, 0.175, 0.138, 0, false);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, 0.048, 0.175, 0.138, 0, false);
  const hairCap = addPart(head, new THREE.SphereGeometry(0.149, 16, 12), hairMat, 0, 0.185, -0.016);
  hairCap.scale.set(1.0, 0.98, 1.03);
  if (!isMale) {
    addPart(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0, 0.165, -0.175);
  }

  root.scale.setScalar(isMale ? 1.0 : 0.95);
  return { root, body, leftLeg, rightLeg, leftArm, rightArm, head };
}

/** Detailed 3D Hospital Wheelchair (returns spinning rear wheel pivots for real-time motion) */
export function createWheelchair(p: MaterialPalette): {
  group: THREE.Group;
  leftWheel: THREE.Group;
  rightWheel: THREE.Group;
} {
  const m = getCharMaterials(p);
  const g = new THREE.Group();

  // Padded seat & backrest
  addPart(g, new THREE.BoxGeometry(0.48, 0.055, 0.44), m.wcFabric, 0, 0.48, 0.0);
  addPart(g, new THREE.BoxGeometry(0.48, 0.44, 0.055), m.wcFabric, 0, 0.74, -0.22);

  // Chrome side rails, push handles & padded armrests
  [-0.26, 0.26].forEach((sx) => {
    // Vertical rear upright + push handle
    addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.62, 8), p.chrome, sx, 0.66, -0.22);
    const handle = addPart(g, new THREE.CylinderGeometry(0.017, 0.017, 0.14, 8), m.wcTire, sx, 0.95, -0.29);
    handle.rotation.x = Math.PI / 2;
    // Lower horizontal rail & front caster post
    const rail = addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.56, 8), p.chrome, sx, 0.42, 0.04);
    rail.rotation.x = Math.PI / 2;
    addPart(g, new THREE.CylinderGeometry(0.015, 0.015, 0.34, 8), p.chrome, sx, 0.26, 0.29);
    // Padded armrest
    addPart(g, new THREE.BoxGeometry(0.05, 0.04, 0.36), m.wcTire, sx, 0.68, -0.02);
    // Front footrest leg & footplate
    const footLeg = addPart(g, new THREE.CylinderGeometry(0.012, 0.012, 0.3, 8), p.chrome, sx * 0.85, 0.28, 0.36);
    footLeg.rotation.x = -0.35;
    addPart(g, new THREE.BoxGeometry(0.14, 0.02, 0.15), m.wcTire, sx * 0.52, 0.14, 0.43);
    // Small front caster wheel
    const caster = addPart(g, new THREE.CylinderGeometry(0.075, 0.075, 0.032, 12), m.wcTire, sx, 0.075, 0.3);
    caster.rotation.z = Math.PI / 2;
  });

  // Cross-brace under seat
  addPart(g, new THREE.BoxGeometry(0.46, 0.03, 0.03), p.chrome, 0, 0.34, 0.0);

  // Large spoked rear wheels (radius 0.29m) that rotate smoothly during movement
  const buildRearWheel = (xPos: number): THREE.Group => {
    const wGroup = new THREE.Group();
    wGroup.position.set(xPos, 0.29, -0.14);
    // Rubber tire
    const tire = new THREE.Mesh(new THREE.TorusGeometry(0.28, 0.022, 8, 22), m.wcTire);
    tire.rotation.y = Math.PI / 2;
    tire.castShadow = true;
    wGroup.add(tire);
    // Chrome hand push-rim
    const pushRim = new THREE.Mesh(new THREE.TorusGeometry(0.23, 0.01, 6, 18), p.chrome);
    pushRim.rotation.y = Math.PI / 2;
    pushRim.position.x = xPos > 0 ? 0.022 : -0.022;
    wGroup.add(pushRim);
    // 4 cross spokes so rotation is clearly visible
    for (let i = 0; i < 4; i++) {
      const spoke = new THREE.Mesh(new THREE.CylinderGeometry(0.008, 0.008, 0.54, 6), p.chrome);
      spoke.rotation.x = (i * Math.PI) / 4;
      wGroup.add(spoke);
    }
    const hub = new THREE.Mesh(new THREE.CylinderGeometry(0.032, 0.032, 0.05, 10), p.chrome);
    hub.rotation.z = Math.PI / 2;
    wGroup.add(hub);
    g.add(wGroup);
    return wGroup;
  };

  const leftWheel = buildRearWheel(-0.31);
  const rightWheel = buildRearWheel(0.31);

  return { group: g, leftWheel, rightWheel };
}

export interface PatientVisualSpec {
  gender: 'male' | 'female';
  elderly?: boolean;
  hospitalGown?: boolean;
  shirtIdx: number;
  pantsIdx: number;
  skinIdx: number;
  hairIdx: number;
  hasGlasses?: boolean;
  heightScale?: number;
}

/** Seated diverse patient (for waiting benches, BP station, exam rooms, and wheelchairs) */
export function createSeatedPatient(
  p: MaterialPalette,
  spec: PatientVisualSpec,
  pose: 'bench' | 'wheelchair' | 'bp' = 'bench',
): { group: THREE.Group; head: THREE.Group; upperBody: THREE.Group } {
  const m = getCharMaterials(p);
  const g = new THREE.Group();
  const isFemale = spec.gender === 'female';
  const skinMat = m.skins[spec.skinIdx % m.skins.length];
  const hairMat = m.hairs[spec.elderly ? 3 : spec.hairIdx % m.hairs.length];
  const topMat = spec.hospitalGown ? m.gownTeal : m.shirts[spec.shirtIdx % m.shirts.length];
  const bottomMat = spec.hospitalGown ? m.gownTeal : m.pants[spec.pantsIdx % m.pants.length];

  const seatY = pose === 'wheelchair' ? 0.52 : 0.49;

  // Shoes & lower legs
  [-0.085, 0.085].forEach((lx) => {
    const footY = pose === 'wheelchair' ? 0.18 : 0.03;
    const footZ = pose === 'wheelchair' ? 0.41 : 0.31;
    addPart(g, new THREE.BoxGeometry(0.09, 0.055, 0.18), m.shoeDark, lx, footY, footZ);
    const shinH = pose === 'wheelchair' ? 0.28 : 0.34;
    const shin = addPart(
      g,
      new THREE.CylinderGeometry(0.05, 0.042, shinH, 10),
      isFemale && !spec.hospitalGown ? skinMat : bottomMat,
      lx,
      footY + shinH / 2 + 0.02,
      pose === 'wheelchair' ? 0.33 : 0.25,
    );
    if (pose === 'wheelchair') shin.rotation.x = -0.32;
  });

  // Seated lap / thighs
  addPart(g, new THREE.BoxGeometry(0.34, 0.13, 0.37), bottomMat, 0, seatY + 0.06, 0.09);

  // Upper body group (for subtle lifelike breathing sway)
  const upperBody = new THREE.Group();
  upperBody.position.set(0, seatY + 0.12, -0.01);
  g.add(upperBody);

  const torso = addPart(
    upperBody,
    new THREE.CylinderGeometry(isFemale ? 0.125 : 0.145, isFemale ? 0.122 : 0.138, 0.38, 14),
    topMat,
    0,
    0.2,
    0,
  );
  torso.scale.set(isFemale ? 1.16 : 1.24, 1, 0.82);

  const sh = addPart(upperBody, new THREE.SphereGeometry(isFemale ? 0.138 : 0.155, 14, 10), topMat, 0, 0.36, 0);
  sh.scale.set(isFemale ? 1.26 : 1.36, 0.46, 0.78);

  // Arms
  [-1, 1].forEach((side) => {
    const armX = isFemale ? 0.185 : 0.21;
    addPart(upperBody, new THREE.CylinderGeometry(0.048, 0.044, 0.14, 10), topMat, side * armX, 0.29, 0.01);
    const isBpArm = pose === 'bp' && side === 1;
    const fore = addPart(
      upperBody,
      new THREE.CylinderGeometry(0.036, 0.032, 0.26, 10),
      skinMat,
      side * (armX - 0.02),
      isBpArm ? 0.24 : 0.14,
      isBpArm ? 0.24 : 0.17,
    );
    fore.rotation.x = isBpArm ? Math.PI / 2 - 0.08 : Math.PI / 2 - 0.28;
    fore.rotation.z = isBpArm ? 0 : side * 0.26;
    addPart(
      upperBody,
      new THREE.SphereGeometry(0.035, 8, 8),
      skinMat,
      isBpArm ? armX - 0.02 : side * 0.11,
      isBpArm ? 0.25 : 0.1,
      isBpArm ? 0.37 : 0.28,
    );
  });

  // Head group (for gentle natural looking around)
  const head = new THREE.Group();
  head.position.set(0, 0.44, 0);
  upperBody.add(head);

  addPart(head, new THREE.CylinderGeometry(0.052, 0.06, 0.09, 10), skinMat, 0, 0.03, 0);
  const skull = addPart(head, new THREE.SphereGeometry(0.14, 18, 14), skinMat, 0, 0.16, 0.01);
  skull.scale.set(0.96, 1.03, 0.98);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, -0.048, 0.17, 0.138, 0, false);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, 0.048, 0.17, 0.138, 0, false);

  if (spec.hasGlasses) {
    [-0.048, 0.048].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 14), m.stethBlack);
      rim.position.set(gx, 0.17, 0.145);
      head.add(rim);
    });
  }

  // Diverse hair styling
  const hairCap = addPart(head, new THREE.SphereGeometry(0.147, 16, 12), hairMat, 0, 0.18, -0.016);
  hairCap.scale.set(1.0, 0.98, 1.03);
  if (isFemale) {
    if (spec.elderly) {
      addPart(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0, 0.16, -0.175);
    } else {
      // Shoulder-length bob hair sides
      addPart(head, new THREE.BoxGeometry(0.05, 0.2, 0.15), hairMat, -0.125, 0.11, -0.03);
      addPart(head, new THREE.BoxGeometry(0.05, 0.2, 0.15), hairMat, 0.125, 0.11, -0.03);
      addPart(head, new THREE.BoxGeometry(0.24, 0.2, 0.06), hairMat, 0, 0.11, -0.12);
    }
  }

  const sc = spec.heightScale ?? (isFemale ? 0.95 : 1.0);
  g.scale.setScalar(sc);
  return { group: g, head, upperBody };
}

interface ArticulatedWalker {
  root: THREE.Group;
  body: THREE.Group;
  leftLeg: THREE.Group;
  rightLeg: THREE.Group;
  leftArm: THREE.Group;
  rightArm: THREE.Group;
  head: THREE.Group;
}

/** Articulated Standing & Walking Humanoid for animated patients and wheelchair caregivers */
function createArticulatedPerson(
  p: MaterialPalette,
  spec: PatientVisualSpec,
  pushingWheelchair = false,
): ArticulatedWalker {
  const m = getCharMaterials(p);
  const root = new THREE.Group();
  const body = new THREE.Group();
  root.add(body);

  const isFemale = spec.gender === 'female';
  const skinMat = m.skins[spec.skinIdx % m.skins.length];
  const hairMat = m.hairs[spec.elderly ? 3 : spec.hairIdx % m.hairs.length];
  const topMat = spec.hospitalGown ? m.gownTeal : m.shirts[spec.shirtIdx % m.shirts.length];
  const bottomMat = spec.hospitalGown ? m.gownTeal : m.pants[spec.pantsIdx % m.pants.length];

  const hipY = 0.78;
  const legSpread = isFemale ? 0.088 : 0.102;

  const makeLeg = (xOff: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(xOff, hipY, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.056, 0.046, 0.72, 10), bottomMat, 0, -0.36, 0);
    addPart(pivot, new THREE.BoxGeometry(0.095, 0.06, 0.2), m.shoeDark, 0, -0.75, 0.035);
    body.add(pivot);
    return pivot;
  };
  const leftLeg = makeLeg(-legSpread);
  const rightLeg = makeLeg(legSpread);

  // Pelvis & torso
  const pelvis = addPart(body, new THREE.CylinderGeometry(0.145, 0.152, 0.18, 14), bottomMat, 0, hipY + 0.02, 0);
  pelvis.scale.set(1.16, 1, 0.8);

  const torso = addPart(
    body,
    new THREE.CylinderGeometry(isFemale ? 0.13 : 0.155, isFemale ? 0.125 : 0.142, 0.48, 14),
    topMat,
    0,
    hipY + 0.3,
    0,
  );
  torso.scale.set(isFemale ? 1.16 : 1.24, 1, 0.82);

  const shY = hipY + 0.51;
  const sh = addPart(body, new THREE.SphereGeometry(isFemale ? 0.138 : 0.16, 14, 10), topMat, 0, shY, 0);
  sh.scale.set(isFemale ? 1.26 : 1.38, 0.48, 0.8);

  const makeArm = (side: number): THREE.Group => {
    const pivot = new THREE.Group();
    pivot.position.set(side * (isFemale ? 0.19 : 0.225), shY - 0.02, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.048, 0.044, 0.18, 10), topMat, 0, -0.09, 0);
    addPart(pivot, new THREE.CylinderGeometry(0.038, 0.032, 0.34, 10), skinMat, 0, -0.33, 0);
    addPart(pivot, new THREE.SphereGeometry(0.038, 8, 8), skinMat, 0, -0.51, 0);
    if (pushingWheelchair) {
      pivot.rotation.x = -0.82;
    }
    body.add(pivot);
    return pivot;
  };
  const leftArm = makeArm(-1);
  const rightArm = makeArm(1);

  // Head
  const head = new THREE.Group();
  head.position.set(0, shY + 0.06, 0);
  body.add(head);

  addPart(head, new THREE.CylinderGeometry(0.054, 0.064, 0.1, 10), skinMat, 0, 0.04, 0);
  const skull = addPart(head, new THREE.SphereGeometry(0.142, 18, 14), skinMat, 0, 0.175, 0.01);
  skull.scale.set(0.96, 1.03, 0.98);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, -0.048, 0.185, 0.14, 0, false);
  addPart(head, new THREE.SphereGeometry(0.014, 8, 8), m.stethBlack, 0.048, 0.185, 0.14, 0, false);

  if (spec.hasGlasses) {
    [-0.048, 0.048].forEach((gx) => {
      const rim = new THREE.Mesh(new THREE.TorusGeometry(0.034, 0.006, 6, 14), m.stethBlack);
      rim.position.set(gx, 0.185, 0.148);
      head.add(rim);
    });
  }

  const hairCap = addPart(head, new THREE.SphereGeometry(0.149, 16, 12), hairMat, 0, 0.195, -0.016);
  hairCap.scale.set(1.0, 0.98, 1.03);
  if (isFemale) {
    if (spec.elderly) {
      addPart(head, new THREE.SphereGeometry(0.072, 12, 10), hairMat, 0, 0.18, -0.175);
    } else {
      addPart(head, new THREE.BoxGeometry(0.05, 0.22, 0.15), hairMat, -0.128, 0.11, -0.03);
      addPart(head, new THREE.BoxGeometry(0.05, 0.22, 0.15), hairMat, 0.128, 0.11, -0.03);
      addPart(head, new THREE.BoxGeometry(0.24, 0.22, 0.06), hairMat, 0, 0.11, -0.12);
    }
  }

  const sc = spec.heightScale ?? (isFemale ? 0.95 : 1.02);
  root.scale.setScalar(sc);
  return { root, body, leftLeg, rightLeg, leftArm, rightArm, head };
}

interface Waypoint {
  x: number;
  z: number;
  pause?: number; // seconds to pause naturally at this point
}

interface MovingActorState {
  container: THREE.Group;
  walker: ArticulatedWalker;
  wheelchair?: { leftWheel: THREE.Group; rightWheel: THREE.Group; patientHead: THREE.Group };
  waypoints: Waypoint[];
  speed: number;
  segIdx: number;
  segProgress: number;
  pauseTimer: number;
  walkCycle: number;
  currentYaw: number;
  isWheelchair: boolean;
  holdsClipboardLeft?: boolean;
}

interface IdleSeatedState {
  head: THREE.Group;
  upperBody: THREE.Group;
  phase: number;
}

function normalizeAngle(a: number): number {
  let r = a;
  while (r > Math.PI) r -= Math.PI * 2;
  while (r < -Math.PI) r += Math.PI * 2;
  return r;
}

/** Populate the entire clinic with diverse living patients, wheelchairs, and real-time corridor motion */
export function createLivingClinicActors(p: MaterialPalette): LivingClinicController {
  const group = new THREE.Group();
  const movers: MovingActorState[] = [];
  const seatedIdles: IdleSeatedState[] = [];

  // ---------------------------------------------------------------------------
  // 1. DIVERSE SEATED PATIENTS ON WAITING BENCHES, BP STATION & STATIONARY WHEELCHAIRS
  // ---------------------------------------------------------------------------
  const addSeatedAt = (
    x: number,
    z: number,
    rotY: number,
    spec: PatientVisualSpec,
    pose: 'bench' | 'bp' = 'bench',
    phaseIdx = 0,
  ) => {
    const pt = createSeatedPatient(p, spec, pose);
    pt.group.position.set(x, 0, z);
    pt.group.rotation.y = rotY;
    group.add(pt.group);
    seatedIdles.push({ head: pt.head, upperBody: pt.upperBody, phase: phaseIdx * 1.17 });
  };

  // Waiting Lobby benches (waiting center = -13.0, -7.2; benches at (-14.9/-11.2, -8.4/-6.65) facing +Z)
  addSeatedAt(-15.5, -8.4, 0, { gender: 'male', elderly: true, shirtIdx: 7, pantsIdx: 3, skinIdx: 1, hairIdx: 3, hasGlasses: true }, 'bench', 1);
  addSeatedAt(-14.3, -8.4, 0, { gender: 'female', elderly: true, shirtIdx: 2, pantsIdx: 0, skinIdx: 0, hairIdx: 3 }, 'bench', 2);
  addSeatedAt(-11.8, -8.4, 0, { gender: 'male', shirtIdx: 0, pantsIdx: 2, skinIdx: 2, hairIdx: 0 }, 'bench', 3);
  addSeatedAt(-14.9, -6.65, 0, { gender: 'female', shirtIdx: 1, pantsIdx: 1, skinIdx: 3, hairIdx: 1 }, 'bench', 4);
  addSeatedAt(-10.6, -6.65, 0, { gender: 'male', shirtIdx: 4, pantsIdx: 0, skinIdx: 0, hairIdx: 0, hasGlasses: true }, 'bench', 5);

  // Blood Pressure Station (bp_station center = -6.375, -6.8; chairs at local (-0.08, -0.45 / +0.72) facing +X)
  addSeatedAt(-6.46, -7.25, Math.PI / 2, { gender: 'male', elderly: true, shirtIdx: 3, pantsIdx: 4, skinIdx: 1, hairIdx: 2, hasGlasses: true }, 'bp', 6);
  addSeatedAt(-6.46, -6.08, Math.PI / 2, { gender: 'female', shirtIdx: 9, pantsIdx: 1, skinIdx: 0, hairIdx: 1 }, 'bench', 7);

  // Front of Counter 10 benches (benches at x=-6.65/-5.45, z=-0.75/+1.25 facing -X)
  addSeatedAt(-6.65, -0.75, -Math.PI / 2, { gender: 'female', shirtIdx: 6, pantsIdx: 0, skinIdx: 3, hairIdx: 0 }, 'bench', 8);
  addSeatedAt(-6.65, 1.25, -Math.PI / 2, { gender: 'male', elderly: true, shirtIdx: 7, pantsIdx: 1, skinIdx: 2, hairIdx: 3 }, 'bench', 9);
  addSeatedAt(-5.45, -0.17, -Math.PI / 2, { gender: 'female', shirtIdx: 5, pantsIdx: 2, skinIdx: 1, hairIdx: 1 }, 'bench', 10);

  // Front of Exam 1 & 2 wall benches (at x=-15.45, -11.05, z=5.35 facing -Z)
  addSeatedAt(-15.45, 5.35, Math.PI, { gender: 'male', shirtIdx: 8, pantsIdx: 3, skinIdx: 0, hairIdx: 0 }, 'bench', 11);
  addSeatedAt(-10.47, 5.35, Math.PI, { gender: 'female', elderly: true, shirtIdx: 2, pantsIdx: 4, skinIdx: 1, hairIdx: 3, hasGlasses: true }, 'bench', 12);

  // Central Corridor Back-to-Back benches (x=-4.2, -0.9, 2.4, 5.7; north row z=4.21 facing -Z, south row z=4.69 facing +Z)
  addSeatedAt(-4.2, 4.21, Math.PI, { gender: 'male', shirtIdx: 0, pantsIdx: 0, skinIdx: 2, hairIdx: 0 }, 'bench', 13);
  addSeatedAt(-0.32, 4.21, Math.PI, { gender: 'female', shirtIdx: 1, pantsIdx: 2, skinIdx: 0, hairIdx: 1 }, 'bench', 14);
  addSeatedAt(2.4, 4.21, Math.PI, { gender: 'male', elderly: true, shirtIdx: 7, pantsIdx: 4, skinIdx: 1, hairIdx: 3 }, 'bench', 15);
  addSeatedAt(5.12, 4.21, Math.PI, { gender: 'female', shirtIdx: 4, pantsIdx: 1, skinIdx: 3, hairIdx: 0 }, 'bench', 16);
  addSeatedAt(-3.62, 4.69, 0, { gender: 'female', elderly: true, shirtIdx: 9, pantsIdx: 0, skinIdx: 0, hairIdx: 3, hasGlasses: true }, 'bench', 17);
  addSeatedAt(0.26, 4.69, 0, { gender: 'male', shirtIdx: 3, pantsIdx: 1, skinIdx: 2, hairIdx: 1 }, 'bench', 18);
  addSeatedAt(3.56, 4.69, 0, { gender: 'female', shirtIdx: 6, pantsIdx: 2, skinIdx: 1, hairIdx: 0 }, 'bench', 19);

  // Front of Exam 9, 8, 7 wall benches (z = 1.95 facing +Z)
  addSeatedAt(-2.65, 1.95, 0, { gender: 'male', shirtIdx: 5, pantsIdx: 0, skinIdx: 0, hairIdx: 2 }, 'bench', 20);
  addSeatedAt(2.38, 1.95, 0, { gender: 'female', shirtIdx: 0, pantsIdx: 3, skinIdx: 3, hairIdx: 1 }, 'bench', 21);

  // Top Corridor (Door 2 hallway wall benches at z = -11.15 facing +Z)
  addSeatedAt(-2.22, -11.15, 0, { gender: 'male', hospitalGown: true, shirtIdx: 0, pantsIdx: 0, skinIdx: 1, hairIdx: 2 }, 'bench', 22);
  addSeatedAt(0.6, -11.15, 0, { gender: 'female', shirtIdx: 2, pantsIdx: 1, skinIdx: 0, hairIdx: 0 }, 'bench', 23);
  addSeatedAt(10.8, -11.15, 0, { gender: 'female', hospitalGown: true, shirtIdx: 0, pantsIdx: 0, skinIdx: 3, hairIdx: 1 }, 'bench', 24);
  addSeatedAt(14.58, -11.15, 0, { gender: 'male', elderly: true, shirtIdx: 4, pantsIdx: 4, skinIdx: 2, hairIdx: 3, hasGlasses: true }, 'bench', 25);

  // Stationary Wheelchair #1 in Waiting Lobby (near elevator & benches, facing +X toward BP / Nurse Counter)
  const addStationaryWheelchair = (x: number, z: number, rotY: number, spec: PatientVisualSpec, phaseIdx: number) => {
    const wrap = new THREE.Group();
    wrap.position.set(x, 0, z);
    wrap.rotation.y = rotY;
    const wc = createWheelchair(p);
    wrap.add(wc.group);
    const pt = createSeatedPatient(p, spec, 'wheelchair');
    wrap.add(pt.group);
    group.add(wrap);
    seatedIdles.push({ head: pt.head, upperBody: pt.upperBody, phase: phaseIdx * 1.4 });
  };

  addStationaryWheelchair(-16.9, -7.25, Math.PI / 2 - 0.15, {
    gender: 'male',
    elderly: true,
    shirtIdx: 0,
    pantsIdx: 1,
    skinIdx: 1,
    hairIdx: 3,
    hasGlasses: true,
  }, 26);

  // Stationary Wheelchair #2 parked neatly near Exam 3 / Counter 12 waiting zone facing East
  addStationaryWheelchair(-6.65, 2.75, Math.PI / 2, {
    gender: 'female',
    elderly: true,
    shirtIdx: 9,
    pantsIdx: 0,
    skinIdx: 0,
    hairIdx: 3,
  }, 27);

  // Stationary Wheelchair #3 parked cleanly outside Procedure / Top Corridor waiting area
  addStationaryWheelchair(8.85, -10.75, 0.25, {
    gender: 'male',
    elderly: true,
    hospitalGown: true,
    shirtIdx: 0,
    pantsIdx: 0,
    skinIdx: 2,
    hairIdx: 3,
  }, 28);

  // ---------------------------------------------------------------------------
  // 2. ANIMATED WALKING PATIENTS & MOVING WHEELCHAIRS (COLLISION-FREE CORRIDOR LOOPS)
  // ---------------------------------------------------------------------------
  const registerWalker = (
    spec: PatientVisualSpec,
    waypoints: Waypoint[],
    speed: number,
    startSeg = 0,
    startProgress = 0,
  ) => {
    const container = new THREE.Group();
    const walker = createArticulatedPerson(p, spec, false);
    container.add(walker.root);
    group.add(container);

    const a = waypoints[startSeg % waypoints.length];
    const b = waypoints[(startSeg + 1) % waypoints.length];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    container.position.set(
      THREE.MathUtils.lerp(a.x, b.x, startProgress),
      0,
      THREE.MathUtils.lerp(a.z, b.z, startProgress),
    );
    container.rotation.y = yaw;

    movers.push({
      container,
      walker,
      waypoints,
      speed,
      segIdx: startSeg % waypoints.length,
      segProgress: startProgress,
      pauseTimer: 0,
      walkCycle: startSeg * 1.7,
      currentYaw: yaw,
      isWheelchair: false,
    });
  };

  const registerMovingWheelchair = (
    patientSpec: PatientVisualSpec,
    caregiverSpec: PatientVisualSpec,
    waypoints: Waypoint[],
    speed: number,
    startSeg = 0,
    startProgress = 0,
  ) => {
    const container = new THREE.Group();

    // Wheelchair sits slightly forward (+Z in container)
    const wc = createWheelchair(p);
    wc.group.position.set(0, 0, 0.28);
    container.add(wc.group);

    // Seated patient inside wheelchair
    const seatedPt = createSeatedPatient(p, patientSpec, 'wheelchair');
    seatedPt.group.position.set(0, 0, 0.28);
    container.add(seatedPt.group);

    // Walking caregiver/relative standing behind wheelchair pushing handles
    const caregiver = createArticulatedPerson(p, caregiverSpec, true);
    caregiver.root.position.set(0, 0, -0.34);
    container.add(caregiver.root);

    group.add(container);

    const a = waypoints[startSeg % waypoints.length];
    const b = waypoints[(startSeg + 1) % waypoints.length];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    container.position.set(
      THREE.MathUtils.lerp(a.x, b.x, startProgress),
      0,
      THREE.MathUtils.lerp(a.z, b.z, startProgress),
    );
    container.rotation.y = yaw;

    movers.push({
      container,
      walker: caregiver,
      wheelchair: {
        leftWheel: wc.leftWheel,
        rightWheel: wc.rightWheel,
        patientHead: seatedPt.head,
      },
      waypoints,
      speed,
      segIdx: startSeg % waypoints.length,
      segProgress: startProgress,
      pauseTimer: 0,
      walkCycle: startSeg * 2.1,
      currentYaw: yaw,
      isWheelchair: true,
    });
  };

  // Moving Wheelchair #1: Elderly man pushed by caregiver from Lobby through Entrance 1 & Central Exam Wing
  registerMovingWheelchair(
    { gender: 'male', elderly: true, shirtIdx: 7, pantsIdx: 1, skinIdx: 2, hairIdx: 3, hasGlasses: true },
    { gender: 'female', shirtIdx: 6, pantsIdx: 0, skinIdx: 0, hairIdx: 0 },
    [
      { x: -16.2, z: -5.45, pause: 1.4 },
      { x: -8.5, z: -5.45 },
      { x: -6.5, z: -4.6 },
      { x: -4.5, z: -3.45 },
      { x: -4.5, z: 3.05 },
      { x: 9.2, z: 3.05, pause: 1.6 },
      { x: 9.2, z: 6.15 },
      { x: -4.5, z: 6.15 },
      { x: -4.5, z: -3.45 },
      { x: -6.5, z: -4.6 },
      { x: -8.5, z: -5.45 },
    ],
    0.92,
    4,
    0.25,
  );

  // Moving Wheelchair #2: Hospital-gown patient pushed by male relative around Top Diagnostic Wing (Door 2 -> Procedure -> Middle Corridor)
  registerMovingWheelchair(
    { gender: 'female', elderly: true, hospitalGown: true, shirtIdx: 0, pantsIdx: 0, skinIdx: 3, hairIdx: 3 },
    { gender: 'male', shirtIdx: 3, pantsIdx: 2, skinIdx: 1, hairIdx: 1 },
    [
      { x: -4.8, z: -9.75 },
      { x: 5.5, z: -9.75, pause: 1.2 },
      { x: 17.0, z: -9.75 },
      { x: 17.0, z: -3.45, pause: 1.0 },
      { x: 4.35, z: -3.45 },
      { x: -4.5, z: -3.45 },
      { x: -6.5, z: -4.6 },
      { x: -8.5, z: -5.5 },
      { x: -8.5, z: -9.75 },
    ],
    0.88,
    1,
    0.35,
  );

  // Walking Patient #1: Middle-aged man walking past Counter 10 toward Exam 1–2 corridor and back
  registerWalker(
    { gender: 'male', shirtIdx: 0, pantsIdx: 0, skinIdx: 0, hairIdx: 0, hasGlasses: true },
    [
      { x: -11.6, z: -5.45, pause: 1.5 },
      { x: -6.5, z: -4.6 },
      { x: -7.55, z: -0.1, pause: 2.0 },
      { x: -7.55, z: 3.95 },
      { x: -14.8, z: 3.95, pause: 1.4 },
      { x: -7.55, z: 3.95 },
      { x: -4.5, z: 3.05 },
      { x: -4.5, z: -3.45 },
      { x: -6.5, z: -4.6 },
    ],
    1.18,
    2,
    0.1,
  );

  // Walking Patient #2: Woman in coral blouse strolling along Central Exam 3–6 / 7–9 corridor
  registerWalker(
    { gender: 'female', shirtIdx: 1, pantsIdx: 1, skinIdx: 3, hairIdx: 1 },
    [
      { x: -5.0, z: 6.15 },
      { x: 8.4, z: 6.15, pause: 1.3 },
      { x: 10.1, z: 6.15 },
      { x: 10.1, z: 3.05 },
      { x: -4.5, z: 3.05, pause: 1.0 },
      { x: -5.0, z: 6.15 },
    ],
    1.08,
    0,
    0.45,
  );

  // Walking Patient #3: Young man in warm mustard shirt along Door 2 Top Corridor & X-Ray/Endoscopy wing
  registerWalker(
    { gender: 'male', shirtIdx: 4, pantsIdx: 2, skinIdx: 2, hairIdx: 0 },
    [
      { x: -8.3, z: -9.75 },
      { x: -4.8, z: -9.75 },
      { x: 12.6, z: -9.75, pause: 1.6 },
      { x: 17.0, z: -9.75 },
      { x: 17.0, z: -3.45 },
      { x: 4.35, z: -3.45 },
      { x: -4.5, z: -3.45 },
      { x: -6.5, z: -4.6 },
      { x: -8.3, z: -5.6 },
    ],
    1.22,
    2,
    0.2,
  );

  // Walking Patient #4: Patient in hospital gown walking slowly between Changing Room & Procedure/Endoscopy corridor
  registerWalker(
    { gender: 'male', elderly: true, hospitalGown: true, shirtIdx: 0, pantsIdx: 0, skinIdx: 1, hairIdx: 2 },
    [
      { x: 16.9, z: -9.3, pause: 1.8 },
      { x: 16.9, z: -3.45 },
      { x: 9.8, z: -3.45, pause: 1.5 },
      { x: 0.4, z: -3.45, pause: 1.5 },
      { x: 9.8, z: -3.45 },
      { x: 16.9, z: -3.45 },
    ],
    0.85,
    1,
    0.5,
  );

  // Walking Patient #5: Woman in lavender blouse walking from Elevator to Nurse Counter Windows 2 & 1
  registerWalker(
    { gender: 'female', shirtIdx: 2, pantsIdx: 4, skinIdx: 0, hairIdx: 0, hasGlasses: true },
    [
      { x: -17.1, z: -9.0, pause: 1.2 },
      { x: -17.1, z: -5.35 },
      { x: -14.6, z: -5.35, pause: 2.2 },
      { x: -10.4, z: -5.35, pause: 2.2 },
      { x: -8.4, z: -6.6 },
      { x: -8.4, z: -9.1 },
      { x: -13.4, z: -9.1 },
    ],
    1.05,
    2,
    0.3,
  );

  // Helper to register walking nurses & green-scrub staff on collision-free corridor rounds
  const registerWalkingStaff = (
    walker: ArticulatedWalker,
    waypoints: Waypoint[],
    speed: number,
    startSeg = 0,
    startProgress = 0,
    holdsClipboardLeft = false,
  ) => {
    const container = new THREE.Group();
    container.add(walker.root);
    group.add(container);

    const a = waypoints[startSeg % waypoints.length];
    const b = waypoints[(startSeg + 1) % waypoints.length];
    const yaw = Math.atan2(b.x - a.x, b.z - a.z);
    container.position.set(
      THREE.MathUtils.lerp(a.x, b.x, startProgress),
      0,
      THREE.MathUtils.lerp(a.z, b.z, startProgress),
    );
    container.rotation.y = yaw;

    movers.push({
      container,
      walker,
      waypoints,
      speed,
      segIdx: startSeg % waypoints.length,
      segProgress: startProgress,
      pauseTimer: 0,
      walkCycle: startSeg * 1.9,
      currentYaw: yaw,
      isWheelchair: false,
      holdsClipboardLeft,
    });
  };

  // Walking Thai Registered Nurse #1: Central Exam Wing & Counter 10 calling-patient rounds
  registerWalkingStaff(
    createArticulatedWalkingNurse(p, 0),
    [
      { x: -7.55, z: -2.2, pause: 1.8 },
      { x: -7.55, z: 2.8, pause: 1.4 },
      { x: -4.5, z: 3.05 },
      { x: 2.2, z: 3.05, pause: 1.8 },
      { x: 10.1, z: 3.05, pause: 1.6 },
      { x: 10.1, z: 6.15 },
      { x: 1.5, z: 6.15, pause: 1.8 },
      { x: -4.5, z: 6.15 },
      { x: -4.5, z: 3.05 },
      { x: -4.5, z: -3.45 },
      { x: -7.55, z: -3.45 },
    ],
    1.16,
    2,
    0.35,
    true,
  );

  // Walking Thai Registered Nurse #2: Waiting Lobby, BP Station & Diagnostic Wing (Door 2) rounds
  registerWalkingStaff(
    createArticulatedWalkingNurse(p, 3),
    [
      { x: -13.8, z: -5.45, pause: 2.0 },
      { x: -8.5, z: -5.45, pause: 1.6 },
      { x: -8.5, z: -9.75 },
      { x: -4.8, z: -9.75 },
      { x: 1.0, z: -9.75, pause: 1.8 },
      { x: 9.5, z: -9.75, pause: 1.6 },
      { x: 16.9, z: -9.75 },
      { x: 16.9, z: -3.45 },
      { x: 6.5, z: -3.45, pause: 1.6 },
      { x: -4.5, z: -3.45 },
      { x: -6.5, z: -4.6 },
      { x: -8.5, z: -5.45 },
    ],
    1.14,
    0,
    0.2,
    true,
  );

  // Walking Green-Scrub Clinic Staff: Endoscopy / X-Ray / Endoscope Cabinets / Linen Cabinet / Procedure rounds
  registerWalkingStaff(
    createArticulatedWalkingScrubStaff(p, 'female', 1),
    [
      { x: -1.2, z: -9.75, pause: 1.6 },
      { x: 4.05, z: -9.75, pause: 2.2 },
      { x: 15.2, z: -9.75, pause: 2.0 },
      { x: 17.0, z: -9.75 },
      { x: 17.0, z: -6.5, pause: 1.6 },
      { x: 17.0, z: -3.45 },
      { x: 12.8, z: -3.45, pause: 1.8 },
      { x: 4.35, z: -3.45 },
      { x: -1.2, z: -3.45, pause: 1.6 },
      { x: -4.5, z: -3.45 },
      { x: -4.5, z: -9.75 },
    ],
    1.12,
    1,
    0.4,
    false,
  );

  // ---------------------------------------------------------------------------
  // 3. ZERO-GC REAL-TIME UPDATE LOOP
  // ---------------------------------------------------------------------------
  const update = (dt: number, elapsed: number) => {
    // Gentle living idle motion for seated patients
    for (let i = 0; i < seatedIdles.length; i++) {
      const s = seatedIdles[i];
      const t = elapsed + s.phase;
      s.head.rotation.y = Math.sin(t * 0.65) * 0.22;
      s.head.rotation.x = Math.sin(t * 0.42) * 0.05;
      s.upperBody.rotation.x = Math.sin(t * 1.35) * 0.018;
    }

    // Smooth path movement + articulated walk cycle + rotating wheelchair wheels
    for (let i = 0; i < movers.length; i++) {
      const mv = movers[i];

      if (mv.pauseTimer > 0) {
        mv.pauseTimer -= dt;
        // Relax limbs smoothly back to natural standing posture while paused
        mv.walker.leftLeg.rotation.x *= 0.86;
        mv.walker.rightLeg.rotation.x *= 0.86;
        if (!mv.isWheelchair) {
          mv.walker.leftArm.rotation.x *= 0.86;
          mv.walker.rightArm.rotation.x *= 0.86;
        }
        mv.walker.body.position.y *= 0.86;
        mv.walker.head.rotation.y = Math.sin(elapsed * 0.9 + i * 2) * 0.25;
        if (mv.wheelchair) {
          mv.wheelchair.patientHead.rotation.y = Math.sin(elapsed * 0.75 + i) * 0.22;
        }
        continue;
      }

      const a = mv.waypoints[mv.segIdx];
      const nextIdx = (mv.segIdx + 1) % mv.waypoints.length;
      const b = mv.waypoints[nextIdx];
      const dx = b.x - a.x;
      const dz = b.z - a.z;
      const segLen = Math.hypot(dx, dz) || 0.001;

      const stepDist = mv.speed * dt;
      mv.segProgress += stepDist / segLen;

      if (mv.segProgress >= 1) {
        mv.segProgress = 0;
        mv.segIdx = nextIdx;
        if (b.pause && b.pause > 0) {
          mv.pauseTimer = b.pause;
        }
      }

      const ca = mv.waypoints[mv.segIdx];
      const cb = mv.waypoints[(mv.segIdx + 1) % mv.waypoints.length];
      const px = THREE.MathUtils.lerp(ca.x, cb.x, mv.segProgress);
      const pz = THREE.MathUtils.lerp(ca.z, cb.z, mv.segProgress);
      mv.container.position.set(px, 0, pz);

      // Smooth yaw interpolation toward heading
      const targetYaw = Math.atan2(cb.x - ca.x, cb.z - ca.z);
      const diff = normalizeAngle(targetYaw - mv.currentYaw);
      mv.currentYaw += diff * Math.min(1, dt * 6.5);
      mv.container.rotation.y = mv.currentYaw;

      // Realistic walking gait
      mv.walkCycle += stepDist * 4.4;
      const swing = Math.sin(mv.walkCycle) * 0.52;
      mv.walker.leftLeg.rotation.x = swing;
      mv.walker.rightLeg.rotation.x = -swing;
      mv.walker.body.position.y = Math.abs(Math.sin(mv.walkCycle)) * 0.032;
      mv.walker.head.rotation.y = Math.sin(mv.walkCycle * 0.25) * 0.08;

      if (mv.isWheelchair && mv.wheelchair) {
        // Keep caregiver hands steady on wheelchair push handles & spin rear wheels accurately
        mv.walker.leftArm.rotation.x = -0.82 + Math.sin(mv.walkCycle) * 0.04;
        mv.walker.rightArm.rotation.x = -0.82 - Math.sin(mv.walkCycle) * 0.04;
        const wheelSpin = stepDist / 0.29;
        mv.wheelchair.leftWheel.rotation.x += wheelSpin;
        mv.wheelchair.rightWheel.rotation.x += wheelSpin;
        mv.wheelchair.patientHead.rotation.y = Math.sin(elapsed * 0.7 + i) * 0.18;
      } else {
        mv.walker.leftArm.rotation.x = mv.holdsClipboardLeft ? Math.sin(mv.walkCycle) * 0.06 : -swing * 0.75;
        mv.walker.rightArm.rotation.x = swing * 0.75;
      }
    }
  };

  return { group, update };
}
