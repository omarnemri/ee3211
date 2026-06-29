import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { Project } from '@workspace/api-client-react';
import { useSceneStore, ActiveTool, ShadingMode } from '@/store/sceneStore';

interface TopBarProps {
  activeProject?: Project | null;
  onOpenProjects: () => void;
}

const MENUS = ['File', 'Edit', 'View', 'Render', 'Window', 'Help'];
const WORKSPACES = [
  'Layout', 'Modeling', 'Sculpting', 'Materials', 'Lighting',
  'Rendering', 'Animation', 'AI Generate', 'AI Refine', 'Simulation'
];

export function TopBar({ activeProject, onOpenProjects }: TopBarProps) {
  const [activeWS, setActiveWS] = useState('Materials');
  const [snapEnabled, setSnapEnabled] = useState(false);
  const [proportional, setProportional] = useState(false);

  const activeTool = useSceneStore(s => s.activeTool);
  const setActiveTool = useSceneStore(s => s.setActiveTool);
  const shadingMode = useSceneStore(s => s.shadingMode);
  const setShadingMode = useSceneStore(s => s.setShadingMode);
  const undo = useSceneStore(s => s.undo);
  const redo = useSceneStore(s => s.redo);
  const undoStack = useSceneStore(s => s.undoStack);
  const redoStack = useSceneStore(s => s.redoStack);

  const SHADING_MODES: { id: ShadingMode; label: string }[] = [
    { id: 'wireframe', label: 'Wireframe' },
    { id: 'solid', label: 'Solid' },
    { id: 'material', label: 'Material Preview' },
    { id: 'rendered', label: 'Rendered' },
  ];

  const TOOLS: { id: ActiveTool; tip: string; icon: React.ReactNode }[] = [
    {
      id: 'select', tip: 'Select (W)',
      icon: <path d="M5 3l14 9-7 1-4 7-3-17z" fill="currentColor" stroke="none" />,
    },
    {
      id: 'move', tip: 'Move (G)',
      icon: <><path d="M12 2v20M2 12h20" strokeWidth="2" /><path d="M12 2l-3 4m3-4 3 4M12 22l-3-4m3 4 3-4M2 12l4-3m-4 3 4 3M22 12l-4-3m4 3-4 3" strokeWidth="1.5" /></>,
    },
    {
      id: 'rotate', tip: 'Rotate (R)',
      icon: <><path d="M21.5 12A9.5 9.5 0 1 1 12 2.5" strokeWidth="2" /><path d="M17 2l4.5 4L17 10" strokeWidth="2" fill="none" /></>,
    },
    {
      id: 'scale', tip: 'Scale (S)',
      icon: <><line x1="12" y1="12" x2="4" y2="4" strokeWidth="2" /><line x1="12" y1="12" x2="20" y2="4" strokeWidth="2" /><line x1="12" y1="12" x2="4" y2="20" strokeWidth="2" /><line x1="12" y1="12" x2="20" y2="20" strokeWidth="2" /></>,
    },
  ];

  return (
    <div className="flex flex-col w-full shrink-0 select-none" style={{ background: '#1e1e1e' }}>
      {/* Row 1 – Menu bar */}
      <div className="flex items-center justify-between px-2" style={{ height: 28, borderBottom: '1px solid #3b3b3b' }}>
        <div className="flex items-center gap-0">
          <div className="flex items-center mr-3" style={{ color: '#5b9dff', fontWeight: 700, fontSize: 12, letterSpacing: '-0.3px' }}>
            <svg width="16" height="16" viewBox="0 0 24 24" fill="currentColor" className="mr-1.5">
              <path d="M12 2L2 7l10 5 10-5-10-5zM2 17l10 5 10-5M2 12l10 5 10-5" />
            </svg>
            REPs
          </div>
          {MENUS.map(m => (
            <button key={m}
              className="px-2 py-0.5 rounded-sm text-[11px] transition-colors"
              style={{ color: '#c8c8c8' }}
              onMouseEnter={e => (e.currentTarget.style.background = '#2e2e2e')}
              onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
            >{m}</button>
          ))}
        </div>

        {/* Workspace tabs */}
        <div className="flex items-stretch absolute left-1/2 -translate-x-1/2 h-full">
          {WORKSPACES.map(w => (
            <button key={w}
              onClick={() => setActiveWS(w)}
              className="px-2.5 text-[11px] flex items-center transition-colors relative"
              style={{
                color: activeWS === w ? '#e8e8e8' : '#949494',
                background: activeWS === w ? '#2b2b2b' : 'transparent',
                borderBottom: activeWS === w ? '2px solid #5b9dff' : '2px solid transparent',
              }}
            >{w}</button>
          ))}
        </div>

        {/* Right */}
        <div className="flex items-center gap-2">
          <button
            onClick={onOpenProjects}
            className="flex items-center gap-1.5 px-2 py-0.5 rounded-sm text-[11px] transition-colors"
            style={{ background: '#242424', border: '1px solid #3b3b3b', color: '#c0c0c0' }}
            onMouseEnter={e => (e.currentTarget.style.background = '#2e2e2e')}
            onMouseLeave={e => (e.currentTarget.style.background = '#242424')}
          >
            <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><path d="M22 19a2 2 0 0 1-2 2H4a2 2 0 0 1-2-2V5a2 2 0 0 1 2-2h5l2 3h9a2 2 0 0 1 2 2z" /></svg>
            <span className="max-w-[110px] truncate">{activeProject?.name || 'No Project'}</span>
            <svg width="9" height="9" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2.5"><path d="m6 9 6 6 6-6" /></svg>
          </button>
          <div className="w-[1px] h-4" style={{ background: '#3b3b3b' }} />
          <div className="w-5 h-5 rounded-full flex items-center justify-center text-[9px] font-bold text-white uppercase cursor-pointer"
            style={{ background: '#444', border: '1px solid #555' }}>DS</div>
        </div>
      </div>

      {/* Row 2 – Context toolbar */}
      <div className="flex items-center px-2 gap-1" style={{ height: 26, borderBottom: '1px solid #3b3b3b', background: '#242424' }}>

        {/* Transform tools */}
        <div className="flex items-center rounded-sm overflow-hidden" style={{ border: '1px solid #3b3b3b' }}>
          {TOOLS.map((t, i) => (
            <button key={t.id} title={t.tip}
              onClick={() => setActiveTool(t.id)}
              className="flex items-center justify-center transition-colors"
              style={{
                width: 22, height: 18,
                background: activeTool === t.id ? '#3d3d3d' : 'transparent',
                color: activeTool === t.id ? '#e8e8e8' : '#888',
                borderRight: i < TOOLS.length - 1 ? '1px solid #3b3b3b' : 'none',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round" strokeLinejoin="round">
                {t.icon}
              </svg>
            </button>
          ))}
        </div>

        <div className="w-[1px] h-3.5" style={{ background: '#3b3b3b', margin: '0 2px' }} />

        {/* Snap */}
        <button title="Toggle Snap" onClick={() => setSnapEnabled(s => !s)}
          className="flex items-center justify-center rounded-sm transition-colors"
          style={{ width: 22, height: 18, background: snapEnabled ? '#2a4060' : '#1a1a1a', border: `1px solid ${snapEnabled ? '#5b9dff' : '#3b3b3b'}`, color: snapEnabled ? '#5b9dff' : '#888' }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="3" /><path d="M12 2v4M12 18v4M2 12h4M18 12h4" /></svg>
        </button>

        {/* Proportional */}
        <button title="Proportional Editing" onClick={() => setProportional(p => !p)}
          className="flex items-center justify-center rounded-sm transition-colors"
          style={{ width: 22, height: 18, background: proportional ? '#1a3020' : '#1a1a1a', border: `1px solid ${proportional ? '#50b060' : '#3b3b3b'}`, color: proportional ? '#60d070' : '#888' }}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /></svg>
        </button>

        <div className="w-[1px] h-3.5" style={{ background: '#3b3b3b', margin: '0 2px' }} />

        {/* Shading modes */}
        <div className="flex items-center rounded-sm overflow-hidden" style={{ border: '1px solid #3b3b3b' }}>
          {SHADING_MODES.map((m, i) => (
            <button key={m.id} title={m.label}
              onClick={() => setShadingMode(m.id)}
              className="flex items-center justify-center transition-colors"
              style={{
                width: 22, height: 18,
                background: shadingMode === m.id ? '#3d3d3d' : 'transparent',
                color: shadingMode === m.id ? '#5b9dff' : '#888',
                borderRight: i < 3 ? '1px solid #3b3b3b' : 'none',
              }}
            >
              <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8">
                {i === 0 && <><rect x="3" y="3" width="18" height="18" rx="1" /><line x1="3" y1="9" x2="21" y2="9" /><line x1="3" y1="15" x2="21" y2="15" /><line x1="9" y1="3" x2="9" y2="21" /><line x1="15" y1="3" x2="15" y2="21" /></>}
                {i === 1 && <><circle cx="12" cy="12" r="9" /><ellipse cx="12" cy="12" rx="3" ry="9" /><line x1="3" y1="12" x2="21" y2="12" /></>}
                {i === 2 && <><circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.3" /><circle cx="12" cy="12" r="9" /></>}
                {i === 3 && <><circle cx="12" cy="12" r="9" fill="currentColor" opacity="0.5" /><circle cx="12" cy="12" r="9" /><circle cx="8" cy="8" r="2" fill="white" opacity="0.6" /></>}
              </svg>
            </button>
          ))}
        </div>

        <div className="flex-1" />

        {/* Active tool label */}
        <span className="text-[10px] font-mono text-[#666] capitalize">{activeTool}</span>

        <div className="w-[1px] h-3.5" style={{ background: '#3b3b3b', margin: '0 4px' }} />

        {/* Undo */}
        <button title="Undo (Ctrl+Z)" onClick={undo} disabled={undoStack.length === 0}
          className="flex items-center justify-center rounded-sm transition-colors disabled:opacity-30"
          style={{ width: 22, height: 18, color: '#888' }}
          onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#2e2e2e')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M3 7v6h6" /><path d="M21 17a9 9 0 0 0-9-9 9 9 0 0 0-6 2.3L3 13" /></svg>
        </button>

        {/* Redo */}
        <button title="Redo (Ctrl+Y)" onClick={redo} disabled={redoStack.length === 0}
          className="flex items-center justify-center rounded-sm transition-colors disabled:opacity-30"
          style={{ width: 22, height: 18, color: '#888' }}
          onMouseEnter={e => !e.currentTarget.disabled && (e.currentTarget.style.background = '#2e2e2e')}
          onMouseLeave={e => (e.currentTarget.style.background = 'transparent')}
        >
          <svg width="12" height="12" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round"><path d="M21 7v6h-6" /><path d="M3 17a9 9 0 0 1 9-9 9 9 0 0 1 6 2.3L21 13" /></svg>
        </button>
      </div>
    </div>
  );
}

const TOOL_GROUPS = [
  {
    tools: [
      { id: 'select' as ActiveTool, name: 'Select  W', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="currentColor" stroke="none"><path d="M5 3l14 9-7 1-4 7-3-17z" /></svg> },
    ]
  },
  {
    tools: [
      { id: 'move' as ActiveTool, name: 'Move  G', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M12 2v20M2 12h20M12 2l-2.5 4m2.5-4 2.5 4M12 22l-2.5-4m2.5 4 2.5-4M2 12l4-2.5m-4 2.5 4 2.5M22 12l-4-2.5m4 2.5-4 2.5" /></svg> },
      { id: 'rotate' as ActiveTool, name: 'Rotate  R', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M21.5 12A9.5 9.5 0 1 1 12 2.5" /><path d="M17 2l4.5 4L17 10" /></svg> },
      { id: 'scale' as ActiveTool, name: 'Scale  S', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="12" x2="5" y2="5" /><line x1="12" y1="12" x2="19" y2="5" /><line x1="12" y1="12" x2="5" y2="19" /><line x1="12" y1="12" x2="19" y2="19" /><circle cx="12" cy="12" r="1.5" fill="currentColor" /></svg> },
    ]
  },
  {
    tools: [
      { id: null as any, name: 'Knife  K', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M20 4L8 16l-4 4 1-5L17 4l3 0z" /><line x1="14" y1="6" x2="18" y2="10" /></svg> },
      { id: null as any, name: 'Bezier Curve', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M3 20 C3 8 21 16 21 4" /><circle cx="3" cy="20" r="1.5" fill="currentColor" /><circle cx="21" cy="4" r="1.5" fill="currentColor" /></svg> },
      { id: null as any, name: 'Subdivision', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><rect x="3" y="3" width="8" height="8" /><rect x="13" y="3" width="8" height="8" /><rect x="3" y="13" width="8" height="8" /><rect x="13" y="13" width="8" height="8" /></svg> },
      { id: null as any, name: 'Mirror', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><line x1="12" y1="3" x2="12" y2="21" strokeDasharray="2 2" /><path d="M3 7l6 5-6 5V7z" fill="currentColor" opacity="0.5" /><path d="M21 7l-6 5 6 5V7z" /></svg> },
      { id: null as any, name: 'Loft', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><ellipse cx="12" cy="5" rx="8" ry="2" /><ellipse cx="12" cy="19" rx="4" ry="2" /><line x1="4" y1="5" x2="8" y2="19" /><line x1="20" y1="5" x2="16" y2="19" /></svg> },
    ]
  },
  {
    ai: true,
    tools: [
      { id: null as any, name: 'AI Body Generator', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /></svg> },
      { id: null as any, name: 'AI Rim Generator', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><circle cx="12" cy="12" r="9" /><circle cx="12" cy="12" r="4" /><line x1="12" y1="3" x2="12" y2="8" /><line x1="12" y1="16" x2="12" y2="21" /><line x1="3" y1="12" x2="8" y2="12" /><line x1="16" y1="12" x2="21" y2="12" /></svg> },
      { id: null as any, name: 'AI Surface Gen', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" /><circle cx="12" cy="12" r="2" /></svg> },
    ]
  },
  {
    tools: [
      { id: null as any, name: 'Vertex Paint', icon: (sz: number) => <svg width={sz} height={sz} viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round"><path d="M19 3a2.83 2.83 0 0 1 0 4L7 19l-4 1 1-4L16 3a2.83 2.83 0 0 1 3 0z" /></svg> },
    ]
  },
];

export function LeftSidebar() {
  const activeTool = useSceneStore(s => s.activeTool);
  const setActiveTool = useSceneStore(s => s.setActiveTool);

  return (
    <div className="flex flex-col items-center py-1 gap-0 shrink-0 select-none overflow-y-auto"
      style={{ width: 36, background: '#242424', borderRight: '1px solid #3b3b3b' }}>
      {TOOL_GROUPS.map((group, gi) => (
        <React.Fragment key={gi}>
          {gi > 0 && <div style={{ width: 20, height: 1, background: '#3b3b3b', margin: '3px auto' }} />}
          {group.ai && <div style={{ width: 20, height: 1, background: '#5b9dff', opacity: 0.4, margin: '2px auto' }} />}
          {group.tools.map(tool => (
            <button key={tool.name}
              onClick={() => tool.id && setActiveTool(tool.id)}
              title={tool.name}
              className={cn(
                'flex items-center justify-center rounded-sm transition-colors',
                tool.id && activeTool === tool.id
                  ? 'text-[#e8e8e8] bg-[#3d3d3d]'
                  : group.ai
                    ? 'text-[#5b9dff] opacity-70 hover:opacity-100 hover:bg-[#1a2a3a]'
                    : 'text-[#888] hover:text-[#ccc] hover:bg-[#2e2e2e]'
              )}
              style={{ width: 34, height: 30 }}
            >
              {tool.icon(14)}
            </button>
          ))}
        </React.Fragment>
      ))}
    </div>
  );
}
