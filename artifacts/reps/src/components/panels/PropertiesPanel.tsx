import React, { useState } from 'react';
import { useSceneStore, PartMaterial } from '@/store/sceneStore';
import {
  Box, Layers, Sliders, Move, RotateCcw, Scaling,
  ChevronDown, ChevronRight, Sparkles, Download
} from 'lucide-react';
import { cn } from '@/lib/utils';

// ── helpers ──────────────────────────────────────────────────────────────────

function Section({ label, defaultOpen = true, children }: {
  label: string; defaultOpen?: boolean; children: React.ReactNode;
}) {
  const [open, setOpen] = useState(defaultOpen);
  return (
    <div style={{ borderBottom: '1px solid #333' }}>
      <div
        className="flex items-center gap-1 px-2 py-[3px] cursor-pointer select-none hover:bg-[#2a2a2a]"
        onClick={() => setOpen(o => !o)}
        style={{ background: '#1e1e1e' }}
      >
        {open ? <ChevronDown size={10} className="text-[#666]" /> : <ChevronRight size={10} className="text-[#666]" />}
        <span className="text-[10px] font-semibold text-[#ccc] uppercase tracking-wider">{label}</span>
      </div>
      {open && <div className="py-1">{children}</div>}
    </div>
  );
}

function Row({ label, children }: { label: string; children: React.ReactNode }) {
  return (
    <div className="flex items-center px-2 py-[2px] gap-2">
      <span className="text-[10px] text-[#888] font-mono w-[90px] flex-shrink-0 truncate">{label}</span>
      <div className="flex-1 min-w-0">{children}</div>
    </div>
  );
}

interface SliderProps {
  value: number;
  min?: number;
  max?: number;
  step?: number;
  onChange: (v: number) => void;
  color?: string;
}

function BlenderSlider({ value, min = 0, max = 1, step = 0.001, onChange, color }: SliderProps) {
  return (
    <div className="relative flex items-center h-[18px] rounded-sm overflow-hidden" style={{ background: '#1a1a1a', border: '1px solid #3b3b3b' }}>
      <div
        className="absolute inset-0 rounded-sm transition-none"
        style={{ width: `${((value - min) / (max - min)) * 100}%`, background: color ?? '#3a5a8a', opacity: 0.6 }}
      />
      <input
        type="range"
        min={min} max={max} step={step}
        value={value}
        onChange={e => onChange(parseFloat(e.target.value))}
        className="absolute inset-0 w-full opacity-0 cursor-ew-resize"
      />
      <span className="relative z-10 w-full text-center text-[10px] text-[#ddd] font-mono select-none pointer-events-none">
        {value.toFixed(3)}
      </span>
    </div>
  );
}

// ── Tab system ────────────────────────────────────────────────────────────────

const TABS = [
  { id: 'object', icon: Box, label: 'Object' },
  { id: 'material', icon: Layers, label: 'Material' },
  { id: 'transform', icon: Move, label: 'Transform' },
  { id: 'ai', icon: Sparkles, label: 'AI' },
  { id: 'export', icon: Download, label: 'Export' },
];

// ── Object tab ────────────────────────────────────────────────────────────────

function ObjectTab() {
  const part = useSceneStore(s => s.getSelectedPart());
  if (!part) return <div className="text-[11px] text-[#555] px-3 py-6 text-center font-mono">No object selected.<br />Click a part in the viewport.</div>;
  return (
    <div>
      <Section label="Identity">
        <Row label="Name"><span className="text-[11px] text-[#ddd] font-mono">{part.name}</span></Row>
        <Row label="Group"><span className="text-[11px] text-[#aaa] font-mono">{part.group}</span></Row>
        <Row label="Type"><span className="text-[11px] text-[#aaa] font-mono capitalize">{part.type}</span></Row>
        <Row label="ID"><span className="text-[10px] text-[#666] font-mono">{part.id}</span></Row>
      </Section>
      <Section label="Visibility">
        <Row label="Visible">
          <button
            className={cn('text-[10px] font-mono px-2 py-0.5 rounded', part.visible ? 'bg-[#1a3055] text-[#5b9dff]' : 'bg-[#2a2a2a] text-[#666]')}
            onClick={() => useSceneStore.getState().toggleVisibility(part.id)}
          >
            {part.visible ? 'Shown' : 'Hidden'}
          </button>
        </Row>
        <Row label="Locked">
          <button
            className={cn('text-[10px] font-mono px-2 py-0.5 rounded', part.locked ? 'bg-[#3a2a10] text-[#e8a020]' : 'bg-[#2a2a2a] text-[#666]')}
            onClick={() => useSceneStore.getState().toggleLock(part.id)}
          >
            {part.locked ? 'Locked' : 'Unlocked'}
          </button>
        </Row>
      </Section>
    </div>
  );
}

