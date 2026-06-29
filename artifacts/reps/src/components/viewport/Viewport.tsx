import React from 'react';
import { Scene3D } from './Scene3D';
import { useSceneStore } from '@/store/sceneStore';

export function Viewport() {
  const selectedPart = useSceneStore(s => s.getSelectedPart());
  const activeTool = useSceneStore(s => s.activeTool);
  const shadingMode = useSceneStore(s => s.shadingMode);
  const cameraType = useSceneStore(s => s.cameraType);
  const parts = useSceneStore(s => s.parts);
  const undoStack = useSceneStore(s => s.undoStack);
  const redoStack = useSceneStore(s => s.redoStack);

  const visibleCount = parts.filter(p => p.visible).length;

  return (
    <div className="relative w-full h-full" style={{ background: '#2b2b2b' }}>
      {/* 3D Canvas */}
      <div className="absolute inset-0">
        <Scene3D />
      </div>

      {/* Top-left overlays */}
      <div className="absolute top-2 left-2 flex flex-col gap-0.5 pointer-events-none select-none">
        <span className="text-[11px] text-[#aaa] font-mono">
          {cameraType === 'perspective' ? 'User Perspective' : 'Orthographic'}
        </span>
        <span className="text-[11px] text-[#aaa] font-mono capitalize">
          {activeTool} Mode
        </span>
        {selectedPart && (
          <span className="text-[11px] text-[#5b9dff] font-mono">
            ● {selectedPart.name}
          </span>
        )}
      </div>

      {/* Shading badge */}
      <div className="absolute top-2 right-14 pointer-events-none select-none">
        <span className="text-[10px] text-[#777] font-mono uppercase tracking-wider">{shadingMode}</span>
      </div>

      {/* Status bar */}
      <div
        className="absolute bottom-0 left-0 right-0 flex items-center gap-4 px-3 h-[22px] pointer-events-none select-none"
        style={{ background: 'rgba(26,26,26,0.9)', borderTop: '1px solid #3b3b3b' }}
      >
        <span className="text-[10px] text-[#666] font-mono">
          Objects: {visibleCount}/{parts.length}
        </span>
        <span className="text-[10px] text-[#666] font-mono">History: {undoStack.length}</span>
        {selectedPart && (
          <span className="text-[10px] text-[#888] font-mono ml-auto">
            {selectedPart.name} · pos ({selectedPart.position.map(v => v.toFixed(3)).join(', ')})
            · rot ({selectedPart.rotation.map(v => (v * 180 / Math.PI).toFixed(1)).join(', ')})°
          </span>
        )}
      </div>

      {/* Hints */}
      <div className="absolute bottom-[24px] left-2 pointer-events-none select-none">
        <span className="text-[10px] text-[#444] font-mono">
          Click: Select · G: Move · R: Rotate · S: Scale · Ctrl+Z: Undo · Ctrl+Y: Redo · Alt+Click: Deselect
        </span>
      </div>
    </div>
  );
}
