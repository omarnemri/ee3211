import React, { useState } from 'react';
import { Sparkles, Loader2 } from 'lucide-react';
import { useCreateGeneration, useGetRecentGenerations } from '@workspace/api-client-react';

interface AIAssistantProps {
  projectId?: number;
}

export function AIAssistant({ projectId = 1 }: AIAssistantProps) {
  const [prompt, setPrompt] = useState('');
  const createGeneration = useCreateGeneration();
  const { data: recentGenerations = [], refetch } = useGetRecentGenerations();

  const handleGenerate = (operation: string = 'Generate') => {
    if (!prompt.trim()) return;
    
    createGeneration.mutate(
      { 
        data: { projectId, prompt, operation: operation as any }
      },
      {
        onSuccess: () => {
          setPrompt('');
          refetch();
        }
      }
    );
  };

  const operations = [
    { label: 'Improve Aerodynamics', op: 'ImproveAerodynamics' },
    { label: 'Generate Rim Design', op: 'GenerateRimDesign' },
    { label: 'Generate Interior', op: 'GenerateInterior' },
    { label: 'Generate Headlights', op: 'GenerateHeadlights' },
    { label: 'Generate Body Kit', op: 'GenerateBodyKit' },
    { label: 'Generate Diffuser', op: 'GenerateDiffuser' },
    { label: 'Generate Spoiler', op: 'GenerateSpoiler' },
    { label: 'Generate Materials', op: 'GenerateMaterials' },
  ];

  return (
    <div className="h-full w-full bg-[#202124] border-l border-accent/20 flex flex-col shadow-[-10px_0_30px_rgba(0,0,0,0.5)] z-50 text-foreground overflow-hidden">
      <div className="h-10 bg-[#1d1d1d] border-b border-border flex items-center px-4 shrink-0">
        <Sparkles size={16} className="text-accent mr-2" />
        <h2 className="text-[13px] font-semibold text-white tracking-wide">AI Assistant</h2>
      </div>

      <div className="flex-1 overflow-y-auto p-4 custom-scrollbar">
        <div className="space-y-4">
          
          <div className="bg-[#2a2a2a] border border-[#3a3a3a] p-3 rounded-sm">
            <textarea
              className="w-full bg-[#1a1a1a] border border-[#3a3a3a] rounded-sm p-2 text-[12px] text-foreground focus:outline-none focus:border-accent resize-none placeholder:text-muted-foreground/50"
              rows={4}
              placeholder="Describe your dream car or modification... (e.g. 'Aggressive carbon fiber widebody kit with modern LED split headlights')"
              value={prompt}
              onChange={(e) => setPrompt(e.target.value)}
            />
            
            <div className="flex gap-2 mt-3">
              <button 
                onClick={() => handleGenerate('Generate')}
                disabled={createGeneration.isPending || !prompt.trim()}
                className="flex-1 bg-accent text-white hover:bg-accent/90 disabled:opacity-50 py-1.5 rounded-sm text-[12px] font-medium flex items-center justify-center gap-2 transition-colors"
              >
                {createGeneration.isPending ? <Loader2 size={14} className="animate-spin" /> : <Sparkles size={14} />}
                Generate
              </button>
              <button 
                onClick={() => handleGenerate('Refine')}
                disabled={createGeneration.isPending || !prompt.trim()}
                className="flex-1 bg-[#3a3a3a] text-white hover:bg-[#4a4a4a] disabled:opacity-50 py-1.5 rounded-sm text-[12px] font-medium transition-colors"
              >
                Refine
              </button>
            </div>
          </div>

          <div>
            <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-2 px-1">Quick Operations</h3>
            <div className="grid grid-cols-2 gap-1.5">
              {operations.map(op => (
                <button
                  key={op.op}
                  onClick={() => {
                    if (!prompt) setPrompt(`Applying ${op.label.toLowerCase()}...`);
                    handleGenerate(op.op);
                  }}
                  className="bg-[#2a2a2a] hover:bg-[#333] border border-[#3a3a3a] hover:border-[#4a4a4a] text-muted-foreground hover:text-foreground py-1.5 px-2 rounded-sm text-[11px] text-left transition-colors truncate"
                >
                  {op.label}
                </button>
              ))}
            </div>
          </div>

          {recentGenerations.length > 0 && (
            <div className="pt-4 border-t border-[#3a3a3a]">
              <h3 className="text-[11px] uppercase tracking-wider text-muted-foreground font-semibold mb-2 px-1">Recent Activity</h3>
              <div className="space-y-2">
                {recentGenerations.slice(0, 5).map(gen => (
                  <div key={gen.id} className="bg-[#2a2a2a] p-2 rounded-sm border border-[#3a3a3a] text-[11px]">
                    <div className="flex justify-between items-start mb-1">
                      <span className="font-semibold text-accent">{gen.operation}</span>
                      <span className={`px-1.5 rounded-[2px] text-[9px] ${
                        gen.status === 'completed' ? 'bg-green-500/20 text-green-400' :
                        gen.status === 'processing' ? 'bg-blue-500/20 text-blue-400' :
                        gen.status === 'failed' ? 'bg-red-500/20 text-red-400' :
                        'bg-gray-500/20 text-gray-400'
                      }`}>
                        {gen.status}
                      </span>
                    </div>
                    <p className="text-muted-foreground truncate">{gen.prompt}</p>
                  </div>
                ))}
              </div>
            </div>
          )}

        </div>
      </div>
    </div>
  );
}
