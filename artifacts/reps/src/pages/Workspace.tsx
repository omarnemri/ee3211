import React, { useState, useEffect } from 'react';
import { Panel, PanelGroup, PanelResizeHandle } from 'react-resizable-panels';
import { motion, AnimatePresence } from 'framer-motion';
import { TopBar, LeftSidebar } from '@/components/layout/ShellComponents';
import { Viewport } from '@/components/viewport/Viewport';
import { SceneCollectionPanel } from '@/components/panels/SceneCollectionPanel';
import { PropertiesPanel } from '@/components/panels/PropertiesPanel';
import { BottomPanel } from '@/components/panels/BottomPanel';
import { AIAssistant } from '@/components/panels/AIAssistant';
import { ProjectsModal } from '@/components/modals/ProjectsModal';
import { useListProjects, Project } from '@workspace/api-client-react';
import { useSceneStore } from '@/store/sceneStore';

export function Workspace() {
  const [activeProject, setActiveProject] = useState<Project | null>(null);
  const [isProjectsModalOpen, setIsProjectsModalOpen] = useState(false);
  const [isAIPanelOpen, setIsAIPanelOpen] = useState(false);

  const { data: projects = [] } = useListProjects();

  const setActiveTool = useSceneStore(s => s.setActiveTool);
  const undo = useSceneStore(s => s.undo);
  const redo = useSceneStore(s => s.redo);
  const pushHistory = useSceneStore(s => s.pushHistory);
  const selectPart = useSceneStore(s => s.selectPart);

  useEffect(() => {
    if (projects.length > 0 && !activeProject) {
      setActiveProject(projects[0]);
      setIsProjectsModalOpen(false);
    } else if (projects.length === 0 && !isProjectsModalOpen) {
      setIsProjectsModalOpen(true);
    }
  }, [projects, activeProject, isProjectsModalOpen]);

  // Global keyboard shortcuts
  useEffect(() => {
    const handleKeyDown = (e: KeyboardEvent) => {
      const tag = (e.target as HTMLElement)?.tagName?.toLowerCase();
      const isInput = tag === 'input' || tag === 'textarea' || tag === 'select';

      if (!isInput) {
        if (e.key === 'g' || e.key === 'G') { e.preventDefault(); pushHistory(); setActiveTool('move'); }
        if (e.key === 'r' || e.key === 'R') { e.preventDefault(); pushHistory(); setActiveTool('rotate'); }
        if (e.key === 's' || e.key === 'S') { e.preventDefault(); pushHistory(); setActiveTool('scale'); }
        if (e.key === 'w' || e.key === 'W') { e.preventDefault(); setActiveTool('select'); }
        if (e.key === 'Escape') { selectPart(null); setActiveTool('select'); }
      }

      if ((e.ctrlKey || e.metaKey) && e.key === 'z') {
        e.preventDefault();
        if (e.shiftKey) redo(); else undo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'y') {
        e.preventDefault();
        redo();
      }
      if ((e.ctrlKey || e.metaKey) && e.key === 'a') {
        e.preventDefault();
        setIsAIPanelOpen(prev => !prev);
      }
    };
    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [setActiveTool, undo, redo, pushHistory, selectPart]);

  return (
    <div className="h-[100dvh] w-full flex flex-col overflow-hidden" style={{ background: '#1e1e1e', color: '#e8e8e8' }}>
      <TopBar
        activeProject={activeProject}
        onOpenProjects={() => setIsProjectsModalOpen(true)}
      />

      <div className="flex-1 flex overflow-hidden">
        <LeftSidebar />

        <div className="flex-1 h-full overflow-hidden relative">
          <PanelGroup direction="horizontal">
            {/* Viewport + Bottom Panel */}
            <Panel defaultSize={75} minSize={30}>
              <PanelGroup direction="vertical">
                <Panel defaultSize={82} minSize={50}>
                  <Viewport />
                </Panel>

                <PanelResizeHandle
                  className="h-[3px] cursor-ns-resize transition-colors"
                  style={{ background: '#3b3b3b' }}
                  onMouseEnter={e => ((e.target as HTMLElement).style.background = '#5b9dff')}
                  onMouseLeave={e => ((e.target as HTMLElement).style.background = '#3b3b3b')}
                />

                <Panel defaultSize={18} minSize={8} collapsible>
                  <BottomPanel />
                </Panel>
              </PanelGroup>
            </Panel>

            <PanelResizeHandle
              className="w-[3px] cursor-ew-resize transition-colors"
              style={{ background: '#3b3b3b' }}
              onMouseEnter={e => ((e.target as HTMLElement).style.background = '#5b9dff')}
              onMouseLeave={e => ((e.target as HTMLElement).style.background = '#3b3b3b')}
            />

            {/* Right Panels */}
            <Panel defaultSize={25} minSize={18}>
              <PanelGroup direction="vertical">
                <Panel defaultSize={40} minSize={15}>
                  <SceneCollectionPanel />
                </Panel>

                <PanelResizeHandle
                  className="h-[3px] cursor-ns-resize"
                  style={{ background: '#3b3b3b' }}
                />

                <Panel defaultSize={60} minSize={30}>
                  <PropertiesPanel />
                </Panel>
              </PanelGroup>
            </Panel>
          </PanelGroup>

          {/* AI Assistant slide-in */}
          <AnimatePresence>
            {isAIPanelOpen && (
              <motion.div
                initial={{ x: '100%', opacity: 0 }}
                animate={{ x: 0, opacity: 1 }}
                exit={{ x: '100%', opacity: 0 }}
                transition={{ type: 'spring', damping: 25, stiffness: 200 }}
                className="absolute top-0 right-0 bottom-0 w-[350px] z-40"
              >
                <AIAssistant />
              </motion.div>
            )}
          </AnimatePresence>

          {!isAIPanelOpen && (
            <button
              onClick={() => setIsAIPanelOpen(true)}
              className="absolute top-4 right-4 z-30 p-2 rounded-full shadow-lg transition-all hover:scale-110"
              style={{ background: 'rgba(29,29,29,0.85)', border: '1px solid #3a5a8a', color: '#5b9dff' }}
              title="Open AI Assistant (Cmd/Ctrl + A)"
            >
              <svg width="20" height="20" viewBox="0 0 24 24" fill="none" stroke="currentColor" strokeWidth="1.5" strokeLinecap="round">
                <path d="M9.937 15.5A2 2 0 0 0 8.5 14.063l-6.135-1.582a.5.5 0 0 1 0-.962L8.5 9.936A2 2 0 0 0 9.937 8.5l1.582-6.135a.5.5 0 0 1 .963 0L14.063 8.5A2 2 0 0 0 15.5 9.937l6.135 1.581a.5.5 0 0 1 0 .964L15.5 14.063a2 2 0 0 0-1.437 1.437l-1.582 6.135a.5.5 0 0 1-.963 0z" />
              </svg>
            </button>
          )}
        </div>
      </div>

      {isProjectsModalOpen && (
        <ProjectsModal
          onClose={() => setIsProjectsModalOpen(false)}
          onSelectProject={(p) => {
            setActiveProject(p);
            setIsProjectsModalOpen(false);
          }}
        />
      )}
    </div>
  );
}
