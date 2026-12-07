import * as THREE from 'three';
import { OrbitControls } from 'three/addons/controls/OrbitControls.js';
import { RoomEnvironment } from 'three/addons/environments/RoomEnvironment.js';
import {
  CAMERA_PRESETS,
  CORRIDOR_PARTITIONS,
  FLOOR_BOUNDS,
  ROOMS,
  type DoorSpec,
  type RoomDefinition,
} from './clinicData';
import {
  createCorridorFloorTexture,
  createCorridorFurnishings,
  createLabelSprite,
  createMaterialPalette,
  createTwoToneWallTexture,
  populateRoomInterior,
} from './clinicProps';
import { createLivingClinicActors, type ActorUpdater } from './clinicCharacters';

export interface ClinicSceneController {
  focusRoom: (roomId: string | null, moveCamera?: boolean) => void;
  setCameraPreset: (presetId: string) => void;
  setCutaway: (cutaway: boolean) => void;
  setLabelsVisible: (visible: boolean) => void;
  dispose: () => void;
}

interface ClinicSceneCallbacks {
  onSelectRoom: (room: RoomDefinition | null) => void;
  onHoverRoom: (room: RoomDefinition | null, screenX: number, screenY: number) => void;
  onContextLost?: (lost: boolean) => void;
}

// Pre-allocated math helpers outside render loop (zero GC)
const _mouse = new THREE.Vector2();
const _targetCamPos = new THREE.Vector3();
const _targetControlsLook = new THREE.Vector3();

function detectSoftwareWebGL(): boolean {
  try {
    const canvas = document.createElement('canvas');
    const gl = canvas.getContext('webgl2');
    if (!gl) return true;
    const ext = gl.getExtension('WEBGL_debug_renderer_info');
    const param = ext ? ext.UNMASKED_RENDERER_WEBGL : gl.RENDERER;
    const gpu = String(gl.getParameter(param) || '');
    gl.getExtension('WEBGL_lose_context')?.loseContext();
    return /SwiftShader|llvmpipe|softpipe|Software|Basic Render/i.test(gpu);
  } catch {
    return false;
  }
}

