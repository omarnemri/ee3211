import React from 'react';
import { FileBox, Plus, X, FolderOpen, Calendar, Box, Sparkles } from 'lucide-react';
import { useListProjects, useCreateProject, Project } from '@workspace/api-client-react';

interface ProjectsModalProps {
  onClose: () => void;
  onSelectProject: (project: Project) => void;
}

export function ProjectsModal({ onClose, onSelectProject }: ProjectsModalProps) {
  const { data: projects = [], isLoading } = useListProjects();
  const createProject = useCreateProject();

  const handleCreate = () => {
    createProject.mutate({
      data: {
        name: `New Project ${projects.length + 1}`,
        description: 'Automotive Design Project',
        workspace: 'Modeling'
      }
    }, {
      onSuccess: (newProject) => {
        onSelectProject(newProject);
      }
    });
  };

  return (
    <div className="fixed inset-0 z-[100] bg-black/60 backdrop-blur-sm flex items-center justify-center p-4">
      <div className="bg-[#202124] border border-[#3a3a3a] rounded-sm shadow-2xl w-full max-w-4xl flex flex-col max-h-[85vh] overflow-hidden animate-in fade-in zoom-in duration-200">
        
        {/* Header */}
        <div className="h-12 bg-[#1d1d1d] border-b border-[#3a3a3a] flex items-center justify-between px-4 shrink-0">
          <div className="flex items-center gap-2 text-foreground font-semibold text-[14px]">
            <FileBox size={16} className="text-accent" />
            Project Manager
          </div>
          <button 
            onClick={onClose}
            className="text-muted-foreground hover:text-white p-1 rounded-sm hover:bg-[#333] transition-colors"
          >
            <X size={18} />
          </button>
        </div>

        {/* Content */}
        <div className="flex flex-1 overflow-hidden">
          
          {/* Sidebar */}
          <div className="w-48 bg-[#1a1a1c] border-r border-[#3a3a3a] p-3 flex flex-col gap-1">
            <button className="flex items-center gap-2 w-full text-left px-3 py-2 text-[12px] bg-[#2a2a2a] text-white rounded-sm border border-[#3a3a3a]">
              <FolderOpen size={14} /> Recent Projects
            </button>
            <button className="flex items-center gap-2 w-full text-left px-3 py-2 text-[12px] text-muted-foreground hover:text-white hover:bg-[#2a2a2a] rounded-sm transition-colors">
              <Sparkles size={14} /> AI Generations
            </button>
            <div className="flex-1" />
            <button 
              onClick={handleCreate}
              disabled={createProject.isPending}
              className="flex items-center justify-center gap-2 w-full px-3 py-2 text-[12px] bg-accent text-white rounded-sm hover:bg-accent/90 transition-colors"
            >
              <Plus size={14} /> {createProject.isPending ? 'Creating...' : 'New Project'}
            </button>
          </div>

          {/* Grid Area */}
          <div className="flex-1 bg-[#202124] p-6 overflow-y-auto custom-scrollbar">
            {isLoading ? (
              <div className="flex items-center justify-center h-full text-muted-foreground text-sm">
                Loading projects...
              </div>
            ) : projects.length === 0 ? (
              <div className="flex flex-col items-center justify-center h-full text-muted-foreground">
                <Box size={48} className="opacity-20 mb-4" />
                <p className="text-sm mb-4">No projects found.</p>
                <button 
                  onClick={handleCreate}
                  className="bg-accent text-white px-4 py-2 rounded-sm text-[12px] font-medium"
                >
                  Create Your First Project
                </button>
              </div>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 lg:grid-cols-3 gap-4">
                {projects.map(project => (
                  <div 
                    key={project.id}
                    onClick={() => onSelectProject(project)}
                    className="group bg-[#2a2a2a] border border-[#3a3a3a] rounded-sm overflow-hidden hover:border-accent hover:shadow-[0_0_15px_rgba(77,141,255,0.15)] cursor-pointer transition-all"
                  >
                    <div className="aspect-[16/9] bg-[#1a1a1c] relative">
                      {project.thumbnailUrl ? (
                        <img src={project.thumbnailUrl} alt={project.name} className="w-full h-full object-cover" />
                      ) : (
                        <div className="absolute inset-0 flex items-center justify-center text-muted-foreground/30">
                          <Box size={32} />
                        </div>
                      )}
                      <div className="absolute top-2 right-2 bg-black/60 backdrop-blur text-[10px] px-2 py-0.5 rounded text-white font-mono border border-white/10">
                        {project.status.toUpperCase()}
                      </div>
                    </div>
                    <div className="p-3">
                      <h3 className="text-[13px] font-semibold text-white mb-1 truncate">{project.name}</h3>
                      <p className="text-[11px] text-muted-foreground line-clamp-1 mb-2">
                        {project.description || 'No description'}
                      </p>
                      <div className="flex items-center text-[10px] text-muted-foreground font-mono">
                        <Calendar size={10} className="mr-1.5" />
                        {new Date(project.updatedAt).toLocaleDateString()}
                      </div>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>

        </div>
      </div>
    </div>
  );
}
