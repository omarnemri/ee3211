import React, { useState } from 'react';
import { cn } from '@/lib/utils';
import { useSceneStore, ScenePart } from '@/store/sceneStore';
import {
  ChevronRight, ChevronDown, Eye, EyeOff, Lock, Unlock,
  Box, Disc, Lightbulb, Wind, Search, Filter
} from 'lucide-react';

const GROUP_ORDER = ['Body', 'Doors', 'Glass', 'Lighting', 'Wheels', 'Interior', 'Exhaust'];

function typeIcon(type: ScenePart['type']) {
  switch (type) {
    case 'glass': return <Disc size={11} className="text-[#88aacc]" />;
    case 'wheel': return <Disc size={11} className="text-[#888]" />;
    case 'rim': return <Disc size={11} className="text-[#aaa]" />;
    case 'light': return <Lightbulb size={11} className="text-[#ffdd88]" />;
    case 'exhaust': return <Wind size={11} className="text-[#999]" />;
    case 'interior': return <Box size={11} className="text-[#bb88cc]" />;
    default: return <Box size={11} className="text-[#5b9dff]" />;
  }
}

interface PartRowProps {
  part: ScenePart;
}

function PartRow({ part }: PartRowProps) {
  const selectedId = useSceneStore(s => s.selectedId);
  const selectPart = useSceneStore(s => s.selectPart);
  const toggleVisibility = useSceneStore(s => s.toggleVisibility);
  const toggleLock = useSceneStore(s => s.toggleLock);

  const isSelected = selectedId === part.id;

  return (
    <div
      className={cn(
        'flex items-center gap-1 px-2 py-[2px] cursor-pointer group text-[11px]',
        isSelected ? 'bg-[#1a3055] text-[#7ab8ff]' : 'text-[#ccc] hover:bg-[#2e2e2e]'
      )}
      style={{ paddingLeft: '24px' }}
      onClick={() => selectPart(isSelected ? null : part.id)}
    >
      <span className="flex-shrink-0">{typeIcon(part.type)}</span>
      <span className={cn('flex-1 truncate font-mono', !part.visible && 'opacity-40 line-through')}>
        {part.name}
      </span>
      {/* Controls – show on hover or when active */}
      <button
        className={cn('flex-shrink-0 opacity-0 group-hover:opacity-100 hover:text-white transition-opacity',
          !part.visible && 'opacity-60 text-[#555]')}
        onClick={e => { e.stopPropagation(); toggleVisibility(part.id); }}
        title="Toggle visibility"
      >
        {part.visible ? <Eye size={11} /> : <EyeOff size={11} />}
      </button>
      <button
        className={cn('flex-shrink-0 opacity-0 group-hover:opacity-100 hover:text-white transition-opacity',
          part.locked && 'opacity-60 text-[#e8a020]')}
        onClick={e => { e.stopPropagation(); toggleLock(part.id); }}
        title="Toggle lock"
      >
        {part.locked ? <Lock size={11} /> : <Unlock size={11} />}
      </button>
      {/* Material color swatch */}
      <div
        className="w-[10px] h-[10px] rounded-sm flex-shrink-0 border border-[#444]"
        style={{ background: part.material.color }}
      />
    </div>
  );
}

interface GroupRowProps {
  group: string;
  parts: ScenePart[];
}

function GroupRow({ group, parts }: GroupRowProps) {
  const [expanded, setExpanded] = useState(true);
  const toggleVisibility = useSceneStore(s => s.toggleVisibility);

  const allVisible = parts.every(p => p.visible);

  function toggleGroupVisibility(e: React.MouseEvent) {
    e.stopPropagation();
    parts.forEach(p => {
      if (p.visible !== !allVisible) toggleVisibility(p.id);
    });
  }

  return (
    <div>
      <div
        className="flex items-center gap-1 px-2 py-[3px] cursor-pointer hover:bg-[#2e2e2e] group"
        onClick={() => setExpanded(e => !e)}
      >
        <span className="text-[#666]">
          {expanded ? <ChevronDown size={11} /> : <ChevronRight size={11} />}
        </span>
        <span className="text-[11px] text-[#aaa] font-mono font-semibold flex-1 uppercase tracking-wider">
          {group}
        </span>
        <span className="text-[10px] text-[#555] font-mono">{parts.length}</span>
        <button
          className="opacity-0 group-hover:opacity-70 hover:opacity-100 transition-opacity ml-1"
          onClick={toggleGroupVisibility}
          title="Toggle group visibility"
        >
          {allVisible ? <Eye size={11} className="text-[#aaa]" /> : <EyeOff size={11} className="text-[#555]" />}
        </button>
      </div>
      {expanded && (
        <div>
          {parts.map(p => <PartRow key={p.id} part={p} />)}
        </div>
      )}
    </div>
  );
}

export function SceneCollectionPanel() {
  const parts = useSceneStore(s => s.parts);
  const [search, setSearch] = useState('');

  const filtered = search
    ? parts.filter(p => p.name.toLowerCase().includes(search.toLowerCase()))
    : parts;

  const groups: Record<string, ScenePart[]> = {};
  for (const part of filtered) {
    if (!groups[part.group]) groups[part.group] = [];
    groups[part.group].push(part);
  }

  const orderedGroups = [...GROUP_ORDER.filter(g => groups[g]), ...Object.keys(groups).filter(g => !GROUP_ORDER.includes(g))];

  return (
    <div className="flex flex-col h-full" style={{ background: '#242424', borderLeft: '1px solid #3b3b3b' }}>
      {/* Header */}
      <div className="flex items-center justify-between px-2 py-1 border-b border-[#3b3b3b]">
        <span className="text-[11px] font-semibold text-[#e8e8e8] uppercase tracking-wider">Scene Collection</span>
        <div className="flex items-center gap-1">
          <Filter size={11} className="text-[#666]" />
        </div>
      </div>

      {/* Search */}
      <div className="px-2 py-1 border-b border-[#3b3b3b]">
        <div className="flex items-center gap-1 px-1 py-0.5 rounded" style={{ background: '#1a1a1a', border: '1px solid #3b3b3b' }}>
          <Search size={10} className="text-[#555]" />
          <input
            type="text"
            placeholder="Filter objects..."
            value={search}
            onChange={e => setSearch(e.target.value)}
            className="flex-1 bg-transparent text-[11px] text-[#ccc] outline-none placeholder-[#444] font-mono"
          />
        </div>
      </div>

      {/* Scene root label */}
      <div className="flex items-center gap-1 px-2 py-[3px] border-b border-[#3b3b3b]">
        <ChevronDown size={11} className="text-[#666]" />
        <Box size={11} className="text-[#e8a020]" />
        <span className="text-[11px] text-[#ddd] font-mono font-semibold">Scene</span>
        <span className="ml-1 text-[11px] text-[#555] font-mono">▸ Car</span>
      </div>

      {/* Parts list */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#3b3b3b #242424' }}>
        {orderedGroups.map(group => (
          <GroupRow key={group} group={group} parts={groups[group]} />
        ))}
        {filtered.length === 0 && (
          <div className="text-[11px] text-[#555] px-3 py-4 text-center font-mono">
            No objects match "{search}"
          </div>
        )}
      </div>

      {/* Footer stats */}
      <div className="px-2 py-1 border-t border-[#3b3b3b]">
        <span className="text-[10px] text-[#555] font-mono">
          {parts.filter(p => p.visible).length} visible · {parts.filter(p => p.locked).length} locked · {parts.length} total
        </span>
      </div>
    </div>
  );
}