export function createClinicScene(
  container: HTMLElement,
  callbacks: ClinicSceneCallbacks,
): ClinicSceneController {
  const isSoftwareGl = detectSoftwareWebGL();
  const disposables: { dispose: () => void }[] = [];

  const scene = new THREE.Scene();
  const bgColor = new THREE.Color(0xc8d2de);
  scene.background = bgColor;
  scene.fog = new THREE.FogExp2(0xc8d2de, 0.0064);

  const width = container.clientWidth || window.innerWidth;
  const height = container.clientHeight || window.innerHeight;

  const camera = new THREE.PerspectiveCamera(42, width / height, 0.5, 220);
  const initialPreset = CAMERA_PRESETS[0];
  camera.position.set(...initialPreset.position);

  const renderer = new THREE.WebGLRenderer({
    antialias: !isSoftwareGl,
    powerPreference: 'high-performance',
  });
  renderer.outputColorSpace = THREE.SRGBColorSpace;
  renderer.toneMapping = THREE.ACESFilmicToneMapping;
  renderer.toneMappingExposure = 0.92;
  renderer.setPixelRatio(isSoftwareGl ? 1 : Math.min(window.devicePixelRatio, 2));
  renderer.setSize(width, height);
  renderer.shadowMap.enabled = !isSoftwareGl;
  renderer.shadowMap.type = THREE.PCFSoftShadowMap;
  container.appendChild(renderer.domElement);

  const maxAniso = renderer.capabilities.getMaxAnisotropy();

  // Studio environment reflections (RoomEnvironment — softened to prevent bright wall glare)
  const pmremGenerator = new THREE.PMREMGenerator(renderer);
  const envRT = pmremGenerator.fromScene(new RoomEnvironment(), 0.04);
  scene.environment = envRT.texture;
  scene.environmentIntensity = 0.55;
  pmremGenerator.dispose();
  disposables.push(envRT);

  // Balanced 3-point warm/cool architectural lighting rig (matte, glare-free)
  const hemiLight = new THREE.HemisphereLight(0xe2ebf5, 0x6b7788, 0.68);
  hemiLight.position.set(0, 32, 0);
  scene.add(hemiLight);

  const keyLight = new THREE.DirectionalLight(0xfff4e4, 1.12);
  keyLight.position.set(18, 34, 22);
  keyLight.castShadow = !isSoftwareGl;
  keyLight.shadow.mapSize.set(2048, 2048);
  keyLight.shadow.camera.near = 6;
  keyLight.shadow.camera.far = 88;
  keyLight.shadow.camera.left = -25;
  keyLight.shadow.camera.right = 25;
  keyLight.shadow.camera.top = 18;
  keyLight.shadow.camera.bottom = -18;
  keyLight.shadow.bias = -0.0005;
  keyLight.shadow.normalBias = 0.025;
  scene.add(keyLight);

  const rimLight = new THREE.DirectionalLight(0xc8ddf4, 0.58);
  rimLight.position.set(-22, 18, -20);
  scene.add(rimLight);

  // OrbitControls
  const controls = new OrbitControls(camera, renderer.domElement);
  controls.target.set(...initialPreset.target);
  controls.enableDamping = !isSoftwareGl;
  controls.dampingFactor = 0.07;
  controls.maxPolarAngle = Math.PI / 2 - 0.06;
  controls.minDistance = 4.2;
  controls.maxDistance = 58;
  controls.screenSpacePanning = true;
  controls.update();

  // Shared materials (two-tone pastel green hospital walls: very pale upper half, calm sage lower half)
  const palette = createMaterialPalette(maxAniso, isSoftwareGl);

  const innerWallTex = createTwoToneWallTexture(maxAniso, false);
  const outerWallTex = createTwoToneWallTexture(maxAniso, true);
  const wallMaterial = new THREE.MeshStandardMaterial({
    map: innerWallTex,
    roughness: 0.88,
    metalness: 0.01,
    envMapIntensity: 0.42,
  });
  const wallUpperMaterial = new THREE.MeshStandardMaterial({
    color: 0xe3efe6,
    roughness: 0.88,
    metalness: 0.01,
    envMapIntensity: 0.42,
  });
  const outerWallMaterial = new THREE.MeshStandardMaterial({
    map: outerWallTex,
    roughness: 0.86,
    metalness: 0.02,
    envMapIntensity: 0.42,
  });
  const doorFrameMaterial = new THREE.MeshStandardMaterial({
    color: 0x475569,
    roughness: 0.42,
    metalness: 0.55,
  });
  const doorLeafMaterial = new THREE.MeshStandardMaterial({
    color: 0xb7cbbd,
    roughness: 0.68,
    metalness: 0.04,
    envMapIntensity: 0.45,
  });
  disposables.push(
    innerWallTex,
    outerWallTex,
    wallMaterial,
    wallUpperMaterial,
    outerWallMaterial,
    doorFrameMaterial,
    doorLeafMaterial,
  );

  // Architectural ground slab & contact shadow
  const groundPlaneGeo = new THREE.PlaneGeometry(180, 180);
  const groundPlaneMat = new THREE.MeshStandardMaterial({
    color: 0xb5c0ce,
    roughness: 0.94,
    metalness: 0.0,
  });
  const groundPlane = new THREE.Mesh(groundPlaneGeo, groundPlaneMat);
  groundPlane.rotation.x = -Math.PI / 2;
  groundPlane.position.y = -0.42;
  groundPlane.receiveShadow = true;
  scene.add(groundPlane);
  disposables.push(groundPlaneGeo, groundPlaneMat);

  // Soft architectural contact shadow under the building plinth
  const shadowCanvas = document.createElement('canvas');
  shadowCanvas.width = 256;
  shadowCanvas.height = 256;
  const sCtx = shadowCanvas.getContext('2d')!;
  const sGrad = sCtx.createRadialGradient(128, 128, 42, 128, 128, 126);
  sGrad.addColorStop(0, 'rgba(15, 23, 42, 0.28)');
  sGrad.addColorStop(0.75, 'rgba(15, 23, 42, 0.14)');
  sGrad.addColorStop(1, 'rgba(15, 23, 42, 0)');
  sCtx.fillStyle = sGrad;
  sCtx.fillRect(0, 0, 256, 256);
  const shadowTex = new THREE.CanvasTexture(shadowCanvas);
  const shadowPlaneGeo = new THREE.PlaneGeometry(FLOOR_BOUNDS.width + 7, FLOOR_BOUNDS.depth + 7);
  const shadowPlaneMat = new THREE.MeshBasicMaterial({
    map: shadowTex,
    transparent: true,
    depthWrite: false,
  });
  const shadowPlane = new THREE.Mesh(shadowPlaneGeo, shadowPlaneMat);
  shadowPlane.rotation.x = -Math.PI / 2;
  shadowPlane.position.y = -0.4;
  scene.add(shadowPlane);
  disposables.push(shadowTex, shadowPlaneGeo, shadowPlaneMat);

  // Building base slab
  const plinthGeo = new THREE.BoxGeometry(FLOOR_BOUNDS.width + 1.2, 0.4, FLOOR_BOUNDS.depth + 1.2);
  const plinthMat = new THREE.MeshStandardMaterial({
    color: 0x334155,
    roughness: 0.65,
    metalness: 0.12,
  });
  const plinth = new THREE.Mesh(plinthGeo, plinthMat);
  plinth.position.set(0, -0.21, 0);
  plinth.receiveShadow = true;
  scene.add(plinth);
  disposables.push(plinthGeo, plinthMat);

  // Textured clinic corridor tile floor (matte honed terrazzo-slate)
  const corridorTex = createCorridorFloorTexture(maxAniso);
  const floorGeo = new THREE.PlaneGeometry(FLOOR_BOUNDS.width, FLOOR_BOUNDS.depth);
  const floorMat = new THREE.MeshStandardMaterial({
    map: corridorTex,
    roughness: 0.72,
    metalness: 0.02,
  });
  const mainFloor = new THREE.Mesh(floorGeo, floorMat);
  mainFloor.rotation.x = -Math.PI / 2;
  mainFloor.position.y = 0.0;
  mainFloor.receiveShadow = true;
  scene.add(mainFloor);
  disposables.push(corridorTex, floorGeo, floorMat);

  // Walls group (scales cleanly on Y during Cutaway toggle!)
  const wallsGroup = new THREE.Group();
  scene.add(wallsGroup);

  const WALL_H = 2.45;
  const WALL_T = 0.14;
  const DOOR_H = 2.08;

  // Track occupied 1D intervals per axis-aligned wall line to guarantee ZERO coplanar Z-fighting
  const wallIntervals = new Map<string, [number, number][]>();
  const capIntervals = new Map<string, [number, number][]>();

  const subtractIntervals = (
    occupied: [number, number][],
    start: number,
    end: number,
  ): [number, number][] => {
    let remaining: [number, number][] = [[start, end]];
    for (const [os, oe] of occupied) {
      const next: [number, number][] = [];
      for (const [rs, re] of remaining) {
        if (oe <= rs + 0.01 || os >= re - 0.01) {
          next.push([rs, re]);
        } else {
          if (os > rs + 0.02) next.push([rs, os]);
          if (oe < re - 0.02) next.push([oe, re]);
        }
      }
      remaining = next;
    }
    return remaining;
  };

  const addWallSegment = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    mat: THREE.Material,
    height = WALL_H,
    baseY = 0,
    thickness = WALL_T,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.04) return;

    const isHoriz = Math.abs(dz) < 0.01;
    const isVert = Math.abs(dx) < 0.01;
    const isCap = baseY >= WALL_H - 0.02;
    const isFullWall = baseY === 0 && Math.abs(height - WALL_H) < 0.02;

    // Slight vertical-wall inset prevents coplanar Z-fighting at every 90-degree corner/T-junction
    const effH = isVert ? height - 0.008 : height;
    const effT = isVert ? thickness - 0.01 : thickness;

    const emitSegment = (ax: number, az: number, bx: number, bz: number) => {
      const sLen = Math.hypot(bx - ax, bz - az);
      if (sLen < 0.04) return;
      const geo = new THREE.BoxGeometry(sLen, effH, effT);
      const mesh = new THREE.Mesh(geo, mat);
      mesh.position.set((ax + bx) / 2, baseY + effH / 2, (az + bz) / 2);
      mesh.rotation.y = -Math.atan2(bz - az, bx - ax);
      mesh.castShadow = true;
      mesh.receiveShadow = true;
      wallsGroup.add(mesh);
      disposables.push(geo);
    };

    // Deduplicate overlapping coplanar walls/caps along the exact same line
    if ((isHoriz || isVert) && (isFullWall || isCap)) {
      const store = isCap ? capIntervals : wallIntervals;
      const key = isHoriz ? `H:${z1.toFixed(2)}` : `V:${x1.toFixed(2)}`;
      const a = isHoriz ? Math.min(x1, x2) : Math.min(z1, z2);
      const b = isHoriz ? Math.max(x1, x2) : Math.max(z1, z2);
      const occupied = store.get(key) ?? [];
      const pieces = subtractIntervals(occupied, a, b);
      for (const [ps, pe] of pieces) {
        occupied.push([ps, pe]);
        if (isHoriz) emitSegment(ps, z1, pe, z1);
        else emitSegment(x1, ps, x1, pe);
      }
      store.set(key, occupied);
      return;
    }

    emitSegment(x1, z1, x2, z2);
  };

  const addDoorwayWall = (
    x1: number,
    z1: number,
    x2: number,
    z2: number,
    doorCenterPos: number | null, // 0..len distance along segment
    doorWidth: number,
    mat: THREE.Material,
    accentHex?: string,
    isDouble = false,
  ) => {
    const dx = x2 - x1;
    const dz = z2 - z1;
    const len = Math.hypot(dx, dz);
    if (len < 0.05) return;
    const ux = dx / len;
    const uz = dz / len;

    if (doorCenterPos === null) {
      addWallSegment(x1, z1, x2, z2, mat);
      if (accentHex) {
        const capMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45 });
        disposables.push(capMat);
        addWallSegment(x1, z1, x2, z2, capMat, 0.09, WALL_H, WALL_T + 0.03);
      }
      return;
    }

    const dStart = Math.max(0.12, doorCenterPos - doorWidth / 2);
    const dEnd = Math.min(len - 0.12, doorCenterPos + doorWidth / 2);

    const sx1 = x1 + ux * dStart;
    const sz1 = z1 + uz * dStart;
    const sx2 = x1 + ux * dEnd;
    const sz2 = z1 + uz * dEnd;

    // Left & right full wall segments
    addWallSegment(x1, z1, sx1, sz1, mat);
    addWallSegment(sx2, sz2, x2, z2, mat);
    // Header lintel above door (matches very pale pastel green upper wall half seamlessly)
    addWallSegment(sx1, sz1, sx2, sz2, wallUpperMaterial, WALL_H - DOOR_H, DOOR_H);

    // Accent top trim cap matching floor plan color-coding
    if (accentHex) {
      const capMat = new THREE.MeshStandardMaterial({ color: accentHex, roughness: 0.45 });
      disposables.push(capMat);
      addWallSegment(x1, z1, x2, z2, capMat, 0.09, WALL_H, WALL_T + 0.03);
    }

    // Door jamb posts + open door leaf indicator
    const angle = -Math.atan2(dz, dx);
    const jambGeo = new THREE.BoxGeometry(0.06, DOOR_H, WALL_T + 0.06);
    disposables.push(jambGeo);
    const j1 = new THREE.Mesh(jambGeo, doorFrameMaterial);
    j1.position.set(sx1, DOOR_H / 2, sz1);
    j1.rotation.y = angle;
    wallsGroup.add(j1);

    const j2 = new THREE.Mesh(jambGeo, doorFrameMaterial);
    j2.position.set(sx2, DOOR_H / 2, sz2);
    j2.rotation.y = angle;
    wallsGroup.add(j2);

    // Architectural door leaf (ajar by ~28 deg for clear visual affordance)
    const leafCount = isDouble ? 2 : 1;
    const leafW = (dEnd - dStart) / leafCount - 0.06;
    if (leafW > 0.2) {
      const leafGeo = new THREE.BoxGeometry(leafW, DOOR_H - 0.06, 0.04);
      disposables.push(leafGeo);
      const leaf1 = new THREE.Mesh(leafGeo, doorLeafMaterial);
      const pivot1 = new THREE.Group();
      pivot1.position.set(sx1 + ux * 0.03, (DOOR_H - 0.06) / 2, sz1 + uz * 0.03);
      pivot1.rotation.y = angle + 0.55;
      leaf1.position.set(leafW / 2, 0, 0);
      pivot1.add(leaf1);
      wallsGroup.add(pivot1);

      if (isDouble) {
        const leaf2 = new THREE.Mesh(leafGeo, doorLeafMaterial);
        const pivot2 = new THREE.Group();
        pivot2.position.set(sx2 - ux * 0.03, (DOOR_H - 0.06) / 2, sz2 - uz * 0.03);
        pivot2.rotation.y = angle - 0.55;
        leaf2.position.set(-leafW / 2, 0, 0);
        pivot2.add(leaf2);
        wallsGroup.add(pivot2);
      }
    }
  };

  // Outer Perimeter Building Shell (offset outward by 0.16m so it NEVER overlaps room walls behind Exam 1-6, Storage, Elevator)
  const EXT = 0.16;
  addWallSegment(FLOOR_BOUNDS.x1 - EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z1 - EXT, outerWallMaterial);
  addWallSegment(FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z2 + EXT, outerWallMaterial);
  addWallSegment(FLOOR_BOUNDS.x1 - EXT, FLOOR_BOUNDS.z1 - EXT, FLOOR_BOUNDS.x1 - EXT, 10.1, outerWallMaterial);
  addWallSegment(-16.8, FLOOR_BOUNDS.z2 + EXT, FLOOR_BOUNDS.x2 + EXT, FLOOR_BOUNDS.z2 + EXT, outerWallMaterial);

  // Corridor partition walls with double doors (exact match to floor plan)
  CORRIDOR_PARTITIONS.forEach((part) => {
    const len = Math.hypot(part.x2 - part.x1, part.z2 - part.z1);
    const doorPos = part.doorCenter
      ? Math.hypot(part.doorCenter[0] - part.x1, part.doorCenter[1] - part.z1)
      : null;
    addDoorwayWall(
      part.x1,
      part.z1,
      part.x2,
      part.z2,
      doorPos,
      part.doorWidth ?? 1.5,
      wallMaterial,
      undefined,
      true,
    );
  });

  // Track interactive room meshes, highlights, and floating labels
  const interactiveProxies: THREE.Mesh[] = [];
  const roomHighlightOverlays = new Map<string, THREE.Mesh>();
  const roomLabelsGroup = new THREE.Group();
  scene.add(roomLabelsGroup);

  const roomById = new Map<string, RoomDefinition>();
  const roomActorUpdaters: ActorUpdater[] = [];

  // Build every room: colored floor inlay, walls with doors, 3D interior equipment, raycast proxy, and label
  ROOMS.forEach((room) => {
    roomById.set(room.id, room);
    const w = room.x2 - room.x1;
    const d = room.z2 - room.z1;
    const cx = (room.x1 + room.x2) / 2;
    const cz = (room.z1 + room.z2) / 2;

    // 1. Colored floor pad (with L-shape cutout support so nested rooms never Z-fight)
    const isNestedZone =
      room.id === 'washing' ||
      room.id === 'head_room' ||
      room.id === 'side_counter' ||
      room.id === 'counter13' ||
      room.id === 'counter12' ||
      room.id === 'bp_station';
    const floorY = isNestedZone ? 0.036 : 0.02;
    const padMat = new THREE.MeshStandardMaterial({
      color: room.floorColor,
      roughness: 0.72,
      metalness: 0.02,
      polygonOffset: true,
      polygonOffsetFactor: -1,
      polygonOffsetUnits: -1,
    });
    disposables.push(padMat);

    const createRoomFloorShape = (): THREE.Shape => {
      const s = new THREE.Shape();
      if (!room.cutout) {
        s.moveTo(room.x1, -room.z1);
        s.lineTo(room.x2, -room.z1);
        s.lineTo(room.x2, -room.z2);
        s.lineTo(room.x1, -room.z2);
        s.closePath();
      } else {
        const c = room.cutout;
        // Handle top-left (procedure), top-right (dining around staff_restroom), or bottom-left (nurse_station)
        if (Math.abs(c.x1 - room.x1) < 0.05 && Math.abs(c.z1 - room.z1) < 0.05) {
          // Top-left cutout
          s.moveTo(c.x2, -room.z1);
          s.lineTo(room.x2, -room.z1);
          s.lineTo(room.x2, -room.z2);
          s.lineTo(room.x1, -room.z2);
          s.lineTo(room.x1, -c.z2);
          s.lineTo(c.x2, -c.z2);
          s.closePath();
        } else if (Math.abs(c.x2 - room.x2) < 0.05 && Math.abs(c.z1 - room.z1) < 0.05) {
          // Top-right cutout (dining around staff_restroom)
          s.moveTo(room.x1, -room.z1);
          s.lineTo(c.x1, -room.z1);
          s.lineTo(c.x1, -c.z2);
          s.lineTo(room.x2, -c.z2);
          s.lineTo(room.x2, -room.z2);
          s.lineTo(room.x1, -room.z2);
          s.closePath();
        } else {
          // Bottom-left cutout (nurse_station around head_room)
          s.moveTo(room.x1, -room.z1);
          s.lineTo(room.x2, -room.z1);
          s.lineTo(room.x2, -room.z2);
          s.lineTo(c.x2, -room.z2);
          s.lineTo(c.x2, -c.z1);
          s.lineTo(room.x1, -c.z1);
          s.closePath();
        }
      }
      return s;
    };

    const padGeo = new THREE.ShapeGeometry(createRoomFloorShape());
    padGeo.rotateX(-Math.PI / 2);
    const padMesh = new THREE.Mesh(padGeo, padMat);
    padMesh.position.y = floorY;
    padMesh.receiveShadow = true;
    scene.add(padMesh);
    disposables.push(padGeo);

    // Selection / hover luminous floor overlay
    const hlMat = new THREE.MeshBasicMaterial({
      color: room.accentColor,
      transparent: true,
      opacity: 0.0,
      depthWrite: false,
      polygonOffset: true,
      polygonOffsetFactor: -2,
      polygonOffsetUnits: -2,
    });
    const hlMesh = new THREE.Mesh(padGeo, hlMat);
    hlMesh.position.y = floorY + 0.015;
    scene.add(hlMesh);
    roomHighlightOverlays.set(room.id, hlMesh);
    disposables.push(hlMat);

    // Dedicated invisible raycast proxy on Layer 1 (nested zones slightly higher for click priority)
    const proxyGeo = new THREE.ShapeGeometry(createRoomFloorShape());
    proxyGeo.rotateX(-Math.PI / 2);
    const proxyMat = new THREE.MeshBasicMaterial({ visible: false });
    const proxyMesh = new THREE.Mesh(proxyGeo, proxyMat);
    proxyMesh.position.y = floorY + (isNestedZone ? 0.08 : 0.04);
    proxyMesh.layers.set(1);
    proxyMesh.userData.roomId = room.id;
    scene.add(proxyMesh);
    interactiveProxies.push(proxyMesh);
    disposables.push(proxyGeo, proxyMat);

    // 2. Enclosing Room Walls with Doors + Color Accent Trim
    if (room.walled) {
      const findDoor = (side: DoorSpec['side']) => room.doors.find((dr) => dr.side === side);
      const getDoorPos = (side: DoorSpec['side'], length: number): { pos: number | null; width: number; double: boolean } => {
        const dSpec = findDoor(side);
        if (!dSpec) return { pos: null, width: 1.1, double: false };
        return {
          pos: length / 2 + dSpec.offset,
          width: dSpec.width ?? 1.1,
          double: Boolean(dSpec.double),
        };
      };

      const northD = getDoorPos('north', w);
      const southD = getDoorPos('south', w);
      const eastD = getDoorPos('east', d);
      const westD = getDoorPos('west', d);

      // Avoid double-building shared cutout walls
      if (room.id === 'procedure' && room.cutout) {
        // North wall only right of washing room
        const segW = room.x2 - room.cutout.x2;
        addDoorwayWall(room.cutout.x2, room.z1, room.x2, room.z1, segW * 0.58, 1.2, wallMaterial, room.accentColor);
        addDoorwayWall(room.x1, room.z2, room.x2, room.z2, southD.pos, southD.width, wallMaterial, room.accentColor);
        addDoorwayWall(room.x2, room.z1, room.x2, room.z2, eastD.pos, eastD.width, wallMaterial, room.accentColor);
        addDoorwayWall(room.x1, room.cutout.z2, room.x1, room.z2, null, 1.1, wallMaterial, room.accentColor);
      } else if (room.id === 'dining' && room.cutout) {
        // Dining room doorway wall flush with Exam 6 (z = 7.3, x = 9.6..11.4)
        const doorSegW = room.cutout.x1 - room.x1;
        addDoorwayWall(room.x1, room.z1, room.cutout.x1, room.z1, doorSegW / 2, 1.0, wallMaterial, room.accentColor);
        addDoorwayWall(room.x1, room.z2, room.x2, room.z2, null, 1.1, wallMaterial, room.accentColor);
        addDoorwayWall(room.x1, room.z1, room.x1, room.z2, null, 1.1, wallMaterial, room.accentColor);
        addDoorwayWall(room.x2, room.cutout.z2, room.x2, room.z2, null, 1.1, wallMaterial, room.accentColor);
      } else if (room.id === 'nurse_station' && room.cutout) {
        // North face: full-width glass เคาเตอร์พยาบาล (touching west & east walls with zero gap)
        // East upper wall (z = -4.6..-1.6): staff door beside เคาเตอร์ 10 (as before)
        addDoorwayWall(room.x2, room.z1, room.x2, -1.6, 1.95, 1.1, wallMaterial, room.accentColor);
        // Closed south wall from head_room (x = -12.8) straight to เคาเตอร์ 10 (x = -8.2) at z = 2.0
        addDoorwayWall(room.cutout.x2, room.z2, room.x2, room.z2, null, 1.1, wallMaterial, room.accentColor);
        // West wall above head_room (staff entrance door)
        const segD = room.cutout.z1 - room.z1;
        addDoorwayWall(room.x1, room.z1, room.x1, room.cutout.z1, segD * 0.52, 1.1, wallMaterial, room.accentColor);
      } else {
        addDoorwayWall(room.x1, room.z1, room.x2, room.z1, northD.pos, northD.width, wallMaterial, room.accentColor, northD.double);
        addDoorwayWall(room.x1, room.z2, room.x2, room.z2, southD.pos, southD.width, wallMaterial, room.accentColor, southD.double);
        addDoorwayWall(room.x2, room.z1, room.x2, room.z2, eastD.pos, eastD.width, wallMaterial, room.accentColor, eastD.double);
        addDoorwayWall(room.x1, room.z1, room.x1, room.z2, westD.pos, westD.width, wallMaterial, room.accentColor, westD.double);
      }
    }

    // 3. Populate 3D Medical Equipment, Staff & Interior Furniture
    const interior = populateRoomInterior(room.id, cx, cz, palette, maxAniso, roomActorUpdaters);
    scene.add(interior);

    // 4. Floating 3D Thai Room Label Sprite
    const [lx, lz] = room.labelPos ?? [cx, cz];
    const sprite = createLabelSprite(room.nameTh, room.accentColor, maxAniso);
    sprite.position.set(lx, 3.05, lz);
    if (
      room.id === 'washing' ||
      room.id === 'elevator' ||
      room.id === 'fire_exit' ||
      room.id === 'counter13' ||
      room.id === 'counter12' ||
      room.id === 'side_counter' ||
      room.id === 'bp_station'
    ) {
      sprite.scale.set(2.5, 0.64, 1);
    } else if (
      room.id === 'linen_cabinet' ||
      room.id === 'changing1' ||
      room.id === 'changing2' ||
      room.id === 'patient_lockers' ||
      room.id === 'linen_bins' ||
      room.id === 'trash_bins' ||
      room.id === 'endo_cabinets' ||
      room.id === 'med_fridge_desk'
    ) {
      sprite.scale.set(2.1, 0.54, 1);
    } else if (room.id === 'surgery_booking') {
      sprite.scale.set(4.1, 0.88, 1);
    }
    roomLabelsGroup.add(sprite);
    disposables.push(sprite.material, sprite.material.map!);
  });

  // Corridor waiting benches (Counter 10, back-to-back Exam 3-6, Door 2 wall row), Entrance 1/2 & Fire Exit signs
  const { furnitureGroup: corridorFurnitureGroup, signsGroup: corridorSignsGroup } =
    createCorridorFurnishings(palette, maxAniso, roomActorUpdaters);
  scene.add(corridorFurnitureGroup);
  scene.add(corridorSignsGroup);

  // Living diverse clinic patients, wheelchairs, and animated corridor traffic
  const livingActors = createLivingClinicActors(palette);
  scene.add(livingActors.group);

  // Subtle ambient pre-warm on GPU devices
  if (!isSoftwareGl) {
    renderer.compile(scene, camera);
  }

  // Interactive & animation state
  let selectedRoomId: string | null = null;
  let hoveredRoomId: string | null = null;
  let isCameraAnimating = false;
  let wallScaleTarget = 1.0;
  let wallScaleCurrent = 1.0;
  let disposed = false;

  const raycaster = new THREE.Raycaster();
  raycaster.layers.set(1);

  // Render scheduling: continuous real-time animation for living clinic actors + software WebGL pacing
  let frameId = 0;
  let renderBusy = false;
  let renderDirty = false;
  let lastTime = performance.now();
  let elapsedSim = 0;

  function afterDraw(cb: () => void) {
    const gl = renderer.getContext() as WebGL2RenderingContext;
    if (!gl || !gl.fenceSync) {
      frameId = window.setTimeout(cb, 80);
      return;
    }
    const sync = gl.fenceSync(gl.SYNC_GPU_COMMANDS_COMPLETE, 0);
    gl.flush();
    const poll = () => {
      if (disposed) return;
      const state = sync && gl.getSyncParameter(sync, gl.SYNC_STATUS);
      if (state === gl.UNSIGNALED) {
        frameId = window.setTimeout(poll, 5);
      } else {
        if (sync) gl.deleteSync(sync);
        frameId = window.setTimeout(cb, 80);
      }
    };
    frameId = window.setTimeout(poll, 5);
  }

  function updateHighlights() {
    roomHighlightOverlays.forEach((mesh, id) => {
      const mat = mesh.material as THREE.MeshBasicMaterial;
      if (id === selectedRoomId) {
        mat.opacity = 0.34;
      } else if (id === hoveredRoomId) {
        mat.opacity = 0.18;
      } else {
        mat.opacity = 0.0;
      }
    });
  }

  function requestRender() {
    if (disposed || document.hidden) return;
    if (renderBusy) {
      renderDirty = true;
      return;
    }
    renderBusy = true;
    frameId = requestAnimationFrame((now) => {
      if (disposed) return;
      renderDirty = false;
      const dt = Math.min(0.08, Math.max(0.001, (now - lastTime) / 1000));
      lastTime = now;
      elapsedSim += dt;

      // Advance animated patients, wheelchairs, doctors, nurses & staff
      livingActors.update(dt, elapsedSim);
      for (let i = 0; i < roomActorUpdaters.length; i++) {
        roomActorUpdaters[i](dt, elapsedSim);
      }

      let needsMoreFrames = !document.hidden;

      // Smooth camera transition (exponential damping)
      if (isCameraAnimating) {
        const lambda = 6.2;
        camera.position.x = THREE.MathUtils.damp(camera.position.x, _targetCamPos.x, lambda, dt);
        camera.position.y = THREE.MathUtils.damp(camera.position.y, _targetCamPos.y, lambda, dt);
        camera.position.z = THREE.MathUtils.damp(camera.position.z, _targetCamPos.z, lambda, dt);

        controls.target.x = THREE.MathUtils.damp(controls.target.x, _targetControlsLook.x, lambda, dt);
        controls.target.y = THREE.MathUtils.damp(controls.target.y, _targetControlsLook.y, lambda, dt);
        controls.target.z = THREE.MathUtils.damp(controls.target.z, _targetControlsLook.z, lambda, dt);

        if (
          camera.position.distanceToSquared(_targetCamPos) < 0.002 &&
          controls.target.distanceToSquared(_targetControlsLook) < 0.002
        ) {
          camera.position.copy(_targetCamPos);
          controls.target.copy(_targetControlsLook);
          isCameraAnimating = false;
        } else {
          needsMoreFrames = true;
        }
      }

      // Smooth wall cutaway height damping
      if (Math.abs(wallScaleCurrent - wallScaleTarget) > 0.004) {
        wallScaleCurrent = THREE.MathUtils.damp(wallScaleCurrent, wallScaleTarget, 8.5, dt);
        wallsGroup.scale.y = wallScaleCurrent;
        roomLabelsGroup.position.y = (wallScaleCurrent - 1.0) * 1.45;
        corridorSignsGroup.position.y = (wallScaleCurrent - 1.0) * 1.45;
        needsMoreFrames = true;
      } else if (wallScaleCurrent !== wallScaleTarget) {
        wallScaleCurrent = wallScaleTarget;
        wallsGroup.scale.y = wallScaleCurrent;
        roomLabelsGroup.position.y = (wallScaleCurrent - 1.0) * 1.45;
        corridorSignsGroup.position.y = (wallScaleCurrent - 1.0) * 1.45;
      }

      if (controls.update()) {
        needsMoreFrames = true;
      }

      renderer.render(scene, camera);

      const done = () => {
        renderBusy = false;
        if ((renderDirty || needsMoreFrames) && !document.hidden) {
          requestRender();
        }
      };

      if (isSoftwareGl) afterDraw(done);
      else done();
    });
  }

  const onVisibilityChange = () => {
    if (!document.hidden && !disposed) {
      lastTime = performance.now();
      requestRender();
    }
  };
  document.addEventListener('visibilitychange', onVisibilityChange);

  // Cancel scripted camera fly-to immediately when user drags/zooms manually
  const onControlStart = () => {
    isCameraAnimating = false;
  };
  const onControlChange = () => {
    requestRender();
  };
  controls.addEventListener('start', onControlStart);
  controls.addEventListener('change', onControlChange);

  // Pointer picking (distinguish click vs orbit drag)
  let pointerDownPos = { x: 0, y: 0 };
  let lastHoverCheck = 0;

  const updatePointerNdc = (e: PointerEvent) => {
    const rect = renderer.domElement.getBoundingClientRect();
    _mouse.x = ((e.clientX - rect.left) / rect.width) * 2 - 1;
    _mouse.y = -((e.clientY - rect.top) / rect.height) * 2 + 1;
  };

  const onPointerDown = (e: PointerEvent) => {
    pointerDownPos = { x: e.clientX, y: e.clientY };
  };

  const onPointerMove = (e: PointerEvent) => {
    const now = performance.now();
    if (now - lastHoverCheck < 45) return;
    lastHoverCheck = now;

    updatePointerNdc(e);
    raycaster.setFromCamera(_mouse, camera);
    const hits = raycaster.intersectObjects(interactiveProxies, false);
    const hitId = hits.length > 0 ? (hits[0].object.userData.roomId as string) : null;

    if (hitId !== hoveredRoomId) {
      hoveredRoomId = hitId;
      renderer.domElement.style.cursor = hitId ? 'pointer' : 'grab';
      updateHighlights();
      requestRender();
    }
    callbacks.onHoverRoom(hitId ? roomById.get(hitId) ?? null : null, e.clientX, e.clientY);
  };

  const onPointerUp = (e: PointerEvent) => {
    const dist = Math.hypot(e.clientX - pointerDownPos.x, e.clientY - pointerDownPos.y);
    if (dist > 6) return; // Was a camera drag, not a click

    updatePointerNdc(e);
    raycaster.setFromCamera(_mouse, camera);
    const hits = raycaster.intersectObjects(interactiveProxies, false);
    const hitId = hits.length > 0 ? (hits[0].object.userData.roomId as string) : null;
    if (hitId) {
      controller.focusRoom(hitId, true);
    } else if (selectedRoomId !== null) {
      controller.focusRoom(null, false);
    }
  };

  const onPointerLeave = () => {
    if (hoveredRoomId !== null) {
      hoveredRoomId = null;
      updateHighlights();
      requestRender();
    }
    callbacks.onHoverRoom(null, 0, 0);
  };

  renderer.domElement.addEventListener('pointerdown', onPointerDown);
  renderer.domElement.addEventListener('pointermove', onPointerMove);
  renderer.domElement.addEventListener('pointerup', onPointerUp);
  renderer.domElement.addEventListener('pointerleave', onPointerLeave);

  // WebGL context loss safety
  const onContextLost = (e: Event) => {
    e.preventDefault();
    callbacks.onContextLost?.(true);
  };
  const onContextRestored = () => {
    callbacks.onContextLost?.(false);
    requestRender();
  };
  renderer.domElement.addEventListener('webglcontextlost', onContextLost);
  renderer.domElement.addEventListener('webglcontextrestored', onContextRestored);

  // Resize observer
  const handleResize = () => {
    const w = container.clientWidth || window.innerWidth;
    const h = container.clientHeight || window.innerHeight;
    camera.aspect = w / h;
    camera.updateProjectionMatrix();
    renderer.setSize(w, h);
    requestRender();
  };
  window.addEventListener('resize', handleResize);

  const controller: ClinicSceneController = {
    focusRoom(roomId, moveCamera = true) {
      selectedRoomId = roomId;
      updateHighlights();
      const room = roomId ? roomById.get(roomId) ?? null : null;
      callbacks.onSelectRoom(room);

      if (room && moveCamera) {
        const [cx, cz] = room.labelPos ?? [(room.x1 + room.x2) / 2, (room.z1 + room.z2) / 2];
        const [ox, oy, oz] = room.cameraOffset ?? [0, 6.8, 6.0];
        _targetControlsLook.set(cx, 0.4, cz);
        _targetCamPos.set(cx + ox, oy, cz + oz);
        isCameraAnimating = true;
      }
      requestRender();
    },

    setCameraPreset(presetId) {
      const preset = CAMERA_PRESETS.find((p) => p.id === presetId);
      if (!preset) return;
      _targetCamPos.set(...preset.position);
      _targetControlsLook.set(...preset.target);
      isCameraAnimating = true;
      requestRender();
    },

    setCutaway(cutaway) {
      wallScaleTarget = cutaway ? 0.34 : 1.0;
      requestRender();
    },

    setLabelsVisible(visible) {
      roomLabelsGroup.visible = visible;
      requestRender();
    },

    dispose() {
      disposed = true;
      cancelAnimationFrame(frameId);
      window.clearTimeout(frameId);
      window.removeEventListener('resize', handleResize);
      document.removeEventListener('visibilitychange', onVisibilityChange);
      controls.removeEventListener('start', onControlStart);
      controls.removeEventListener('change', onControlChange);
      renderer.domElement.removeEventListener('pointerdown', onPointerDown);
      renderer.domElement.removeEventListener('pointermove', onPointerMove);
      renderer.domElement.removeEventListener('pointerup', onPointerUp);
      renderer.domElement.removeEventListener('pointerleave', onPointerLeave);
      renderer.domElement.removeEventListener('webglcontextlost', onContextLost);
      renderer.domElement.removeEventListener('webglcontextrestored', onContextRestored);
      controls.dispose();
      palette.disposables.forEach((d) => d.dispose());
      disposables.forEach((d) => d.dispose());
      renderer.dispose();
      if (renderer.domElement.parentNode === container) {
        container.removeChild(renderer.domElement);
      }
    },
  };

  // Initial render
  requestRender();
  return controller;
}