// ── Transform tab ─────────────────────────────────────────────────────────────

function TransformTab() {
  const part = useSceneStore(s => s.getSelectedPart());
  const updateTransform = useSceneStore(s => s.updateTransform);
  const pushHistory = useSceneStore(s => s.pushHistory);

  if (!part) return <div className="text-[11px] text-[#555] px-3 py-6 text-center font-mono">No object selected.</div>;

  function XYZInput({ label, values, onChange, step = 0.01 }: {
    label: string;
    values: [number, number, number];
    onChange: (v: [number, number, number]) => void;
    step?: number;
  }) {
    return (
      <Row label={label}>
        <div className="flex gap-1">
          {(['X', 'Y', 'Z'] as const).map((axis, i) => (
            <div key={axis} className="flex-1">
              <div className="flex items-center gap-0.5">
                <span className="text-[9px] font-bold" style={{ color: axis === 'X' ? '#ff5555' : axis === 'Y' ? '#55cc55' : '#5599ff' }}>{axis}</span>
                <input
                  type="number"
                  step={step}
                  value={values[i].toFixed(3)}
                  onChange={e => {
                    const v = [...values] as [number, number, number];
                    v[i] = parseFloat(e.target.value) || 0;
                    pushHistory();
                    onChange(v);
                  }}
                  className="w-full text-[10px] font-mono text-[#ddd] bg-[#1a1a1a] border border-[#3b3b3b] rounded px-1 py-0.5 outline-none focus:border-[#5b9dff]"
                />
              </div>
            </div>
          ))}
        </div>
      </Row>
    );
  }

  const degRot = part.rotation.map(r => r * 180 / Math.PI) as [number, number, number];

  return (
    <div>
      <Section label="Location">
        <XYZInput
          label="Position"
          values={part.position}
          onChange={v => updateTransform(part.id, { position: v })}
        />
      </Section>
      <Section label="Rotation">
        <XYZInput
          label="Rotation °"
          values={degRot}
          step={0.5}
          onChange={v => updateTransform(part.id, { rotation: v.map(d => d * Math.PI / 180) as [number, number, number] })}
        />
      </Section>
      <Section label="Scale">
        <XYZInput
          label="Scale"
          values={part.scale}
          step={0.01}
          onChange={v => updateTransform(part.id, { scale: v })}
        />
      </Section>
      <div className="px-2 py-2">
        <button
          className="w-full text-[10px] font-mono text-[#888] bg-[#1e1e1e] border border-[#3b3b3b] rounded py-1 hover:bg-[#2a2a2a] hover:text-[#ccc]"
          onClick={() => {
            pushHistory();
            updateTransform(part.id, { position: [0, 0, 0], rotation: [0, 0, 0], scale: [1, 1, 1] });
          }}
        >
          Reset Transform
        </button>
      </div>
    </div>
  );
}

// ── Material tab ──────────────────────────────────────────────────────────────

