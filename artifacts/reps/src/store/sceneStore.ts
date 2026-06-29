import { create } from 'zustand';

export interface PartMaterial {
  color: string;
  metallic: number;
  roughness: number;
  clearCoat: number;
  clearCoatRoughness: number;
  opacity: number;
  transmission: number;
  emissive: string;
  emissiveIntensity: number;
  wireframe: boolean;
}

export interface ScenePart {
  id: string;
  name: string;
  group: string;
  type: 'body' | 'glass' | 'wheel' | 'rim' | 'light' | 'interior' | 'trim' | 'exhaust';
  visible: boolean;
  locked: boolean;
  position: [number, number, number];
  rotation: [number, number, number];
  scale: [number, number, number];
  material: PartMaterial;
}

export type ActiveTool = 'select' | 'move' | 'rotate' | 'scale' | 'measure' | 'mirror';
export type ShadingMode = 'wireframe' | 'solid' | 'material' | 'rendered';
export type CameraType = 'perspective' | 'orthographic';
export type WorkspaceId =
  | 'Layout' | 'Modeling' | 'Sculpting' | 'Materials'
  | 'Lighting' | 'Rendering' | 'Animation' | 'AI Generate' | 'AI Refine' | 'Simulation';

const DEFAULT_BODY_MAT: PartMaterial = {
  color: '#C0392B', metallic: 0.1, roughness: 0.15, clearCoat: 0.95,
  clearCoatRoughness: 0.05, opacity: 1, transmission: 0,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};
const DEFAULT_GLASS_MAT: PartMaterial = {
  color: '#88aacc', metallic: 0, roughness: 0.05, clearCoat: 1,
  clearCoatRoughness: 0, opacity: 0.25, transmission: 0.95,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};
const DEFAULT_RUBBER_MAT: PartMaterial = {
  color: '#1a1a1a', metallic: 0, roughness: 0.9, clearCoat: 0,
  clearCoatRoughness: 0, opacity: 1, transmission: 0,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};
const DEFAULT_CHROME_MAT: PartMaterial = {
  color: '#d0d0d0', metallic: 1.0, roughness: 0.05, clearCoat: 0,
  clearCoatRoughness: 0, opacity: 1, transmission: 0,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};
const DEFAULT_LIGHT_MAT: PartMaterial = {
  color: '#ffffff', metallic: 0, roughness: 0.1, clearCoat: 0,
  clearCoatRoughness: 0, opacity: 0.9, transmission: 0.5,
  emissive: '#ffeeaa', emissiveIntensity: 0.3, wireframe: false,
};
const DEFAULT_TAILLIGHT_MAT: PartMaterial = {
  color: '#ff1111', metallic: 0, roughness: 0.1, clearCoat: 0,
  clearCoatRoughness: 0, opacity: 0.9, transmission: 0.4,
  emissive: '#ff0000', emissiveIntensity: 0.5, wireframe: false,
};
const DEFAULT_INTERIOR_MAT: PartMaterial = {
  color: '#1a1010', metallic: 0, roughness: 0.85, clearCoat: 0,
  clearCoatRoughness: 0, opacity: 1, transmission: 0,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};
const CARBON_MAT: PartMaterial = {
  color: '#0a0a0a', metallic: 0.6, roughness: 0.15, clearCoat: 0.8,
  clearCoatRoughness: 0.1, opacity: 1, transmission: 0,
  emissive: '#000000', emissiveIntensity: 0, wireframe: false,
};

