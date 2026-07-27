import { projects as defaultProjects, type Project } from '../data/projects';

export interface CMSUser {
  id?: number | string;
  email: string;
  name: string;
  role: 'admin' | 'editor';
}

export interface CMSSettings {
  contact_numbers: string[];
  contact_email: string;
  whatsapp_number: string;
  whatsapp_message: string;
}

const DEFAULT_SETTINGS: CMSSettings = {
  contact_numbers: ['8309337729', '9346915965', '9849894706'],
  contact_email: 'pixelsandportfolios@gmail.com',
  whatsapp_number: '918309337729',
  whatsapp_message: "Hello! I am interested in your design & website services.\nI would like to discuss a project with Pixel's & Portfolio's."
};

const LISTENERS = new Set<() => void>();

export const cmsStore = {
  subscribe(listener: () => void) {
    LISTENERS.add(listener);
    return () => LISTENERS.delete(listener);
  },

  notify() {
    LISTENERS.forEach((l) => l());
  },

  // Auth Session
  getUser(): CMSUser | null {
    const saved = localStorage.getItem('pixels_boss_user');
    return saved ? JSON.parse(saved) : null;
  },

  setUser(user: CMSUser | null) {
    if (user) {
      localStorage.setItem('pixels_boss_user', JSON.stringify(user));
    } else {
      localStorage.removeItem('pixels_boss_user');
    }
    this.notify();
  },

  // Projects Storage
  getProjects(): Project[] {
    const saved = localStorage.getItem('pixels_cms_projects');
    return saved ? JSON.parse(saved) : defaultProjects;
  },

  saveProjects(projects: Project[]) {
    localStorage.setItem('pixels_cms_projects', JSON.stringify(projects));
    this.notify();
    // Sync to PHP API in background
    fetch('/api/projects.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(projects)
    }).catch(() => {});
  },

  // Settings Storage
  getSettings(): CMSSettings {
    const saved = localStorage.getItem('pixels_cms_settings');
    return saved ? JSON.parse(saved) : DEFAULT_SETTINGS;
  },

  saveSettings(settings: CMSSettings) {
    localStorage.setItem('pixels_cms_settings', JSON.stringify(settings));
    this.notify();
    // Sync to PHP API in background
    fetch('/api/content.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    }).catch(() => {});
  },

  // 1-Click Database Setup trigger
  async runDatabaseSetup() {
    try {
      const res = await fetch('/api/setup.php');
      const data = await res.json();
      return data;
    } catch (err: any) {
      return { success: false, error: err.message || 'Setup network error' };
    }
  }
};