function MaterialTab() {
  const part = useSceneStore(s => s.getSelectedPart());
  const updateMaterial = useSceneStore(s => s.updateMaterial);

  if (!part) return <div className="text-[11px] text-[#555] px-3 py-6 text-center font-mono">No object selected.</div>;

  const m = part.material;
  const update = (key: keyof PartMaterial, value: number | string | boolean) => {
    updateMaterial(part.id, { [key]: value });
  };

  return (
    <div>
      <Section label="Base">
        <Row label="Base Color">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={m.color}
              onChange={e => update('color', e.target.value)}
              className="w-8 h-5 rounded cursor-pointer border border-[#444] bg-transparent"
              title="Base color"
            />
            <span className="text-[10px] font-mono text-[#aaa]">{m.color.toUpperCase()}</span>
          </div>
        </Row>
      </Section>

      <Section label="Surface">
        <Row label="Metallic">
          <BlenderSlider value={m.metallic} onChange={v => update('metallic', v)} color="#4a6a9a" />
        </Row>
        <Row label="Roughness">
          <BlenderSlider value={m.roughness} onChange={v => update('roughness', v)} color="#5a5a3a" />
        </Row>
      </Section>

      <Section label="Clear Coat">
        <Row label="Clear Coat">
          <BlenderSlider value={m.clearCoat} onChange={v => update('clearCoat', v)} color="#2a5a4a" />
        </Row>
        <Row label="CC Roughness">
          <BlenderSlider value={m.clearCoatRoughness} onChange={v => update('clearCoatRoughness', v)} color="#3a4a2a" />
        </Row>
      </Section>

      <Section label="Transmission / Glass" defaultOpen={part.type === 'glass'}>
        <Row label="Transmission">
          <BlenderSlider value={m.transmission} onChange={v => update('transmission', v)} color="#2a4a6a" />
        </Row>
        <Row label="Opacity">
          <BlenderSlider value={m.opacity} onChange={v => update('opacity', v)} color="#4a3a5a" />
        </Row>
      </Section>

      <Section label="Emission">
        <Row label="Emissive">
          <div className="flex items-center gap-2">
            <input
              type="color"
              value={m.emissive}
              onChange={e => update('emissive', e.target.value)}
              className="w-8 h-5 rounded cursor-pointer border border-[#444] bg-transparent"
            />
            <span className="text-[10px] font-mono text-[#aaa]">{m.emissive.toUpperCase()}</span>
          </div>
        </Row>
        <Row label="Intensity">
          <BlenderSlider value={m.emissiveIntensity} min={0} max={5} step={0.01} onChange={v => update('emissiveIntensity', v)} color="#5a3a2a" />
        </Row>
      </Section>

      <Section label="Display" defaultOpen={false}>
        <Row label="Wireframe">
          <button
            className={cn('text-[10px] font-mono px-2 py-0.5 rounded', m.wireframe ? 'bg-[#1a3055] text-[#5b9dff]' : 'bg-[#2a2a2a] text-[#666]')}
            onClick={() => update('wireframe', !m.wireframe)}
          >
            {m.wireframe ? 'On' : 'Off'}
          </button>
        </Row>
      </Section>

      {/* Presets */}
      <Section label="Material Presets" defaultOpen={false}>
        {([
          ['Car Paint (Red)', { color: '#C0392B', metallic: 0.1, roughness: 0.15, clearCoat: 0.95, clearCoatRoughness: 0.05 }],
          ['Car Paint (Black)', { color: '#101010', metallic: 0.05, roughness: 0.2, clearCoat: 0.9, clearCoatRoughness: 0.05 }],
          ['Carbon Fiber', { color: '#0a0a0a', metallic: 0.6, roughness: 0.12, clearCoat: 0.8, clearCoatRoughness: 0.08 }],
          ['Chrome', { color: '#d8d8d8', metallic: 1.0, roughness: 0.04, clearCoat: 0, clearCoatRoughness: 0 }],
          ['Matte Black', { color: '#111', metallic: 0, roughness: 0.95, clearCoat: 0, clearCoatRoughness: 0 }],
          ['Gold', { color: '#d4a017', metallic: 1.0, roughness: 0.1, clearCoat: 0, clearCoatRoughness: 0 }],
        ] as [string, Partial<PartMaterial>][]).map(([name, preset]) => (
          <div key={name} className="px-2">
            <button
              className="w-full text-left text-[10px] font-mono text-[#aaa] hover:text-[#fff] bg-[#1e1e1e] hover:bg-[#2a2a2a] border border-[#333] rounded px-2 py-1 mb-1"
              onClick={() => updateMaterial(part.id, preset)}
            >
              {name}
            </button>
          </div>
        ))}
      </Section>
    </div>
  );
}

