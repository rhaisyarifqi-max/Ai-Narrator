import { NarrationProject, PromptTemplateItem } from '../types';
import { PROMPT_TEMPLATES } from '../data/presets';

const STORAGE_KEYS = {
  PROJECTS: 'ai_video_narrator_projects',
  CUSTOM_PROMPT: 'ai_video_narrator_system_prompt',
  CUSTOM_TEMPLATES: 'ai_video_narrator_custom_templates',
  API_KEY: 'ai_video_narrator_api_key',
  SELECTED_MODEL: 'ai_video_narrator_model',
  THEME: 'ai_video_narrator_theme'
};

export function getSavedProjects(): NarrationProject[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.PROJECTS);
    if (!raw) return [];
    return JSON.parse(raw);
  } catch (err) {
    console.error('Error loading projects:', err);
    return [];
  }
}

export function saveProject(project: NarrationProject): NarrationProject[] {
  try {
    const existing = getSavedProjects();
    const index = existing.findIndex(p => p.id === project.id);
    let updated: NarrationProject[];
    if (index >= 0) {
      updated = [...existing];
      updated[index] = project;
    } else {
      updated = [project, ...existing];
    }
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Error saving project:', err);
    return getSavedProjects();
  }
}

export function deleteProject(id: string): NarrationProject[] {
  try {
    const existing = getSavedProjects();
    const updated = existing.filter(p => p.id !== id);
    localStorage.setItem(STORAGE_KEYS.PROJECTS, JSON.stringify(updated));
    return updated;
  } catch (err) {
    console.error('Error deleting project:', err);
    return getSavedProjects();
  }
}

export function getStoredApiKey(): string {
  return localStorage.getItem(STORAGE_KEYS.API_KEY) || 'AQ.Ab8RN6Jyl5oa31V79ul-5OaAXQRu1NSPvS3eA2dDuEpjRdwxuw';
}

export function setStoredApiKey(key: string): void {
  localStorage.setItem(STORAGE_KEYS.API_KEY, key);
}

export function getStoredModel(): string {
  return localStorage.getItem(STORAGE_KEYS.SELECTED_MODEL) || 'gemini-3.6-flash';
}

export const getSelectedModel = getStoredModel;

export type AppTheme = 'dark' | 'light';

export function getStoredTheme(): AppTheme {
  try {
    const stored = localStorage.getItem(STORAGE_KEYS.THEME);
    if (stored === 'light' || stored === 'dark') return stored;
    return 'dark';
  } catch (e) {
    return 'dark';
  }
}

export function setStoredTheme(theme: AppTheme): void {
  try {
    localStorage.setItem(STORAGE_KEYS.THEME, theme);
  } catch (e) {
    console.error('Failed to store theme', e);
  }
}

export function setSelectedModel(model: string): void {
  localStorage.setItem(STORAGE_KEYS.SELECTED_MODEL, model);
}

export function getSavedTemplates(): PromptTemplateItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_TEMPLATES);
    if (!raw) return PROMPT_TEMPLATES;
    const custom = JSON.parse(raw);
    return [...PROMPT_TEMPLATES, ...custom];
  } catch (err) {
    return PROMPT_TEMPLATES;
  }
}

export function saveCustomTemplate(template: PromptTemplateItem): PromptTemplateItem[] {
  try {
    const raw = localStorage.getItem(STORAGE_KEYS.CUSTOM_TEMPLATES);
    const existingCustom: PromptTemplateItem[] = raw ? JSON.parse(raw) : [];
    const updated = [template, ...existingCustom];
    localStorage.setItem(STORAGE_KEYS.CUSTOM_TEMPLATES, JSON.stringify(updated));
    return [...PROMPT_TEMPLATES, ...updated];
  } catch (err) {
    console.error('Error saving template:', err);
    return PROMPT_TEMPLATES;
  }
}
