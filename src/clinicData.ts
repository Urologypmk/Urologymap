export type RoomCategory =
  | 'exam'
  | 'diagnostic'
  | 'nursing'
  | 'support'
  | 'restroom'
  | 'circulation';

export interface DoorSpec {
  side: 'north' | 'south' | 'east' | 'west';
  /** Offset along the wall from room center */
  offset: number;
  width?: number;
  double?: boolean;
}

export interface RoomCutout {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
}

export interface RoomDefinition {
  id: string;
  nameTh: string;
  nameEn: string;
  category: RoomCategory;
  categoryLabel: string;
  /** World bounds in meters (X: -19..+19, Z: -11.5..+11.5) */
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  /** Optional rectangular cutout (for L-shaped ห้องหัตถการ around ห้องซักล้าง) */
  cutout?: RoomCutout;
  /** Signature border/trim color matching the floor plan */
  accentColor: string;
  /** Floor base tint */
  floorColor: string;
  /** Whether room has enclosing walls */
  walled: boolean;
  /** Doors cut into walls */
  doors: DoorSpec[];
  /** Custom label position override (world x, z) */
  labelPos?: [number, number];
  /** Short Thai summary of room purpose */
  description: string;
  /** Simulated 3D furniture & medical equipment list */
  equipment: string[];
  /** Optional safety or operational highlight */
  highlightNote?: string;
  /** Camera focus offset [dx, dy, dz] from room center */
  cameraOffset?: [number, number, number];
}

export interface PartitionWallSpec {
  x1: number;
  z1: number;
  x2: number;
  z2: number;
  doorCenter?: [number, number];
  doorWidth?: number;
}

export interface CameraPreset {
  id: string;
  label: string;
  position: [number, number, number];
  target: [number, number, number];
}

export const FLOOR_BOUNDS = {
  x1: -19.0,
  x2: 19.0,
  z1: -11.5,
  z2: 11.5,
  width: 38.0,
  depth: 23.0,
};