const INITIAL_PARTS: ScenePart[] = [
  { id: 'body_main', name: 'Body Shell', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'hood', name: 'Hood', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'roof', name: 'Roof', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'trunk', name: 'Trunk', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'front_bumper', name: 'Front Bumper', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'rear_bumper', name: 'Rear Bumper', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'door_fl', name: 'Door FL', group: 'Doors', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'door_fr', name: 'Door FR', group: 'Doors', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'door_rl', name: 'Door RL', group: 'Doors', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'door_rr', name: 'Door RR', group: 'Doors', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'mirror_l', name: 'Mirror L', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'mirror_r', name: 'Mirror R', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT } },
  { id: 'spoiler', name: 'Spoiler', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...CARBON_MAT } },
  { id: 'diffuser', name: 'Diffuser', group: 'Body', type: 'body', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...CARBON_MAT } },
  { id: 'windshield', name: 'Windshield', group: 'Glass', type: 'glass', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_GLASS_MAT } },
  { id: 'rear_window', name: 'Rear Window', group: 'Glass', type: 'glass', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_GLASS_MAT } },
  { id: 'side_glass_l', name: 'Side Glass L', group: 'Glass', type: 'glass', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_GLASS_MAT } },
  { id: 'side_glass_r', name: 'Side Glass R', group: 'Glass', type: 'glass', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_GLASS_MAT } },
  { id: 'headlight_l', name: 'Headlight L', group: 'Lighting', type: 'light', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_LIGHT_MAT } },
  { id: 'headlight_r', name: 'Headlight R', group: 'Lighting', type: 'light', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_LIGHT_MAT } },
  { id: 'taillight_l', name: 'Taillight L', group: 'Lighting', type: 'light', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_TAILLIGHT_MAT } },
  { id: 'taillight_r', name: 'Taillight R', group: 'Lighting', type: 'light', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_TAILLIGHT_MAT } },
  { id: 'tire_fl', name: 'Tire FL', group: 'Wheels', type: 'wheel', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_RUBBER_MAT } },
  { id: 'tire_fr', name: 'Tire FR', group: 'Wheels', type: 'wheel', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_RUBBER_MAT } },
  { id: 'tire_rl', name: 'Tire RL', group: 'Wheels', type: 'wheel', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_RUBBER_MAT } },
  { id: 'tire_rr', name: 'Tire RR', group: 'Wheels', type: 'wheel', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_RUBBER_MAT } },
  { id: 'rim_fl', name: 'Rim FL', group: 'Wheels', type: 'rim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT } },
  { id: 'rim_fr', name: 'Rim FR', group: 'Wheels', type: 'rim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT } },
  { id: 'rim_rl', name: 'Rim RL', group: 'Wheels', type: 'rim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT } },
  { id: 'rim_rr', name: 'Rim RR', group: 'Wheels', type: 'rim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT } },
  { id: 'caliper_fl', name: 'Caliper FL', group: 'Wheels', type: 'trim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT, color: '#cc2200' } },
  { id: 'caliper_fr', name: 'Caliper FR', group: 'Wheels', type: 'trim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT, color: '#cc2200' } },
  { id: 'caliper_rl', name: 'Caliper RL', group: 'Wheels', type: 'trim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT, color: '#cc2200' } },
  { id: 'caliper_rr', name: 'Caliper RR', group: 'Wheels', type: 'trim', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_BODY_MAT, color: '#cc2200' } },
  { id: 'dashboard', name: 'Dashboard', group: 'Interior', type: 'interior', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_INTERIOR_MAT } },
  { id: 'steering_wheel', name: 'Steering Wheel', group: 'Interior', type: 'interior', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_INTERIOR_MAT } },
  { id: 'seat_fl', name: 'Seat FL', group: 'Interior', type: 'interior', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_INTERIOR_MAT } },
  { id: 'seat_fr', name: 'Seat FR', group: 'Interior', type: 'interior', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_INTERIOR_MAT } },
  { id: 'exhaust_l', name: 'Exhaust L', group: 'Exhaust', type: 'exhaust', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT, roughness: 0.3 } },
  { id: 'exhaust_r', name: 'Exhaust R', group: 'Exhaust', type: 'exhaust', visible: true, locked: false, position: [0,0,0], rotation: [0,0,0], scale: [1,1,1], material: { ...DEFAULT_CHROME_MAT, roughness: 0.3 } },
];