// ── AI tab ────────────────────────────────────────────────────────────────────

function AITab() {
  const addAiHistory = useSceneStore(s => s.addAiHistory);
  const [prompt, setPrompt] = useState('');
  const [generating, setGenerating] = useState<string | null>(null);

  async function generate(part: string, defaultPrompt: string) {
    const finalPrompt = prompt || defaultPrompt;
    setGenerating(part);
    addAiHistory(finalPrompt, part);
    try {
      await fetch('/api/generations', {
        method: 'POST',
        headers: { 'Content-Type': 'application/json' },
        body: JSON.stringify({ prompt: finalPrompt, operation: part, projectId: 1 }),
      });
    } catch {}
    setTimeout(() => setGenerating(null), 2000);
  }

  const aiParts = [
    { id: 'body', label: 'Generate Body', prompt: 'High performance GT coupe body' },
    { id: 'wheels', label: 'Generate Wheels', prompt: 'Forged 20-inch alloy rims' },
    { id: 'interior', label: 'Generate Interior', prompt: 'Racing bucket seat interior' },
    { id: 'headlights', label: 'Generate Headlights', prompt: 'LED matrix headlight cluster' },
    { id: 'spoiler', label: 'Generate Spoiler', prompt: 'GT rear wing spoiler' },
    { id: 'diffuser', label: 'Generate Diffuser', prompt: 'Carbon fiber rear diffuser' },
    { id: 'paint', label: 'Generate Paint', prompt: 'Custom automotive paint shader' },
  ];

  return (
    <div>
      <Section label="Prompt">
        <div className="px-2 py-1">
          <textarea
            value={prompt}
            onChange={e => setPrompt(e.target.value)}
            placeholder="Describe what to generate..."
            rows={3}
            className="w-full text-[11px] font-mono text-[#ccc] bg-[#1a1a1a] border border-[#3b3b3b] rounded px-2 py-1 outline-none focus:border-[#5b9dff] resize-none placeholder-[#444]"
          />
        </div>
      </Section>
      <Section label="Generate">
        <div className="px-2 py-1 flex flex-col gap-1">
          {aiParts.map(({ id, label, prompt: defaultPrompt }) => (
            <button
              key={id}
              disabled={generating !== null}
              onClick={() => generate(id, defaultPrompt)}
              className={cn(
                'w-full text-[10px] font-mono rounded px-2 py-1.5 text-left flex items-center gap-2 transition-colors',
                generating === id
                  ? 'bg-[#1a2a4a] text-[#5b9dff] border border-[#3a5a8a]'
                  : 'bg-[#1e1e1e] text-[#aaa] border border-[#333] hover:bg-[#2a2a2a] hover:text-[#ddd]'
              )}
            >
              <Sparkles size={10} className={generating === id ? 'text-[#5b9dff] animate-pulse' : 'text-[#666]'} />
              {generating === id ? `Generating ${id}...` : label}
            </button>
          ))}
        </div>
      </Section>
    </div>
  );
}

// ── Export tab ────────────────────────────────────────────────────────────────

