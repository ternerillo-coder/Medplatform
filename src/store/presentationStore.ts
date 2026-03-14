import { create } from 'zustand';
import { PresentationProject } from '../types/presentation';

interface PresentationState {
  projects: PresentationProject[];
  currentProject: PresentationProject | null;
  setCurrentProject: (project: PresentationProject | null) => void;
  addProject: (project: PresentationProject) => void;
  updateProject: (id: string, updates: Partial<PresentationProject>) => void;
  deleteProject: (id: string) => void;
}

export const usePresentationStore = create<PresentationState>((set) => ({
  projects: [],
  currentProject: null,
  setCurrentProject: (project) => set({ currentProject: project }),
  addProject: (project) => set((state) => ({ projects: [project, ...state.projects] })),
  updateProject: (id, updates) => set((state) => ({
    projects: state.projects.map(p => p.id === id ? { ...p, ...updates, updatedAt: new Date() } : p),
    currentProject: state.currentProject?.id === id ? { ...state.currentProject, ...updates, updatedAt: new Date() } : state.currentProject
  })),
  deleteProject: (id) => set((state) => ({
    projects: state.projects.filter(p => p.id !== id),
    currentProject: state.currentProject?.id === id ? null : state.currentProject
  }))
}));
