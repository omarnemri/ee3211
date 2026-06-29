import React, { useState, useEffect, useRef } from 'react';
import { useSceneStore } from '@/store/sceneStore';

interface MenuItem {
  label: string;
  shortcut?: string;
  separator?: false;
  action: () => void;
  disabled?: boolean;
}
interface MenuSeparator { separator: true }
type MenuEntry = MenuItem | MenuSeparator;

function isSeparator(e: MenuEntry): e is MenuSeparator { return (e as MenuSeparator).separator === true; }

interface DropdownMenuProps {
  items: MenuEntry[];
  onClose: () => void;
  style?: React.CSSProperties;
}

function DropdownMenu({ items, onClose, style }: DropdownMenuProps) {
  const ref = useRef<HTMLDivElement>(null);

  useEffect(() => {
    function handle(e: MouseEvent) {
      if (ref.current && !ref.current.contains(e.target as Node)) onClose();
    }
    document.addEventListener('mousedown', handle);
    return () => document.removeEventListener('mousedown', handle);
  }, [onClose]);

  return (
    <div
      ref={ref}
      className="fixed z-[9999] py-0.5 min-w-[180px] rounded-sm shadow-2xl"
      style={{ background: '#2a2a2a', border: '1px solid #444', ...style }}
    >
      {items.map((item, i) =>
        isSeparator(item) ? (
          <div key={i} style={{ height: 1, background: '#3b3b3b', margin: '3px 0' }} />
        ) : (
          <button
            key={i}
            onClick={() => { if (!item.disabled) { item.action(); onClose(); } }}
            className="w-full flex items-center justify-between px-3 py-[4px] text-left text-[11px] font-mono transition-colors"
            style={{
              color: item.disabled ? '#555' : '#ccc',
              cursor: item.disabled ? 'not-allowed' : 'pointer',
            }}
            onMouseEnter={e => { if (!item.disabled) (e.currentTarget.style.background = '#3a5a8a'); }}
            onMouseLeave={e => { (e.currentTarget.style.background = 'transparent'); }}
          >
            <span>{item.label}</span>
            {item.shortcut && <span style={{ color: '#666', fontSize: 10, marginLeft: 24 }}>{item.shortcut}</span>}
          </button>
        )
      )}
    </div>
  );
}