type HistoryEntry = Pick<ScenePart, 'id' | 'position' | 'rotation' | 'scale' | 'material' | 'visible' | 'locked' | 'name'>[];

function snapshotParts(parts: ScenePart[]): HistoryEntry {
  return parts.map(p => ({
    id: p.id, position: [...p.position] as [number,number,number],
    rotation: [...p.rotation] as [number,number,number],
    scale: [...p.scale] as [number,number,number],
    material: { ...p.material }, visible: p.visible, locked: p.locked, name: p.name,
  }));
}

export interface PanelVisibility {
  sceneCollection: boolean;
  properties: boolean;
  bottomPanel: boolean;
}

interface SceneStore {
  parts: ScenePart[];
  selectedId: string | null;
  activeTool: ActiveTool;
  shadingMode: ShadingMode;
  cameraType: CameraType;
  showGrid: boolean;
  showXRay: boolean;
  showWireframe: boolean;
  workspace: WorkspaceId;
  panelVisibility: PanelVisibility;
  undoStack: HistoryEntry[];
  redoStack: HistoryEntry[];
  aiHistory: { id: string; prompt: string; part: string; status: string; ts: number }[];
  cameraFocusTrigger: number;
  cameraResetTrigger: number;
  screenshotTrigger: number;

  getPart: (id: string) => ScenePart | undefined;
  getSelectedPart: () => ScenePart | undefined;

  selectPart: (id: string | null) => void;
  setActiveTool: (tool: ActiveTool) => void;
  setShadingMode: (mode: ShadingMode) => void;
  setCameraType: (type: CameraType) => void;
  setWorkspace: (w: WorkspaceId) => void;
  toggleGrid: () => void;
  toggleXRay: () => void;
  toggleVisibility: (id: string) => void;
  toggleLock: (id: string) => void;
  updateMaterial: (id: string, mat: Partial<PartMaterial>) => void;
  updateTransform: (id: string, data: { position?: [number,number,number]; rotation?: [number,number,number]; scale?: [number,number,number] }) => void;
  renamePart: (id: string, name: string) => void;
  deletePart: (id: string) => void;
  duplicatePart: (id: string) => void;
  clearScene: () => void;
  setPanelVisibility: (panel: keyof PanelVisibility, v: boolean) => void;
  togglePanelVisibility: (panel: keyof PanelVisibility) => void;
  triggerFocus: () => void;
  triggerReset: () => void;
  triggerScreenshot: () => void;
  pushHistory: () => void;
  undo: () => void;
  redo: () => void;
  addAiHistory: (prompt: string, part: string) => void;
}

