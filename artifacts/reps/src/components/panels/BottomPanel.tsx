import React, { useState } from 'react';
import { useSceneStore } from '@/store/sceneStore';
import { Folder, Clock, Image, FileCode, Sparkles, Box, Layers, Check, AlertCircle } from 'lucide-react';
import { cn } from '@/lib/utils';

const TABS = [
  { id: 'assets', icon: Folder, label: 'Asset Browser' },
  { id: 'history', icon: Clock, label: 'AI History' },
  { id: 'references', icon: Image, label: 'Reference Images' },
  { id: 'blueprints', icon: FileCode, label: 'Blueprints' },
];

function AssetBrowser() {
  const parts = useSceneStore(s => s.parts);
  const selectPart = useSceneStore(s => s.selectPart);
  const selectedId = useSceneStore(s => s.selectedId);

  const materials = [...new Set(parts.map(p => p.material.color))].slice(0, 8);

  return (
    <div className="flex h-full">
      {/* Sidebar */}
      <div className="w-32 flex-shrink-0 flex flex-col" style={{ background: '#1e1e1e', borderRight: '1px solid #333' }}>
        {['Meshes', 'Materials', 'Textures', 'HDRIs'].map((cat, i) => (
          <div
            key={cat}
            className={cn('px-2 py-1.5 text-[10px] font-mono cursor-pointer flex items-center gap-1.5',
              i === 0 ? 'text-[#5b9dff] bg-[#1a2a3a]' : 'text-[#777] hover:text-[#aaa] hover:bg-[#252525]')}
          >
            {i === 0 ? <Box size={10} /> : i === 1 ? <Layers size={10} /> : i === 2 ? <Image size={10} /> : <Sparkles size={10} />}
            {cat}
          </div>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto p-2">
        <div className="text-[10px] text-[#555] font-mono uppercase tracking-wider mb-2">Scene Meshes ({parts.length})</div>
        <div className="grid grid-cols-[repeat(auto-fill,minmax(80px,1fr))] gap-1">
          {parts.map(p => (
            <div
              key={p.id}
              onClick={() => selectPart(selectedId === p.id ? null : p.id)}
              className={cn(
                'flex flex-col items-center gap-1 p-1 rounded cursor-pointer border transition-colors',
                selectedId === p.id
                  ? 'border-[#5b9dff] bg-[#1a2a3a]'
                  : 'border-[#2a2a2a] bg-[#1e1e1e] hover:border-[#3a3a3a] hover:bg-[#252525]'
              )}
            >
              <div
                className="w-8 h-8 rounded flex items-center justify-center"
                style={{ background: p.material.color + '33', border: `2px solid ${p.material.color}55` }}
              >
                <Box size={12} style={{ color: p.material.color }} />
              </div>
              <span className="text-[9px] font-mono text-center text-[#aaa] leading-tight w-full truncate text-center">{p.name}</span>
            </div>
          ))}
        </div>
      </div>
    </div>
  );
}

function AIHistory() {
  const aiHistory = useSceneStore(s => s.aiHistory);

  if (aiHistory.length === 0) {
    return (
      <div className="flex items-center justify-center h-full text-[11px] text-[#444] font-mono">
        No AI generations yet. Use the AI tab in Properties to generate parts.
      </div>
    );
  }

  return (
    <div className="overflow-y-auto h-full p-2 flex flex-col gap-1">
      {aiHistory.map(entry => (
        <div
          key={entry.id}
          className="flex items-center gap-3 px-2 py-1.5 rounded border border-[#2a2a2a] bg-[#1e1e1e] hover:border-[#3a3a3a]"
        >
          <div className={cn(
            'w-4 h-4 flex-shrink-0 flex items-center justify-center rounded-full',
            entry.status === 'generating' ? 'bg-[#3a5a8a]' : 'bg-[#1a3a2a]'
          )}>
            {entry.status === 'generating'
              ? <Sparkles size={8} className="text-[#5b9dff] animate-pulse" />
              : <Check size={8} className="text-[#44cc88]" />}
          </div>
          <div className="flex-1 min-w-0">
            <div className="text-[10px] font-mono text-[#aaa] truncate">{entry.prompt}</div>
            <div className="text-[9px] font-mono text-[#555]">
              {entry.part} · {new Date(entry.ts).toLocaleTimeString()}
            </div>
          </div>
          <span className={cn(
            'text-[9px] font-mono px-1.5 py-0.5 rounded',
            entry.status === 'generating' ? 'text-[#5b9dff] bg-[#1a2a3a]' : 'text-[#44cc88] bg-[#0a2a1a]'
          )}>
            {entry.status}
          </span>
        </div>
      ))}
    </div>
  );
}

function ReferenceImages() {
  return (
    <div className="flex items-center justify-center h-full flex-col gap-2">
      <Image size={24} className="text-[#333]" />
      <div className="text-[11px] text-[#444] font-mono text-center">
        Drop reference images here, or click to browse.<br />
        Supported: JPG, PNG, WebP
      </div>
      <label className="mt-2 text-[10px] font-mono text-[#5b9dff] border border-[#3a5a8a] rounded px-3 py-1 cursor-pointer hover:bg-[#1a2a3a]">
        Browse Files
        <input type="file" accept="image/*" multiple className="hidden" onChange={(e) => {
          const files = Array.from(e.target.files ?? []);
          files.forEach(f => {
            const url = URL.createObjectURL(f);
            window.open(url, '_blank');
          });
        }} />
      </label>
    </div>
  );
}

function Blueprints() {
  const views = ['Front', 'Side', 'Top', 'Rear'];
  return (
    <div className="flex h-full gap-1 p-1">
      {views.map(view => (
        <div
          key={view}
          className="flex-1 flex flex-col items-center justify-center border border-[#2a2a2a] rounded"
          style={{ background: '#1a1a1a' }}
        >
          <div
            className="w-full h-full flex items-center justify-center rounded"
            style={{ background: 'repeating-linear-gradient(45deg,#1a1a1a,#1a1a1a 8px,#1e1e1e 8px,#1e1e1e 16px)' }}
          >
            <div className="text-center">
              <FileCode size={16} className="text-[#333] mx-auto mb-1" />
              <div className="text-[9px] font-mono text-[#444]">{view} View</div>
              <div className="text-[8px] font-mono text-[#333] mt-0.5">Drop blueprint image</div>
            </div>
          </div>
        </div>
      ))}
    </div>
  );
}

interface BottomPanelProps {
  height?: number;
}

export function BottomPanel({ height = 180 }: BottomPanelProps) {
  const [activeTab, setActiveTab] = useState('assets');
  const aiHistory = useSceneStore(s => s.aiHistory);

  return (
    <div className="flex flex-col" style={{ height, background: '#242424', borderTop: '1px solid #3b3b3b' }}>
      {/* Tab bar */}
      <div className="flex items-center flex-shrink-0" style={{ height: '26px', borderBottom: '1px solid #3b3b3b', background: '#1e1e1e' }}>
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            onClick={() => setActiveTab(id)}
            className={cn(
              'flex items-center gap-1.5 px-3 h-full text-[10px] font-mono transition-colors border-r border-[#2a2a2a]',
              activeTab === id
                ? 'text-[#e8e8e8] bg-[#242424] border-b-2 border-b-[#5b9dff]'
                : 'text-[#666] hover:text-[#aaa] hover:bg-[#252525]'
            )}
          >
            <Icon size={11} />
            {label}
            {id === 'history' && aiHistory.length > 0 && (
              <span className="text-[9px] bg-[#3a5a8a] text-[#5b9dff] rounded-full w-4 h-4 flex items-center justify-center">
                {aiHistory.length}
              </span>
            )}
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-hidden">
        {activeTab === 'assets' && <AssetBrowser />}
        {activeTab === 'history' && <AIHistory />}
        {activeTab === 'references' && <ReferenceImages />}
        {activeTab === 'blueprints' && <Blueprints />}
      </div>
    </div>
  );
}
