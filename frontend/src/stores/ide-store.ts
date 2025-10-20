import { create } from 'zustand';
import { devtools, persist } from 'zustand/middleware';
import type { Project, ProjectFile, IDEConfig } from '@ganeshxploit/shared';

interface OpenFile extends ProjectFile {
  modified?: boolean;
}

interface IDEState {
  // UI State
  sidebarVisible: boolean;
  chatVisible: boolean;
  terminalVisible: boolean;
  
  // Project State
  currentProject: Project | null;
  projects: Project[];
  
  // File State
  openFiles: OpenFile[];
  activeFileId: string | null;
  
  // Configuration
  config: IDEConfig;
  
  // Actions
  setSidebarVisible: (visible: boolean) => void;
  setChatVisible: (visible: boolean) => void;
  setTerminalVisible: (visible: boolean) => void;
  
  setCurrentProject: (project: Project | null) => void;
  addProject: (project: Project) => void;
  updateProject: (projectId: string, updates: Partial<Project>) => void;
  deleteProject: (projectId: string) => void;
  
  openFile: (file: ProjectFile) => void;
  closeFile: (fileId: string) => void;
  setActiveFile: (fileId: string) => void;
  updateFileContent: (fileId: string, content: string) => void;
  saveFile: (fileId: string) => void;
  
  updateConfig: (updates: Partial<IDEConfig>) => void;
}

const defaultConfig: IDEConfig = {
  theme: 'dark',
  fontSize: 14,
  tabSize: 2,
  wordWrap: true,
  minimap: true,
  aiEnabled: true,
  autoSave: true,
  autoSaveDelay: 1000,
};

export const useIDEStore = create<IDEState>()(
  devtools(
    persist(
      (set, get) => ({
        // Initial State
        sidebarVisible: true,
        chatVisible: true,
        terminalVisible: false,
        
        currentProject: null,
        projects: [],
        
        openFiles: [],
        activeFileId: null,
        
        config: defaultConfig,
        
        // UI Actions
        setSidebarVisible: (visible) => 
          set({ sidebarVisible: visible }, false, 'setSidebarVisible'),
        
        setChatVisible: (visible) => 
          set({ chatVisible: visible }, false, 'setChatVisible'),
        
        setTerminalVisible: (visible) => 
          set({ terminalVisible: visible }, false, 'setTerminalVisible'),
        
        // Project Actions
        setCurrentProject: (project) => 
          set({ currentProject: project }, false, 'setCurrentProject'),
        
        addProject: (project) => 
          set((state) => ({ 
            projects: [...state.projects, project] 
          }), false, 'addProject'),
        
        updateProject: (projectId, updates) => 
          set((state) => ({
            projects: state.projects.map(p => 
              p.id === projectId ? { ...p, ...updates } : p
            ),
            currentProject: state.currentProject?.id === projectId 
              ? { ...state.currentProject, ...updates }
              : state.currentProject
          }), false, 'updateProject'),
        
        deleteProject: (projectId) => 
          set((state) => ({
            projects: state.projects.filter(p => p.id !== projectId),
            currentProject: state.currentProject?.id === projectId 
              ? null 
              : state.currentProject
          }), false, 'deleteProject'),
        
        // File Actions
        openFile: (file) => 
          set((state) => {
            const existingFile = state.openFiles.find(f => f.id === file.id);
            if (existingFile) {
              return { activeFileId: file.id };
            }
            
            return {
              openFiles: [...state.openFiles, { ...file, modified: false }],
              activeFileId: file.id
            };
          }, false, 'openFile'),
        
        closeFile: (fileId) => 
          set((state) => {
            const newOpenFiles = state.openFiles.filter(f => f.id !== fileId);
            let newActiveFileId = state.activeFileId;
            
            if (state.activeFileId === fileId) {
              newActiveFileId = newOpenFiles.length > 0 
                ? newOpenFiles[newOpenFiles.length - 1].id 
                : null;
            }
            
            return {
              openFiles: newOpenFiles,
              activeFileId: newActiveFileId
            };
          }, false, 'closeFile'),
        
        setActiveFile: (fileId) => 
          set({ activeFileId: fileId }, false, 'setActiveFile'),
        
        updateFileContent: (fileId, content) => 
          set((state) => ({
            openFiles: state.openFiles.map(f => 
              f.id === fileId 
                ? { ...f, content, modified: f.content !== content }
                : f
            )
          }), false, 'updateFileContent'),
        
        saveFile: (fileId) => 
          set((state) => {
            const file = state.openFiles.find(f => f.id === fileId);
            if (!file) return state;
            
            // TODO: Implement actual file saving to backend
            console.log('Saving file:', file.name, file.content);
            
            return {
              openFiles: state.openFiles.map(f => 
                f.id === fileId ? { ...f, modified: false } : f
              )
            };
          }, false, 'saveFile'),
        
        // Config Actions
        updateConfig: (updates) => 
          set((state) => ({
            config: { ...state.config, ...updates }
          }), false, 'updateConfig'),
      }),
      {
        name: 'ganeshxploit-ide-store',
        partialize: (state) => ({
          sidebarVisible: state.sidebarVisible,
          chatVisible: state.chatVisible,
          terminalVisible: state.terminalVisible,
          config: state.config,
          projects: state.projects,
          currentProject: state.currentProject,
        }),
      }
    ),
    { name: 'IDE Store' }
  )
);