export const ROOMS: RoomDefinition[] = [
  {
    id: 'elevator',
    nameTh: 'ลิฟท์',
    nameEn: 'Elevator',
    category: 'circulation',
    categoryLabel: 'สัญจรและทางเข้า',
    x1: -19.0,
    z1: -11.5,
    x2: -15.4,
    z2: -9.8,
    accentColor: '#0284c7',
    floorColor: '#b5c9df',
    walled: true,
    doors: [{ side: 'south', offset: 0, width: 1.5, double: true }],
    description: 'ลิฟท์โดยสารและลิฟท์เตียงผู้ป่วยบริเวณมุมซ้ายบน เชื่อมต่อตรงสู่พื้นที่หน้าห้องตรวจโรค',
    equipment: [
      'ประตูลิฟท์สเตนเลสบานเลื่อนคู่',
      'ป้ายแสดงเลขชั้น LED เหนือประตู',
      'แผงปุ่มกดเรียกลิฟท์',
      'พรมดักฝุ่นหน้าลิฟท์',
    ],
    cameraOffset: [4.5, 6.2, 6.5],
  },
  {
    id: 'bp_station',
    nameTh: 'จุดวัดความดัน',
    nameEn: 'Blood Pressure Check Station',
    category: 'circulation',
    categoryLabel: 'จุดคัดกรองเบื้องต้น',
    x1: -7.8,
    z1: -8.6,
    x2: -4.95,
    z2: -5.0,
    accentColor: '#0284c7',
    floorColor: '#b6cde0',
    walled: false,
    doors: [],
    labelPos: [-6.35, -6.8],
    description: 'จุดวัดความดันโลหิต ชั่งน้ำหนัก และวัดส่วนสูง บริเวณประตูทางเข้าหน้าพื้นที่ห้องตรวจโรค ข้างห้องส่องกล้อง (ด้านขวาคือประตูทางเข้า 1 ด้านซ้ายคือประตู 2 เมื่อหันหลังให้ลิฟท์)',
    equipment: [
      'เครื่องวัดความดันโลหิตอัตโนมัติแบบสอดแขน 2 เครื่อง',
      'โต๊ะวางเครื่องวัดความดันพร้อมเก้าอี้นั่งวัด 2 ที่นั่ง',
      'เครื่องชั่งน้ำหนักพร้อมที่วัดส่วนสูง',
      'ป้ายแสดงจุดบริการวัดความดันโลหิต',
    ],
    cameraOffset: [-4.2, 6.2, 6.2],
  },
  {
    id: 'waiting',
    nameTh: 'พื้นที่หน้าห้องตรวจโรค',
    nameEn: 'Outpatient Waiting Lobby',
    category: 'circulation',
    categoryLabel: 'พื้นที่พักคอย',
    x1: -18.6,
    z1: -9.6,
    x2: -8.0,
    z2: -4.8,
    accentColor: '#475569',
    floorColor: '#c5ced8',
    walled: false,
    doors: [],
    labelPos: [-13.2, -7.4],
    description: 'โถงพักคอยสำหรับผู้ป่วยและญาติบริเวณด้านหน้าห้องตรวจ ใกล้ลิฟท์ จุดวัดความดัน ประตูทางเข้า 1–2 และเคาเตอร์พยาบาล',
    equipment: [
      'เก้าอี้นั่งรอแบบแถวโครงโลหะ',
      'ตู้กดบัตรคิวอัตโนมัติ',
      'จอโทรทัศน์แสดงหมายเลขคิวตรวจ',
      'ต้นไม้ประดับบริเวณโถงทางเข้า',
    ],
    cameraOffset: [0, 9.2, 9.2],
  },
  {
    id: 'endoscopy',
    nameTh: 'ห้องส่องกล้อง',
    nameEn: 'Endoscopy Suite',
    category: 'diagnostic',
    categoryLabel: 'ตรวจวินิจฉัยเฉพาะทาง',
    x1: -4.8,
    z1: -8.6,
    x2: 2.2,
    z2: -4.6,
    accentColor: '#ea8c55',
    floorColor: '#ddc7b7',
    walled: true,
    doors: [
      { side: 'north', offset: 0.4, width: 1.3 },
      { side: 'south', offset: 0.4, width: 1.3 },
    ],
    description: 'ห้องตรวจส่องกล้องทางเดินอาหารและหัตถการส่องกล้องเฉพาะทาง เข้าออกได้ทั้งทางเดินด้านบนและด้านล่าง',
    equipment: [
      'เตียงหัตถการส่องกล้องปรับระดับได้',
      'ชุดหอกล้องเอนโดสโคปพร้อมจอภาพความละเอียดสูง',
      'โคมไฟผ่าตัด LED แบบแขนหมุนเหนือเตียง',
      'รถเข็นเครื่องมือแพทย์และเครื่องดูดเสมหะ',
      'อ่างล้างมือและตู้เก็บอุปกรณ์ปลอดเชื้อ',
    ],
    cameraOffset: [0, 7.2, 6.5],
  },
  {
    id: 'xray',
    nameTh: 'ห้อง X-Ray',
    nameEn: 'Radiology / X-Ray Room',
    category: 'diagnostic',
    categoryLabel: 'ตรวจวินิจฉัยเฉพาะทาง',
    x1: 2.2,
    z1: -8.6,
    x2: 9.2,
    z2: -4.6,
    accentColor: '#6b85c9',
    floorColor: '#c2cfe0',
    walled: true,
    doors: [
      { side: 'north', offset: -0.7, width: 1.3 },
      { side: 'south', offset: -0.2, width: 1.3 },
    ],
    description: 'ห้องถ่ายภาพรังสีวินิจฉัยแบบดิจิทัล พร้อมห้องควบคุมกระจกตะกั่วป้องกันรังสี',
    equipment: [
      'เตียงเอกซเรย์ระบบไฟฟ้าพร้อมถาดรับภาพ',
      'หัวหลอดเอกซเรย์แขวนรางเพดานและป้ายเตือนรังสี',
      'แท่นเอกซเรย์ปอดแบบยืน (Chest Bucky)',
      'ฉากกั้นกระจกตะกั่วและโต๊ะควบคุมการฉายรังสี',
      'ราวแขวนเสื้อตะกั่วป้องกันรังสี',
    ],
    highlightNote: 'ติดตั้งฉากกั้นป้องกันรังสีและระบบควบคุมเฉพาะเจ้าหน้าที่รังสีเทคนิค',
    cameraOffset: [0, 7.2, 6.5],
  },
  {
    id: 'washing',
    nameTh: 'ห้องซักล้าง',
    nameEn: 'Instrument Washing Room',
    category: 'diagnostic',
    categoryLabel: 'สนับสนุนหัตถการ',
    x1: 9.2,
    z1: -8.6,
    x2: 12.8,
    z2: -7.1,
    accentColor: '#6aa84f',
    floorColor: '#bfd4c4',
    walled: true,
    doors: [
      { side: 'north', offset: 0.9, width: 1.0 },
      { side: 'south', offset: 0.0, width: 1.0 },
    ],
    description: 'พื้นที่ล้างทำความสะอาดและฆ่าเชื้อเบื้องต้นสำหรับเครื่องมือหัตถการ ตั้งอยู่ด้านบนซ้ายของห้องหัตถการ',
    equipment: [
      'อ่างล้างเครื่องมือสเตนเลสหลุมคู่พร้อมก๊อกคอยาว',
      'เครื่องล้างเครื่องมือด้วยคลื่นอัลตราโซนิก',
      'ชั้นผึ่งถาดเครื่องมือและตู้เก็บน้ำยาฆ่าเชื้อ',
    ],
    cameraOffset: [0, 5.5, 4.8],
  },
  {
    id: 'procedure',
    nameTh: 'ห้องหัตถการ',
    nameEn: 'Procedure & Treatment Room',
    category: 'diagnostic',
    categoryLabel: 'ตรวจวินิจฉัยเฉพาะทาง',
    x1: 9.2,
    z1: -8.6,
    x2: 16.4,
    z2: -4.6,
    cutout: { x1: 9.2, z1: -8.6, x2: 12.8, z2: -7.1 },
    accentColor: '#b5891b',
    floorColor: '#dbd1b6',
    walled: true,
    doors: [
      { side: 'north', offset: 2.2, width: 1.2 },
      { side: 'south', offset: 0.2, width: 1.3 },
    ],
    labelPos: [13.2, -6.2],
    description: 'ห้องทำแผล ฉีดยา เจาะเลือด และหัตถการขนาดเล็ก เชื่อมต่อโดยตรงกับห้องซักล้างด้านใน',
    equipment: [
      'เตียงหัตถการพร้อมรางม่านกั้นความเป็นส่วนตัว',
      'รถเข็นทำแผลสเตนเลสพร้อมเซ็ตอุปกรณ์ปลอดเชื้อ',
      'เสาน้ำเกลือและเครื่องติดตามสัญญาณชีพ',
      'โคมไฟส่องตรวจและตู้เก็บเวชภัณฑ์',
    ],
    cameraOffset: [0.5, 7.2, 6.5],
  },
  {
    id: 'nurse_station',
    nameTh: 'เคาเตอร์พยาบาล',
    nameEn: 'Central Nurse Counter (Windows 1 & 2)',
    category: 'nursing',
    categoryLabel: 'จุดบริการพยาบาล',
    x1: -16.8,
    z1: -4.6,
    x2: -8.2,
    z2: 3.4,
    cutout: { x1: -16.8, z1: -0.6, x2: -12.8, z2: 3.4 },
    accentColor: '#65a30d',
    floorColor: '#bec8d4',
    walled: true,
    doors: [
      { side: 'west', offset: -2.5, width: 1.2 },
      { side: 'east', offset: -2.5, width: 1.2 },
    ],
    labelPos: [-12.5, -3.7],
    description: 'เคาเตอร์พยาบาลกระจกใส แบ่งเป็น 2 ช่องบริการ ได้แก่ ช่องหมายเลข 1 (ฝั่งขวา/ใกล้ประตูทางเข้า) และช่องหมายเลข 2 (ฝั่งซ้าย)',
    equipment: [
      'ฉากกระจกใสกั้นเคาเตอร์พร้อมช่องยื่นเอกสาร 2 ช่อง',
      'ป้ายหมายเลขช่องบริการ ช่อง 1 และ ช่อง 2',
      'คอมพิวเตอร์ระบบเวชระเบียน 2 ชุดพร้อมเก้าอี้พยาบาล',
      'ทางเชื่อมเข้าห้องหัวหน้า เคาเตอร์ 10 และโต๊ะเคาเตอร์ 13',
    ],
    cameraOffset: [1.5, 7.6, 7.4],
  },
  {
    id: 'side_counter',
    nameTh: 'เคาเตอร์ 10',
    nameEn: 'Counter 10 (Glass Partition)',
    category: 'nursing',
    categoryLabel: 'จุดบริการพยาบาล',
    x1: -10.1,
    z1: -1.0,
    x2: -8.6,
    z2: 3.0,
    accentColor: '#65a30d',
    floorColor: '#c6d9bc',
    walled: false,
    doors: [],
    labelPos: [-9.35, 1.0],
    description: 'เคาเตอร์ 10 แบบกระจกใส ตั้งอยู่แนวตั้งด้านขวาของโซนพยาบาล พร้อมเก้าอี้นั่งคอยด้านหน้าเคาเตอร์สำหรับผู้รับบริการ',
    equipment: [
      'เคาเตอร์บริการโครงสีเขียว-ขาวพร้อมฉากกระจกใสตลอดแนว',
      'ช่องรับ-ส่งเอกสารผ่านกระจกและป้ายเคาเตอร์ 10',
      'ชุดคอมพิวเตอร์เจ้าหน้าที่และเก้าอี้ทำงาน',
      'เก้าอี้นั่งคอยผู้ป่วยด้านหน้าเคาเตอร์ 10',
    ],
    cameraOffset: [4.2, 6.0, 5.2],
  },
  {
    id: 'counter13',
    nameTh: 'โต๊ะเคาเตอร์ 13',
    nameEn: 'Counter 13 Desk (Walkway)',
    category: 'nursing',
    categoryLabel: 'จุดบริการพยาบาล',
    x1: -12.3,
    z1: 1.25,
    x2: -10.35,
    z2: 3.15,
    accentColor: '#65a30d',
    floorColor: '#cce0c4',
    walled: false,
    doors: [],
    labelPos: [-11.32, 2.2],
    description: 'โต๊ะเคาเตอร์ 13 ตั้งอยู่ตรงทางเดินด้านซ้ายข้างเคาเตอร์ 10 สำหรับคัดกรองเอกสารและให้ข้อมูลผู้ป่วย',
    equipment: [
      'โต๊ะเคาเตอร์ 13 พร้อมป้ายหมายเลขประจำโต๊ะ',
      'เครื่องคอมพิวเตอร์และถาดวางแฟ้มเอกสาร',
      'เก้าอี้เจ้าหน้าที่และเก้าอี้ผู้ติดต่อ',
    ],
    cameraOffset: [1.5, 5.6, 5.4],
  },
  {
    id: 'head_room',
    nameTh: 'ห้องหัวหน้า',
    nameEn: 'Head Nurse Office',
    category: 'nursing',
    categoryLabel: 'บริหารและธุรการ',
    x1: -16.8,
    z1: -0.6,
    x2: -12.8,
    z2: 3.4,
    accentColor: '#eab308',
    floorColor: '#dfd4b0',
    walled: true,
    doors: [{ side: 'east', offset: -0.9, width: 1.1 }],
    description: 'ห้องทำงานหัวหน้าพยาบาลและผู้ควบคุมแผนกตรวจโรค เชื่อมต่อประตูเข้าสู่โซนเคาเตอร์พยาบาล',
    equipment: [
      'โต๊ะทำงานผู้บริหารพร้อมคอมพิวเตอร์และโคมไฟ',
      'เก้าอี้สำนักงานและเก้าอี้รับรอง 2 ตัว',
      'ตู้เอกสารบานกระจกและบอร์ดตารางเวรแพทย์-พยาบาล',
    ],
    cameraOffset: [-2.0, 6.5, 6.0],
  },
  {
    id: 'exam9',
    nameTh: 'ห้องตรวจ 9',
    nameEn: 'Examination Room 9',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: -3.8,
    z1: -2.3,
    x2: 0.6,
    z2: 1.6,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [
      { side: 'north', offset: 0.4, width: 1.1 },
      { side: 'south', offset: 0.8, width: 1.1 },
    ],
    description: 'ห้องตรวจโรคแถวกลางฝั่งซ้าย พร้อมจุดติดตั้งถังดับเพลิงประจำโซนตามแผนผังความปลอดภัย',
    equipment: [
      'โต๊ะแพทย์พร้อมจอเวชระเบียนและชุดเก้าอี้ผู้ป่วย',
      'เตียงตรวจโรคพร้อมบันไดขึ้นเตียงและม่านกั้น',
      'อ่างล้างมือและเครื่องวัดความดันติดผนัง',
      'ถังดับเพลิงสีแดงติดตั้งพร้อมป้ายสัญลักษณ์ (จุดสำคัญตามแผนที่)',
    ],
    highlightNote: 'จุดติดตั้งถังดับเพลิงประจำพื้นที่ (แสดงสัญลักษณ์ถังดับเพลิงบนแผนผัง)',
    cameraOffset: [0, 6.2, 5.5],
  },
  {
    id: 'exam8',
    nameTh: 'ห้องตรวจ 8',
    nameEn: 'Examination Room 8',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: 0.6,
    z1: -2.3,
    x2: 4.9,
    z2: 1.6,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [
      { side: 'north', offset: 0.5, width: 1.1 },
      { side: 'south', offset: 0.8, width: 1.1 },
    ],
    description: 'ห้องตรวจโรคแถวกลาง เข้าออกได้ 2 ทาง เชื่อมต่อระหว่างโซนตรวจพิเศษและโถงกลาง',
    equipment: [
      'โต๊ะตรวจแพทย์ คอมพิวเตอร์ และหูฟังแพทย์',
      'เตียงตรวจร่างกายพร้อมม่านกั้นและบันไดเหยียบ',
      'รถเข็นอุปกรณ์ตรวจและอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.5],
  },
  {
    id: 'exam7',
    nameTh: 'ห้องตรวจ 7',
    nameEn: 'Examination Room 7',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: 4.9,
    z1: -2.3,
    x2: 8.5,
    z2: 1.6,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [
      { side: 'north', offset: 0.2, width: 1.1 },
      { side: 'south', offset: -0.3, width: 1.1 },
    ],
    description: 'ห้องตรวจโรคขนาดกะทัดรัดแถวกลาง ใกล้ห้อง 11 นัดผ่าตัด/อัลตราซาวด์ และห้องเอกซเรย์',
    equipment: [
      'โต๊ะแพทย์พร้อมคอมพิวเตอร์และเก้าอี้ซักประวัติ',
      'เตียงตรวจโรคพร้อมโคมไฟส่องตรวจ',
      'อ่างล้างมือและชุดตรวจหู-ตาติดผนัง',
    ],
    cameraOffset: [0, 6.2, 5.5],
  },
  {
    id: 'surgery_booking',
    nameTh: 'ห้อง 11 นัดผ่าตัด/อัลตราซาวด์',
    nameEn: 'Room 11 Surgery Scheduling & Ultrasound',
    category: 'exam',
    categoryLabel: 'นัดผ่าตัดและตรวจอัลตราซาวด์',
    x1: 8.5,
    z1: -2.3,
    x2: 13.0,
    z2: 1.6,
    accentColor: '#0f766e',
    floorColor: '#c6d1dc',
    walled: true,
    doors: [
      { side: 'north', offset: 0.2, width: 1.1 },
      { side: 'south', offset: -0.7, width: 1.1 },
    ],
    description: 'ห้อง 11 ให้คำปรึกษานัดผ่าตัด เตรียมเอกสารยินยอม พร้อมบริการตรวจอัลตราซาวด์วินิจฉัยภายในห้องเดียวกัน',
    equipment: [
      'เครื่องตรวจอัลตราซาวด์พร้อมจอมอนิเตอร์และหัวตรวจ',
      'เตียงตรวจอัลตราซาวนด์ปรับระดับได้',
      'โต๊ะให้คำปรึกษานัดผ่าตัดพร้อมจอภาพและบอร์ดตารางนัด',
      'ตู้เก็บแฟ้มเอกสารยินยอมและอุปกรณ์เจลอัลตราซาวด์',
    ],
    cameraOffset: [0, 6.2, 5.5],
  },
  {
    id: 'patient_restroom',
    nameTh: 'ห้องน้ำผู้ป่วย',
    nameEn: 'Patient Restroom',
    category: 'restroom',
    categoryLabel: 'ห้องน้ำและสุขาภิบาล',
    x1: 13.0,
    z1: -2.3,
    x2: 16.4,
    z2: 1.6,
    accentColor: '#0ea5e9',
    floorColor: '#b3cde0',
    walled: true,
    doors: [{ side: 'north', offset: 0.0, width: 1.1 }],
    description: 'ห้องน้ำสำหรับผู้ป่วยออกแบบรองรับความปลอดภัย มีราวจับพยุงตัวและอ่างล้างมือ',
    equipment: [
      'โถสุขภัณฑ์พร้อมราวจับสเตนเลสสำหรับผู้ป่วย',
      'อ่างล้างมือ กระจกเงา และที่กดสบู่เหลว',
      'พื้นกระเบื้องกันลื่นและสายดึงเรียกฉุกเฉิน',
    ],
    cameraOffset: [1.5, 6.2, 5.5],
  },
  {
    id: 'fire_exit',
    nameTh: 'บันไดหนีไฟ',
    nameEn: 'Emergency Fire Exit',
    category: 'circulation',
    categoryLabel: 'เส้นทางหนีไฟฉุกเฉิน',
    x1: -19.5,
    z1: 10.1,
    x2: -16.8,
    z2: 11.8,
    accentColor: '#eab308',
    floorColor: '#dfd295',
    walled: true,
    doors: [{ side: 'north', offset: 0, width: 1.3 }],
    description: 'ทางออกบันไดหนีไฟหลักบริเวณมุมซ้ายล่างของแผนกห้องตรวจโรค',
    equipment: [
      'ประตูหนีไฟกันไฟสีแดงพร้อมคานผลักฉุกเฉิน',
      'ป้ายไฟทางออกฉุกเฉินสีเขียว (EXIT)',
      'ขั้นบันไดคอนกรีตพร้อมแถบกันลื่นสีเหลืองและราวจับเหล็ก',
    ],
    highlightNote: 'ทางออกฉุกเฉินประจำชั้น บริเวณมุมซ้ายล่าง',
    cameraOffset: [-2.0, 6.2, 5.8],
  },
  {
    id: 'exam1',
    nameTh: 'ห้องตรวจ 1',
    nameEn: 'Examination Room 1',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: -16.8,
    z1: 7.3,
    x2: -12.4,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: 1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 1 ใกล้บันไดหนีไฟและทางเดินฝั่งซ้าย',
    equipment: [
      'โต๊ะแพทย์พร้อมจอเวชระเบียนและเก้าอี้ผู้ป่วย',
      'เตียงตรวจโรคพร้อมม่านกั้นและบันไดขึ้นเตียง',
      'แผงตรวจวัดสายตาติดผนังและอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'exam2',
    nameTh: 'ห้องตรวจ 2',
    nameEn: 'Examination Room 2',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: -12.4,
    z1: 7.3,
    x2: -8.0,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: 1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 2 สำหรับตรวจวินิจฉัยอายุรกรรมและโรคทั่วไป',
    equipment: [
      'โต๊ะแพทย์พร้อมคอมพิวเตอร์และเก้าอี้รับรอง',
      'เตียงตรวจร่างกายพร้อมม่านกั้น',
      'เครื่องชั่งน้ำหนักและอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'exam3',
    nameTh: 'ห้องตรวจ 3',
    nameEn: 'Examination Room 3',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: -8.0,
    z1: 7.3,
    x2: -3.6,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: -1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 3 ตั้งอยู่ตรงข้ามทางเดินหลักจากเคาเตอร์พยาบาล พร้อมแถวเก้าอี้นั่งรอหน้าห้องตรวจ',
    equipment: [
      'โต๊ะแพทย์พร้อมจอภาพและเก้าอี้ผู้ป่วย-ญาติ',
      'เตียงตรวจโรคพร้อมบันไดเหยียบและม่านกั้น',
      'รถเข็นเครื่องมือแพทย์และอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'exam4',
    nameTh: 'ห้องตรวจ 4',
    nameEn: 'Examination Room 4',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: -3.6,
    z1: 7.3,
    x2: 0.8,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: 1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 4 พร้อมเครื่องตรวจคลื่นไฟฟ้าหัวใจแบบเคลื่อนที่',
    equipment: [
      'โต๊ะตรวจแพทย์ คอมพิวเตอร์ และเก้าอี้ผู้ป่วย',
      'เตียงตรวจโรคพร้อมม่านกั้น',
      'รถเข็นเครื่องตรวจคลื่นไฟฟ้าหัวใจ (ECG) และอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'exam5',
    nameTh: 'ห้องตรวจ 5',
    nameEn: 'Examination Room 5',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: 0.8,
    z1: 7.3,
    x2: 5.2,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: -1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 5 สำหรับตรวจติดตามอาการและให้คำปรึกษา',
    equipment: [
      'โต๊ะแพทย์พร้อมจอเวชระเบียนและชุดเก้าอี้',
      'เตียงตรวจโรคพร้อมบันไดขึ้นเตียงและม่านกั้น',
      'ตู้เวชภัณฑ์ขนาดเล็กและอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'exam6',
    nameTh: 'ห้องตรวจ 6',
    nameEn: 'Examination Room 6',
    category: 'exam',
    categoryLabel: 'ห้องตรวจโรค',
    x1: 5.2,
    z1: 7.3,
    x2: 9.6,
    z2: 11.5,
    accentColor: '#64748b',
    floorColor: '#ced6de',
    walled: true,
    doors: [{ side: 'north', offset: -1.1, width: 1.1 }],
    description: 'ห้องตรวจโรคแถวล่างห้องที่ 6 ใกล้โซนเจ้าหน้าที่และห้องตรวจพิเศษ พร้อมเครื่องอัลตราซาวนด์',
    equipment: [
      'โต๊ะตรวจแพทย์ คอมพิวเตอร์ และเก้าอี้ผู้ป่วย',
      'เตียงตรวจโรคพร้อมม่านกั้น',
      'เครื่องตรวจอัลตราซาวนด์เคลื่อนที่และอ่างล้างมือ',
    ],
    cameraOffset: [0, 6.2, 5.6],
  },
  {
    id: 'dining',
    nameTh: 'ห้องอาหาร',
    nameEn: 'Staff Dining & Pantry',
    category: 'support',
    categoryLabel: 'สวัสดิการเจ้าหน้าที่',
    x1: 9.6,
    z1: 9.1,
    x2: 14.7,
    z2: 11.5,
    accentColor: '#7e22ce',
    floorColor: '#cfc3dc',
    walled: true,
    doors: [{ side: 'north', offset: -1.65, width: 1.0 }],
    description: 'ห้องพักรับประทานอาหารและเตรียมเครื่องดื่มสำหรับแพทย์และพยาบาล',
    equipment: [
      'โต๊ะรับประทานอาหารพร้อมเก้าอี้ 4 ที่นั่ง',
      'เคาเตอร์ครัวพร้อมไมโครเวฟและกาน้ำร้อน',
      'ตู้เย็นสองประตูและอ่างล้างจาน',
    ],
    cameraOffset: [0, 6.0, 5.5],
  },
  {
    id: 'staff_restroom',
    nameTh: 'ห้องน้ำเจ้าหน้าที่',
    nameEn: 'Staff Restroom',
    category: 'restroom',
    categoryLabel: 'ห้องน้ำและสุขาภิบาล',
    x1: 11.4,
    z1: 4.5,
    x2: 14.7,
    z2: 9.1,
    accentColor: '#0ea5e9',
    floorColor: '#b3cde0',
    walled: true,
    doors: [{ side: 'north', offset: 0.0, width: 1.1 }],
    description: 'ห้องน้ำแยกเฉพาะสำหรับบุคลากรทางการแพทย์ ตั้งอยู่ติดกับห้องคลังและห้องอาหาร',
    equipment: [
      'ห้องสุขาแยก 2 ห้องพร้อมฉากกั้น',
      'อ่างล้างมือคู่พร้อมกระจกเงาขนาดใหญ่',
      'เครื่องจ่ายสบู่เหลวและกล่องกระดาษเช็ดมือ',
    ],
    cameraOffset: [0.5, 6.4, 5.5],
  },
  {
    id: 'storage',
    nameTh: 'ห้องคลัง',
    nameEn: 'Medical Supply Storage',
    category: 'support',
    categoryLabel: 'คลังเวชภัณฑ์',
    x1: 14.7,
    z1: 4.5,
    x2: 19.0,
    z2: 11.5,
    accentColor: '#16a34a',
    floorColor: '#bcd4c2',
    walled: true,
    doors: [{ side: 'north', offset: 0.0, width: 1.3 }],
    description: 'ห้องคลังเก็บเวชภัณฑ์ วัสดุสิ้นเปลืองทางการแพทย์ และอุปกรณ์สำรองบริเวณมุมขวาล่าง',
    equipment: [
      'ชั้นวางเหล็กหลายชั้นพร้อมกล่องเวชภัณฑ์และลังน้ำเกลือ',
      'กล่องพลาสติกแยกหมวดหมู่อุปกรณ์ปลอดเชื้อ',
      'รถเข็นลำเลียงสเตนเลสและบันไดพับ',
    ],
    cameraOffset: [2.0, 7.6, 6.8],
  },
];

/** Corridor partition walls with double doors shown in the original floor plan */
export const CORRIDOR_PARTITIONS: PartitionWallSpec[] = [
  // Top vertical glass/door partition between Waiting Lobby and Top Corridor
  { x1: -4.8, z1: -11.5, x2: -4.8, z2: -8.6, doorCenter: [-4.8, -10.05], doorWidth: 1.6 },
  // Horizontal partition between Nurse Station top-right and Endoscopy bottom-left
  { x1: -8.2, z1: -4.6, x2: -4.8, z2: -4.6, doorCenter: [-6.5, -4.6], doorWidth: 1.6 },
  // Left vertical partition below Head Room leading toward Exam 1
  { x1: -16.8, z1: 3.4, x2: -16.8, z2: 7.3, doorCenter: [-16.8, 5.35], doorWidth: 1.5 },
];

export const CAMERA_PRESETS: CameraPreset[] = [
  {
    id: 'overview',
    label: 'ภาพรวม 3 มิติ',
    position: [0, 27, 24],
    target: [0, 0, 0.5],
  },
  {
    id: 'topdown',
    label: 'มุมบน 2D',
    position: [0, 38, 0.01],
    target: [0, 0, 0],
  },
  {
    id: 'diagnostics',
    label: 'โซนตรวจพิเศษ',
    position: [6, 12.5, 5.5],
    target: [5.5, 0.5, -6.5],
  },
  {
    id: 'nursing',
    label: 'เคาเตอร์พยาบาล / 10 / 13',
    position: [-8, 10.5, 9.5],
    target: [-12.0, 0.6, -1.2],
  },
  {
    id: 'bp_lobby',
    label: 'จุดวัดความดัน / โถงหน้า',
    position: [-10.5, 10.5, 1.8],
    target: [-7.5, 0.5, -7.0],
  },
  {
    id: 'exam_wing',
    label: 'ห้องตรวจ 1–9',
    position: [-2, 15, 20],
    target: [-2, 0.5, 5.0],
  },
];