export const useSceneStore = create<SceneStore>((set, get) => ({
  parts: INITIAL_PARTS,
  selectedId: null,
  activeTool: 'select',
  shadingMode: 'material',
  cameraType: 'perspective',
  showGrid: true,
  showXRay: false,
  showWireframe: false,
  workspace: 'Materials',
  panelVisibility: { sceneCollection: true, properties: true, bottomPanel: true },
  undoStack: [],
  redoStack: [],
  aiHistory: [],
  cameraFocusTrigger: 0,
  cameraResetTrigger: 0,
  screenshotTrigger: 0,

  getPart: (id) => get().parts.find(p => p.id === id),
  getSelectedPart: () => { const { parts, selectedId } = get(); return parts.find(p => p.id === selectedId); },

  selectPart: (id) => set({ selectedId: id }),
  setActiveTool: (tool) => set({ activeTool: tool }),
  setShadingMode: (mode) => set({ shadingMode: mode }),
  setCameraType: (type) => set({ cameraType: type }),
  setWorkspace: (w) => set({ workspace: w }),
  toggleGrid: () => set(s => ({ showGrid: !s.showGrid })),
  toggleXRay: () => set(s => ({ showXRay: !s.showXRay })),

  toggleVisibility: (id) => set(s => ({ parts: s.parts.map(p => p.id === id ? { ...p, visible: !p.visible } : p) })),
  toggleLock: (id) => set(s => ({ parts: s.parts.map(p => p.id === id ? { ...p, locked: !p.locked } : p) })),

  updateMaterial: (id, mat) => set(s => ({ parts: s.parts.map(p => p.id === id ? { ...p, material: { ...p.material, ...mat } } : p) })),

  updateTransform: (id, data) => set(s => ({
    parts: s.parts.map(p => p.id === id ? {
      ...p,
      ...(data.position ? { position: data.position } : {}),
      ...(data.rotation ? { rotation: data.rotation } : {}),
      ...(data.scale ? { scale: data.scale } : {}),
    } : p)
  })),

  renamePart: (id, name) => set(s => ({ parts: s.parts.map(p => p.id === id ? { ...p, name } : p) })),

  deletePart: (id) => set(s => ({
    parts: s.parts.filter(p => p.id !== id),
    selectedId: s.selectedId === id ? null : s.selectedId,
  })),

  duplicatePart: (id) => set(s => {
    const src = s.parts.find(p => p.id === id);
    if (!src) return s;
    const newId = `${src.id}_copy_${Date.now().toString(36)}`;
    const copy: ScenePart = {
      ...src, id: newId, name: `${src.name} (copy)`,
      position: [src.position[0] + 0.1, src.position[1] + 0.1, src.position[2]] as [number,number,number],
      material: { ...src.material },
    };
    const idx = s.parts.findIndex(p => p.id === id);
    const newParts = [...s.parts];
    newParts.splice(idx + 1, 0, copy);
    return { parts: newParts, selectedId: newId };
  }),

  clearScene: () => set({
    parts: [], selectedId: null, undoStack: [], redoStack: [], aiHistory: [],
  }),

  setPanelVisibility: (panel, v) => set(s => ({ panelVisibility: { ...s.panelVisibility, [panel]: v } })),
  togglePanelVisibility: (panel) => set(s => ({ panelVisibility: { ...s.panelVisibility, [panel]: !s.panelVisibility[panel] } })),

  triggerFocus: () => set(s => ({ cameraFocusTrigger: s.cameraFocusTrigger + 1 })),
  triggerReset: () => set(s => ({ cameraResetTrigger: s.cameraResetTrigger + 1 })),
  triggerScreenshot: () => set(s => ({ screenshotTrigger: s.screenshotTrigger + 1 })),

  pushHistory: () => set(s => {
    const snap = snapshotParts(s.parts);
    return { undoStack: [...s.undoStack.slice(-49), snap], redoStack: [] };
  }),

  undo: () => set(s => {
    if (s.undoStack.length === 0) return s;
    const prev = s.undoStack[s.undoStack.length - 1];
    const currentSnap = snapshotParts(s.parts);
    const newParts = s.parts.map(p => {
      const saved = prev.find(x => x.id === p.id);
      return saved ? { ...p, ...saved } : p;
    });
    return { parts: newParts, undoStack: s.undoStack.slice(0, -1), redoStack: [...s.redoStack, currentSnap] };
  }),

  redo: () => set(s => {
    if (s.redoStack.length === 0) return s;
    const next = s.redoStack[s.redoStack.length - 1];
    const currentSnap = snapshotParts(s.parts);
    const newParts = s.parts.map(p => {
      const saved = next.find(x => x.id === p.id);
      return saved ? { ...p, ...saved } : p;
    });
    return { parts: newParts, redoStack: s.redoStack.slice(0, -1), undoStack: [...s.undoStack, currentSnap] };
  }),

  addAiHistory: (prompt, part) => set(s => ({
    aiHistory: [
      { id: Math.random().toString(36).slice(2), prompt, part, status: 'generating', ts: Date.now() },
      ...s.aiHistory.slice(0, 29),
    ]
  })),
}));