interface ShortcutsModalProps { onClose: () => void; }
function ShortcutsModal({ onClose }: ShortcutsModalProps) {
  const shortcuts = [
    ['W', 'Select Tool'], ['G', 'Move Tool'], ['R', 'Rotate Tool'], ['S', 'Scale Tool'],
    ['F', 'Focus Selected'], ['Delete', 'Delete Selected'],
    ['Ctrl+Z', 'Undo'], ['Ctrl+Y', 'Redo'], ['Ctrl+A', 'Toggle AI Panel'],
    ['Escape', 'Deselect / Cancel'],
    ['Middle Mouse', 'Orbit'], ['Shift+Middle Mouse', 'Pan'], ['Scroll', 'Zoom'],
  ];
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={onClose}>
      <div className="rounded-sm p-4 min-w-[320px]" style={{ background: '#242424', border: '1px solid #444' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center justify-between mb-3">
          <span className="text-[12px] font-semibold text-[#e8e8e8] uppercase tracking-wider">Keyboard Shortcuts</span>
          <button onClick={onClose} className="text-[#666] hover:text-[#ccc] text-[16px] leading-none">×</button>
        </div>
        <table className="w-full">
          <tbody>
            {shortcuts.map(([key, desc]) => (
              <tr key={key} className="border-b border-[#333]">
                <td className="py-1 pr-4">
                  <span className="font-mono text-[10px] px-1.5 py-0.5 rounded" style={{ background: '#1a1a1a', border: '1px solid #444', color: '#5b9dff' }}>{key}</span>
                </td>
                <td className="py-1 text-[11px] text-[#aaa] font-mono">{desc}</td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>
    </div>
  );
}

interface AboutModalProps { onClose: () => void; }
function AboutModal({ onClose }: AboutModalProps) {
  return (
    <div className="fixed inset-0 z-[9999] flex items-center justify-center" style={{ background: 'rgba(0,0,0,0.7)' }} onClick={onClose}>
      <div className="rounded-sm p-5 min-w-[280px]" style={{ background: '#242424', border: '1px solid #444' }} onClick={e => e.stopPropagation()}>
        <div className="flex items-center gap-2 mb-3">
          <svg width="20" height="20" viewBox="0 0 24 24" fill="#5b9dff"><path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" /></svg>
          <span className="text-[14px] font-bold text-[#e8e8e8]">REPs</span>
        </div>
        <div className="text-[11px] text-[#888] font-mono leading-5">
          <div>Automotive Design Platform</div>
          <div className="mt-1 text-[#555]">Version 1.0.0 — June 2026</div>
          <div className="mt-1 text-[#555]">Powered by Three.js + React Three Fiber</div>
        </div>
        <button onClick={onClose} className="mt-4 w-full text-[10px] font-mono text-[#888] py-1 rounded border border-[#444] hover:bg-[#333]">Close</button>
      </div>
    </div>
  );
}

function importFile(accept: string, onFile: (file: File) => void) {
  const input = document.createElement('input');
  input.type = 'file';
  input.accept = accept;
  input.onchange = () => { if (input.files?.[0]) onFile(input.files[0]); };
  input.click();
}

async function exportGLB(sceneName: string) {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
  const THREE = await import('three');
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  const store = useSceneStore.getState();
  store.parts.filter(p => p.visible).forEach(p => {
    const geo = new THREE.BoxGeometry(0.5, 0.2, 1);
    const mat = new THREE.MeshStandardMaterial({
      color: p.material.color, metalness: p.material.metallic, roughness: p.material.roughness,
    });
    const mesh = new THREE.Mesh(geo, mat);
    mesh.name = p.name;
    scene.add(mesh);
  });
  exporter.parse(scene, (result) => {
    const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${sceneName}.glb`; a.click();
    URL.revokeObjectURL(url);
  }, (err) => console.error(err), { binary: true });
}

async function exportGLTF(sceneName: string) {
  const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
  const THREE = await import('three');
  const exporter = new GLTFExporter();
  const scene = new THREE.Scene();
  exporter.parse(scene, (result) => {
    const blob = new Blob([JSON.stringify(result)], { type: 'model/gltf+json' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url; a.download = `${sceneName}.gltf`; a.click();
    URL.revokeObjectURL(url);
  }, (err) => console.error(err), { binary: false });
}

function saveProjectJSON(projectName: string) {
  const { parts, aiHistory } = useSceneStore.getState();
  const data = JSON.stringify({ version: 1, name: projectName, parts, aiHistory }, null, 2);
  const blob = new Blob([data], { type: 'application/json' });
  const url = URL.createObjectURL(blob);
  const a = document.createElement('a');
  a.href = url; a.download = `${projectName}.reps`; a.click();
  URL.revokeObjectURL(url);
}

function loadProjectJSON(file: File) {
  const reader = new FileReader();
  reader.onload = e => {
    try {
      const data = JSON.parse(e.target?.result as string);
      if (data.version && data.parts) {
        useSceneStore.setState({ parts: data.parts, aiHistory: data.aiHistory ?? [], selectedId: null, undoStack: [], redoStack: [] });
      }
    } catch { alert('Failed to parse .reps file.'); }
  };
  reader.readAsText(file);
}

export interface MenuBarProps {
  projectName: string;
  onOpenProjects: () => void;
  onToggleAIPanel: () => void;
  onShowShortcuts: () => void;
}

export function MenuBar({ projectName, onOpenProjects, onToggleAIPanel, onShowShortcuts }: MenuBarProps) {
  const [openMenu, setOpenMenu] = useState<string | null>(null);
  const [menuAnchor, setMenuAnchor] = useState<{ top: number; left: number }>({ top: 0, left: 0 });
  const [showShortcuts, setShowShortcuts] = useState(false);
  const [showAbout, setShowAbout] = useState(false);
  const barRef = useRef<HTMLDivElement>(null);

  const store = useSceneStore();

  function openAt(name: string, el: HTMLElement) {
    const rect = el.getBoundingClientRect();
    setMenuAnchor({ top: rect.bottom + 1, left: rect.left });
    setOpenMenu(openMenu === name ? null : name);
  }

  const menus: Record<string, MenuEntry[]> = {
    File: [
      { label: 'New Project', action: () => { if (confirm('Clear scene? Unsaved changes will be lost.')) store.clearScene(); } },
      { label: 'Open Project (.reps)', action: () => importFile('.reps,.json', loadProjectJSON) },
      { separator: true },
      { label: 'Save', shortcut: 'Ctrl+S', action: () => saveProjectJSON(projectName) },
      { label: 'Save As…', action: () => saveProjectJSON(projectName) },
      { separator: true },
      { label: 'Import GLB', action: () => importFile('.glb', f => alert(`GLB import: ${f.name}\nFull mesh import available with a .glb loader extension.`)) },
      { label: 'Import GLTF', action: () => importFile('.gltf', f => alert(`GLTF import: ${f.name}`)) },
      { label: 'Import OBJ', action: () => importFile('.obj', f => alert(`OBJ import: ${f.name}`)) },
      { label: 'Import FBX', action: () => importFile('.fbx', f => alert(`FBX import: ${f.name}`)) },
      { separator: true },
      { label: 'Export GLB', action: () => exportGLB(projectName) },
      { label: 'Export GLTF', action: () => exportGLTF(projectName) },
      { label: 'Export OBJ', action: () => alert('OBJ export — geometry encoder coming soon.') },
      { label: 'Export STL', action: () => alert('STL export — geometry encoder coming soon.') },
    ],
    Edit: [
      { label: 'Undo', shortcut: 'Ctrl+Z', disabled: store.undoStack.length === 0, action: () => store.undo() },
      { label: 'Redo', shortcut: 'Ctrl+Y', disabled: store.redoStack.length === 0, action: () => store.redo() },
      { separator: true },
      { label: 'Duplicate', shortcut: 'Shift+D', disabled: !store.selectedId, action: () => { if (store.selectedId) { store.pushHistory(); store.duplicatePart(store.selectedId); } } },
      { label: 'Delete', shortcut: 'Del', disabled: !store.selectedId, action: () => { if (store.selectedId) { store.pushHistory(); store.deletePart(store.selectedId); } } },
      {
        label: 'Rename…', disabled: !store.selectedId, action: () => {
          const part = store.getSelectedPart();
          if (!part) return;
          const name = window.prompt('Rename part:', part.name);
          if (name && name.trim()) store.renamePart(part.id, name.trim());
        }
      },
      { separator: true },
      { label: 'Preferences', action: () => alert('Preferences panel — coming soon.') },
    ],
    View: [
      { label: `Toggle Grid  (${store.showGrid ? 'On' : 'Off'})`, action: () => store.toggleGrid() },
      { label: `Toggle Wireframe  (${store.shadingMode === 'wireframe' ? 'On' : 'Off'})`, action: () => store.setShadingMode(store.shadingMode === 'wireframe' ? 'material' : 'wireframe') },
      { label: `Toggle X-Ray  (${store.showXRay ? 'On' : 'Off'})`, action: () => store.toggleXRay() },
      { separator: true },
      {
        label: 'Fullscreen', shortcut: 'F11', action: () => {
          if (!document.fullscreenElement) document.documentElement.requestFullscreen().catch(() => {});
          else document.exitFullscreen().catch(() => {});
        }
      },
      { label: 'Reset Camera', action: () => store.triggerReset() },
      { label: 'Focus Selected', shortcut: 'F', disabled: !store.selectedId, action: () => store.triggerFocus() },
    ],
    Render: [
      { label: 'Real-time Preview', action: () => store.setShadingMode('material') },
      { label: 'High Quality Preview', action: () => store.setShadingMode('rendered') },
      { separator: true },
      { label: 'Screenshot', action: () => store.triggerScreenshot() },
      { label: 'Render Image', action: () => store.triggerScreenshot() },
    ],
    Window: [
      { label: `Toggle Scene Collection  (${store.panelVisibility.sceneCollection ? 'On' : 'Off'})`, action: () => store.togglePanelVisibility('sceneCollection') },
      { label: `Toggle Material Panel  (${store.panelVisibility.properties ? 'On' : 'Off'})`, action: () => store.togglePanelVisibility('properties') },
      { label: `Toggle Asset Browser  (${store.panelVisibility.bottomPanel ? 'On' : 'Off'})`, action: () => store.togglePanelVisibility('bottomPanel') },
      { separator: true },
      { label: 'Toggle AI Panel', shortcut: 'Ctrl+A', action: onToggleAIPanel },
    ],
    Help: [
      { label: 'Keyboard Shortcuts', action: () => { setShowShortcuts(true); onShowShortcuts(); } },
      { label: 'Documentation', action: () => window.open('https://threejs.org/docs/', '_blank') },
      { separator: true },
      { label: 'About REPs', action: () => setShowAbout(true) },
    ],
  };

  return (
    <>
      <div ref={barRef} className="flex items-center gap-0">
        {Object.entries(menus).map(([name, items]) => (
          <button
            key={name}
            className="px-2 py-0.5 rounded-sm text-[11px] font-mono transition-colors select-none"
            style={{ color: openMenu === name ? '#e8e8e8' : '#c8c8c8', background: openMenu === name ? '#3a5a8a' : 'transparent' }}
            onMouseDown={e => { e.preventDefault(); openAt(name, e.currentTarget); }}
            onMouseEnter={e => { if (openMenu && openMenu !== name) openAt(name, e.currentTarget); }}
          >{name}</button>
        ))}
      </div>

      {openMenu && openMenu in menus && (
        <DropdownMenu
          items={menus[openMenu]}
          onClose={() => setOpenMenu(null)}
          style={{ top: menuAnchor.top, left: menuAnchor.left }}
        />
      )}

      {showShortcuts && <ShortcutsModal onClose={() => setShowShortcuts(false)} />}
      {showAbout && <AboutModal onClose={() => setShowAbout(false)} />}
    </>
  );
}
