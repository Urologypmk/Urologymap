import { useEffect, useMemo, useRef, useState } from 'react';
import {
  ChevronDown,
  ChevronUp,
  Download,
  Layers,
  Map as MapIcon,
  Tag,
  X,
} from 'lucide-react';
import { CAMERA_PRESETS, ROOMS, type RoomDefinition } from './clinicData';
import { createClinicScene, type ClinicSceneController } from './clinicScene';
import { downloadStandaloneHtml } from './exportSingleHtml';

const CATEGORY_ORDER: { key: RoomDefinition['category']; label: string }[] = [
  { key: 'exam', label: 'ห้องตรวจโรคและนัดผ่าตัด' },
  { key: 'diagnostic', label: 'ห้องตรวจพิเศษและหัตถการ' },
  { key: 'nursing', label: 'โซนพยาบาลและบริหาร' },
  { key: 'circulation', label: 'โถงพักคอย ลิฟท์ และทางหนีไฟ' },
  { key: 'restroom', label: 'ห้องน้ำ' },
  { key: 'support', label: 'ห้องอาหารและห้องคลัง' },
];

export default function App() {
  const canvasMountRef = useRef<HTMLDivElement | null>(null);
  const controllerRef = useRef<ClinicSceneController | null>(null);

  const [selectedRoom, setSelectedRoom] = useState<RoomDefinition | null>(null);
  const [hoverInfo, setHoverInfo] = useState<{
    room: RoomDefinition;
    x: number;
    y: number;
  } | null>(null);
  const [activePreset, setActivePreset] = useState<string>('overview');
  const [cutaway, setCutaway] = useState<boolean>(false);
  const [labelsVisible, setLabelsVisible] = useState<boolean>(true);
  const [dockCollapsed, setDockCollapsed] = useState<boolean>(false);
  const [showRefMap, setShowRefMap] = useState<boolean>(false);
  const [contextLost, setContextLost] = useState<boolean>(false);

  const groupedRooms = useMemo(() => {
    return CATEGORY_ORDER.map((group) => ({
      ...group,
      items: ROOMS.filter((r) => r.category === group.key),
    }));
  }, []);

  useEffect(() => {
    const container = canvasMountRef.current;
    if (!container) return;

    const controller = createClinicScene(container, {
      onSelectRoom: (room) => {
        setSelectedRoom(room);
        if (room) {
          setActivePreset('');
          setDockCollapsed(false);
        }
      },
      onHoverRoom: (room, x, y) => {
        if (room) {
          setHoverInfo({ room, x, y });
        } else {
          setHoverInfo(null);
        }
      },
      onContextLost: (lost) => {
        setContextLost(lost);
      },
    });
    controllerRef.current = controller;

    return () => {
      controller.dispose();
      controllerRef.current = null;
    };
  }, []);

  // Keyboard shortcut: H to toggle HUD dock, Escape to close modal or deselect room
  useEffect(() => {
    const onKeyDown = (e: KeyboardEvent) => {
      if (e.target instanceof HTMLInputElement || e.target instanceof HTMLSelectElement) {
        return;
      }
      if (e.key === 'h' || e.key === 'H') {
        setDockCollapsed((prev) => !prev);
      } else if (e.key === 'Escape') {
        if (showRefMap) {
          setShowRefMap(false);
        } else if (selectedRoom) {
          controllerRef.current?.focusRoom(null, false);
        }
      }
    };
    window.addEventListener('keydown', onKeyDown);
    return () => window.removeEventListener('keydown', onKeyDown);
  }, [showRefMap, selectedRoom]);

  const handlePresetClick = (presetId: string) => {
    setActivePreset(presetId);
    controllerRef.current?.setCameraPreset(presetId);
  };

  const handleRoomSelectChange = (roomId: string) => {
    if (!roomId) {
      controllerRef.current?.focusRoom(null, false);
      return;
    }
    setActivePreset('');
    controllerRef.current?.focusRoom(roomId, true);
  };

  const handleToggleCutaway = () => {
    const next = !cutaway;
    setCutaway(next);
    controllerRef.current?.setCutaway(next);
  };

  const handleToggleLabels = () => {
    const next = !labelsVisible;
    setLabelsVisible(next);
    controllerRef.current?.setLabelsVisible(next);
  };

  return (
    <div className="relative h-screen w-screen overflow-hidden bg-[#c8d2de] select-none">
      {/* Isolated WebGL Viewport Container */}
      <div
        ref={canvasMountRef}
        className="fixed inset-0 h-full w-full"
        aria-label="แผนที่ห้องตรวจโรค 3 มิติแบบโต้ตอบได้"
      />

      {/* WebGL Context Lost Fallback */}
      {contextLost && (
        <div className="fixed inset-0 z-50 flex items-center justify-center bg-[#c8d2de] p-6">
          <div className="max-w-md rounded-xl border border-slate-300 bg-white p-6 text-center shadow-lg">
            <h2 className="text-lg font-bold text-slate-900">
              การแสดงผล 3 มิติหยุดชั่วคราว
            </h2>
            <p className="mt-2 text-sm text-slate-600">
              กรุณารีเฟรชหน้าเว็บหรือตรวจสอบการเปิดใช้งาน WebGL บนเบราว์เซอร์ของคุณ
            </p>
          </div>
        </div>
      )}

      {/* Minimal Top-Left Title Badge (Zero viewport occlusion, no backdrop-filter) */}
      <header className="pointer-events-auto fixed top-4 left-4 z-20 max-w-[min(540px,calc(100vw-32px))] rounded-xl border border-slate-300/90 bg-white/95 px-4 py-2.5 shadow-sm">
        <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
          <h1 className="text-[15px] font-bold tracking-tight text-slate-900">
            แผนผังห้องตรวจโรคศัลยกรรมทางเดินปัสสาวะ
          </h1>
          <span className="text-xs font-medium text-slate-500 whitespace-nowrap tabular-nums">
            {ROOMS.length} โซน · Three.js
          </span>
        </div>
        <p className="mt-0.5 text-xs text-slate-600">
          คลิกที่ห้องเพื่อดูรายละเอียดและอุปกรณ์ภายใน · ลากเพื่อหมุน · เลื่อนล้อเมาส์เพื่อซูม
        </p>
      </header>

      {/* Lightweight Cursor Hover Tooltip */}
      {hoverInfo && !showRefMap && (
        <div
          className="pointer-events-none fixed z-30 rounded-lg border border-slate-700 bg-slate-900/95 px-2.5 py-1.5 text-xs text-slate-50 shadow-md whitespace-nowrap"
          style={{
            transform: `translate3d(${Math.min(hoverInfo.x + 14, window.innerWidth - 220)}px, ${Math.max(hoverInfo.y - 38, 12)}px, 0)`,
          }}
        >
          <span className="font-semibold">{hoverInfo.room.nameTh}</span>
          <span className="mx-1.5 text-slate-400" aria-hidden="true">
            ·
          </span>
          <span className="text-slate-300">{hoverInfo.room.categoryLabel}</span>
        </div>
      )}

      {/* Collapsible Unified Bottom Control Dock */}
      <div
        className="pointer-events-none fixed bottom-4 left-1/2 z-20 w-[min(1060px,95vw)] transition-transform duration-300 ease-out"
        style={{
          transform: dockCollapsed
            ? 'translate(-50%, calc(100% - 34px))'
            : 'translate(-50%, 0)',
        }}
      >
        {/* Collapse / Expand Handle */}
        <div className="mb-1.5 flex justify-center">
          <button
            type="button"
            onClick={() => setDockCollapsed((v) => !v)}
            className="pointer-events-auto inline-flex items-center gap-1.5 rounded-full border border-slate-300/90 bg-white/95 px-3.5 py-1 text-xs font-semibold text-slate-700 shadow-sm transition-colors hover:bg-slate-100 focus-visible:outline-2 focus-visible:outline-offset-2 focus-visible:outline-slate-900"
          >
            {dockCollapsed ? (
              <>
                <ChevronUp className="h-3.5 w-3.5" />
                <span>แสดงแผงควบคุม</span>
              </>
            ) : (
              <>
                <ChevronDown className="h-3.5 w-3.5" />
                <span>ซ่อนแผงควบคุม</span>
              </>
            )}
          </button>
        </div>

        {/* Main Dock Panel */}
        <div className="pointer-events-auto rounded-2xl border border-slate-300/90 bg-white/96 px-4 py-3 shadow-xl">
          {/* Contextual Room Inspector Strip (appears inside bottom dock when a room is selected) */}
          {selectedRoom && (
            <div className="mb-3 border-b border-slate-200 pb-3">
              <div className="flex items-start justify-between gap-4">
                <div className="min-w-0">
                  <div className="flex flex-wrap items-baseline gap-x-2.5 gap-y-0.5">
                    <span
                      className="inline-block h-2.5 w-2.5 shrink-0 rounded-xs"
                      style={{ backgroundColor: selectedRoom.accentColor }}
                      aria-hidden="true"
                    />
                    <h2 className="text-base font-bold text-slate-900">
                      {selectedRoom.nameTh}
                    </h2>
                    <span className="text-xs font-medium text-slate-500">
                      {selectedRoom.nameEn}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="text-xs text-slate-600">
                      {selectedRoom.categoryLabel}
                    </span>
                    <span className="text-xs text-slate-400" aria-hidden="true">
                      ·
                    </span>
                    <span className="font-mono text-xs text-slate-500 tabular-nums">
                      {(selectedRoom.x2 - selectedRoom.x1).toFixed(1)} ×{' '}
                      {(selectedRoom.z2 - selectedRoom.z1).toFixed(1)} ม.
                    </span>
                  </div>
                  <p className="mt-1 text-xs leading-relaxed text-slate-700">
                    {selectedRoom.description}
                  </p>
                </div>
                <button
                  type="button"
                  onClick={() => controllerRef.current?.focusRoom(null, false)}
                  className="shrink-0 rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-500 transition-colors hover:bg-slate-100 hover:text-slate-900"
                  aria-label="ปิดรายละเอียดห้อง"
                >
                  <X className="h-4 w-4" />
                </button>
              </div>

              <div className="mt-2 flex flex-wrap items-center gap-x-4 gap-y-1 text-xs text-slate-600">
                <span className="font-semibold text-slate-800">
                  อุปกรณ์จำลองภายใน:
                </span>
                {selectedRoom.equipment.map((item, idx) => (
                  <span key={item} className="inline-flex items-center gap-1.5">
                    {idx > 0 && (
                      <span className="text-slate-300" aria-hidden="true">
                        /
                      </span>
                    )}
                    <span>{item}</span>
                  </span>
                ))}
              </div>

              {selectedRoom.highlightNote && (
                <p className="mt-1.5 text-xs font-semibold text-red-700">
                  หมายเหตุความปลอดภัย: {selectedRoom.highlightNote}
                </p>
              )}
            </div>
          )}

          {/* Controls Row */}
          <div className="flex flex-wrap items-center justify-between gap-2.5">
            {/* Camera View Presets */}
            <div
              className="dock-scroll flex items-center gap-1 overflow-x-auto rounded-lg bg-slate-100 p-1"
              role="group"
              aria-label="มุมมองกล้อง"
            >
              {CAMERA_PRESETS.map((preset) => {
                const isActive = activePreset === preset.id;
                return (
                  <button
                    key={preset.id}
                    type="button"
                    onClick={() => handlePresetClick(preset.id)}
                    className={`rounded-md px-2.5 py-1.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                      isActive
                        ? 'bg-slate-900 text-white shadow-xs'
                        : 'text-slate-700 hover:bg-white hover:text-slate-900'
                    }`}
                  >
                    {preset.label}
                  </button>
                );
              })}
            </div>

            {/* Room Selector & View Toggles */}
            <div className="flex flex-wrap items-center gap-1.5">
              <select
                aria-label="เลือกห้องตรวจหรือโซน"
                value={selectedRoom?.id ?? ''}
                onChange={(e) => handleRoomSelectChange(e.target.value)}
                className="h-8 max-w-[190px] rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-medium text-slate-800 focus:border-slate-900 focus:outline-none"
              >
                <option value="">เลือกห้องตรวจ ({ROOMS.length} โซน)...</option>
                {groupedRooms.map((group) => (
                  <optgroup key={group.key} label={group.label}>
                    {group.items.map((room) => (
                      <option key={room.id} value={room.id}>
                        {room.nameTh}
                      </option>
                    ))}
                  </optgroup>
                ))}
              </select>

              <button
                type="button"
                onClick={handleToggleCutaway}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  cutaway
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Layers className="h-3.5 w-3.5" />
                <span>{cutaway ? 'ผนังสูงปกติ' : 'ตัดผนังต่ำ'}</span>
              </button>

              <button
                type="button"
                onClick={handleToggleLabels}
                className={`inline-flex h-8 items-center gap-1.5 rounded-lg border px-2.5 text-xs font-semibold whitespace-nowrap shrink-0 transition-colors ${
                  labelsVisible
                    ? 'border-slate-900 bg-slate-900 text-white'
                    : 'border-slate-300 bg-white text-slate-700 hover:bg-slate-100'
                }`}
              >
                <Tag className="h-3.5 w-3.5" />
                <span>ป้ายชื่อห้อง</span>
              </button>

              <button
                type="button"
                onClick={() => setShowRefMap(true)}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-slate-300 bg-white px-2.5 text-xs font-semibold text-slate-700 whitespace-nowrap shrink-0 transition-colors hover:bg-slate-100"
              >
                <MapIcon className="h-3.5 w-3.5" />
                <span>แผนที่ต้นฉบับ</span>
              </button>

              <button
                type="button"
                onClick={downloadStandaloneHtml}
                className="inline-flex h-8 items-center gap-1.5 rounded-lg border border-sky-700 bg-sky-700 px-3 text-xs font-semibold text-white whitespace-nowrap shrink-0 transition-colors hover:bg-sky-800"
                title="ดาวน์โหลดไฟล์ HTML เดี่ยวแบบเปิดใช้งานได้ทันที"
              >
                <Download className="h-3.5 w-3.5" />
                <span>ดาวน์โหลด HTML เดี่ยว</span>
              </button>
            </div>
          </div>
        </div>
      </div>

      {/* 2D Original Reference Floor Plan Lightbox (Closed by default) */}
      {showRefMap && (
        <div
          className="fixed inset-0 z-40 flex items-center justify-center bg-slate-950/75 p-4"
          onClick={() => setShowRefMap(false)}
          role="dialog"
          aria-modal="true"
          aria-label="ภาพแผนที่ห้องตรวจโรคต้นฉบับ"
        >
          <div
            className="relative max-h-[90vh] max-w-4xl overflow-hidden rounded-2xl border border-slate-300 bg-white p-4 shadow-2xl"
            onClick={(e) => e.stopPropagation()}
          >
            <div className="mb-3 flex items-center justify-between gap-4">
              <div>
                <h2 className="text-sm font-bold text-slate-900">
                  ภาพแผนผังห้องตรวจโรคต้นฉบับ (อ้างอิงตำแหน่ง)
                </h2>
                <p className="text-xs text-slate-500">
                  ตำแหน่งห้อง ประตูทางเข้า เคาเตอร์พยาบาล เก้าอี้นั่งคอย และป้ายทางหนีไฟจำลองอ้างอิงจากแผนผังนี้
                </p>
              </div>
              <button
                type="button"
                onClick={() => setShowRefMap(false)}
                className="rounded-lg border border-slate-200 bg-slate-50 p-1.5 text-slate-600 hover:bg-slate-100 hover:text-slate-900"
                aria-label="ปิดหน้าต่างแผนที่ต้นฉบับ"
              >
                <X className="h-4 w-4" />
              </button>
            </div>
            <div className="overflow-auto rounded-xl border border-slate-200 bg-slate-50">
              <img
                src="/assets/aistudio/S__44802050_91468ea8.jpg"
                alt="แผนที่ผังห้องตรวจโรคต้นฉบับ"
                referrerPolicy="no-referrer"
                className="max-h-[74vh] w-full object-contain"
              />
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