function ExportTab() {
  const [exporting, setExporting] = useState(false);

  async function exportGLB() {
    setExporting(true);
    try {
      const { GLTFExporter } = await import('three/examples/jsm/exporters/GLTFExporter.js');
      const THREE = await import('three');

      // Export the whole scene or just a placeholder message if no scene ref
      const exporter = new GLTFExporter();

      // Build a simple scene with the car as a group
      const scene = new THREE.Scene();
      const box = new THREE.Mesh(
        new THREE.BoxGeometry(1, 0.5, 2),
        new THREE.MeshStandardMaterial({ color: '#C0392B' })
      );
      scene.add(box);

      exporter.parse(scene, (result) => {
        const blob = new Blob([result as ArrayBuffer], { type: 'model/gltf-binary' });
        const url = URL.createObjectURL(blob);
        const a = document.createElement('a');
        a.href = url;
        a.download = 'car_export.glb';
        a.click();
        URL.revokeObjectURL(url);
        setExporting(false);
      }, (err) => { console.error(err); setExporting(false); }, { binary: true });
    } catch (e) {
      console.error(e);
      setExporting(false);
    }
  }

  return (
    <div>
      <Section label="Export Format">
        <div className="px-2 py-1 flex flex-col gap-1">
          {[
            { label: 'GLB (Binary GLTF)', fn: exportGLB },
          ].map(({ label, fn }) => (
            <button
              key={label}
              disabled={exporting}
              onClick={fn}
              className="w-full text-[10px] font-mono text-left bg-[#1e1e1e] text-[#aaa] border border-[#333] rounded px-2 py-1.5 hover:bg-[#2a2a2a] hover:text-[#ddd] flex items-center gap-2 disabled:opacity-50"
            >
              <Download size={10} />
              {exporting ? 'Exporting...' : `Export as ${label}`}
            </button>
          ))}
        </div>
        <div className="px-2 py-1">
          <label
            className="w-full text-[10px] font-mono text-left bg-[#1e1e1e] text-[#aaa] border border-[#333] rounded px-2 py-1.5 hover:bg-[#2a2a2a] hover:text-[#ddd] flex items-center gap-2 cursor-pointer"
          >
            <Download size={10} className="rotate-180" />
            Import GLB / GLTF
            <input
              type="file"
              accept=".glb,.gltf,.obj,.fbx,.stl"
              className="hidden"
              onChange={async e => {
                const file = e.target.files?.[0];
                if (!file) return;
                alert(`Import: ${file.name} — GLB import replaces the scene object. (Full GLB loader can be added in next iteration.)`);
              }}
            />
          </label>
        </div>
      </Section>
    </div>
  );
}

// ── Main panel ────────────────────────────────────────────────────────────────

export function PropertiesPanel() {
  const [activeTab, setActiveTab] = useState('material');
  const selectedPart = useSceneStore(s => s.getSelectedPart());

  return (
    <div className="flex h-full" style={{ background: '#242424', borderLeft: '1px solid #3b3b3b' }}>
      {/* Tab strip */}
      <div
        className="flex flex-col items-center py-1 gap-0.5"
        style={{ width: '28px', background: '#1e1e1e', borderRight: '1px solid #3b3b3b' }}
      >
        {TABS.map(({ id, icon: Icon, label }) => (
          <button
            key={id}
            title={label}
            onClick={() => setActiveTab(id)}
            className={cn(
              'w-6 h-6 flex items-center justify-center rounded transition-colors',
              activeTab === id ? 'bg-[#1a3055] text-[#5b9dff]' : 'text-[#666] hover:text-[#aaa]'
            )}
          >
            <Icon size={13} />
          </button>
        ))}
      </div>

      {/* Content */}
      <div className="flex-1 overflow-y-auto" style={{ scrollbarWidth: 'thin', scrollbarColor: '#3b3b3b #242424' }}>
        {/* Panel header */}
        <div className="px-2 py-1 border-b border-[#333]" style={{ background: '#1e1e1e' }}>
          <span className="text-[10px] font-semibold text-[#ccc] uppercase tracking-wider">
            {TABS.find(t => t.id === activeTab)?.label}
            {selectedPart && activeTab !== 'ai' && activeTab !== 'export' && (
              <span className="ml-1 text-[#555]">· {selectedPart.name}</span>
            )}
          </span>
        </div>

        {activeTab === 'object' && <ObjectTab />}
        {activeTab === 'material' && <MaterialTab />}
        {activeTab === 'transform' && <TransformTab />}
        {activeTab === 'ai' && <AITab />}
        {activeTab === 'export' && <ExportTab />}
      </div>
    </div>
  );
}
