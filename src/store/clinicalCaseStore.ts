import { create } from 'zustand';
import { ClinicalCaseProject } from '../types/clinicalCase';

interface ClinicalCaseState {
  projects: ClinicalCaseProject[];
  currentProject: ClinicalCaseProject | null;
  setCurrentProject: (project: ClinicalCaseProject | null) => void;
  addProject: (project: ClinicalCaseProject) => void;
  updateProject: (id: string, updates: Partial<ClinicalCaseProject>) => void;
  deleteProject: (id: string) => void;
}

export const useClinicalCaseStore = create<ClinicalCaseState>((set) => ({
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
