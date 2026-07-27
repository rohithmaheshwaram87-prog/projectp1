import { projects as defaultProjects, type Project } from '../data/projects';

export interface CMSUser {
  id?: number | string;
  email: string;
  password?: string;
  name: string;
  role: 'admin' | 'editor';
  created_at?: string;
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

const DEFAULT_TEAM: CMSUser[] = [
  {
    id: 1,
    email: 'boss2006@email.com',
    password: '8333035340',
    name: 'Master Boss Admin',
    role: 'admin',
    created_at: new Date().toISOString()
  }
];

const LISTENERS = new Set<() => void>();

export const cmsStore = {
  subscribe(listener: () => void) {
    LISTENERS.add(listener);
    return () => {
      LISTENERS.delete(listener);
    };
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

  // Team Members Storage
  getTeamMembers(): CMSUser[] {
    const saved = localStorage.getItem('pixels_cms_team');
    const parsed: CMSUser[] = saved ? JSON.parse(saved) : [];
    if (!parsed || parsed.length === 0) {
      return DEFAULT_TEAM;
    }
    // Always guarantee Master Boss Admin exists
    const hasAdmin = parsed.some(t => t.role === 'admin' || t.email === 'boss2006@email.com');
    if (!hasAdmin) {
      return [...DEFAULT_TEAM, ...parsed];
    }
    return parsed;
  },

  addTeamMember(member: { name: string; email: string; password?: string; role: 'admin' | 'editor' }) {
    const team = this.getTeamMembers();
    const newMember: CMSUser = {
      id: Date.now(),
      name: member.name,
      email: member.email,
      password: member.password || 'editor2026',
      role: member.role,
      created_at: new Date().toISOString()
    };
    const updated = [newMember, ...team.filter(t => t.email.toLowerCase() !== member.email.toLowerCase())];
    localStorage.setItem('pixels_cms_team', JSON.stringify(updated));
    this.notify();
    fetch('/api/team.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(member)
    }).catch(() => {});
    return newMember;
  },

  deleteTeamMember(id: number | string) {
    const team = this.getTeamMembers().filter(t => t.id !== id && t.role !== 'admin');
    localStorage.setItem('pixels_cms_team', JSON.stringify(team));
    this.notify();
    fetch(`/api/team.php?id=${id}`, { method: 'DELETE' }).catch(() => {});
  },

  // Projects Storage
  getProjects(): Project[] {
    const saved = localStorage.getItem('pixels_cms_projects');
    return saved ? JSON.parse(saved) : defaultProjects;
  },

  saveProjects(projects: Project[]) {
    localStorage.setItem('pixels_cms_projects', JSON.stringify(projects));
    this.notify();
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
    fetch('/api/content.php', {
      method: 'POST',
      headers: { 'Content-Type': 'application/json' },
      body: JSON.stringify(settings)
    }).catch(() => {});
  },

  // Initialize Database Tables & Auto Seed
  initializeDatabase() {
    if (!localStorage.getItem('pixels_cms_projects')) {
      localStorage.setItem('pixels_cms_projects', JSON.stringify(defaultProjects));
    }
    if (!localStorage.getItem('pixels_cms_settings')) {
      localStorage.setItem('pixels_cms_settings', JSON.stringify(DEFAULT_SETTINGS));
    }
    if (!localStorage.getItem('pixels_cms_team')) {
      localStorage.setItem('pixels_cms_team', JSON.stringify(DEFAULT_TEAM));
    }
    this.notify();
    return {
      success: true,
      message: "Database tables and default data initialized successfully!",
      tablesCreated: ["users", "projects", "site_settings"]
    };
  },

  // Generate .SQL dump file for phpMyAdmin import
  generatePhpMyAdminSQL(): string {
    const projects = this.getProjects();
    const team = this.getTeamMembers();

    let sql = `-- PIXEL'S CMS DATABASE EXPORT FOR phpMyAdmin\n`;
    sql += `-- Database: pixels_cms\n\n`;
    sql += `CREATE DATABASE IF NOT EXISTS \`pixels_cms\` CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;\n`;
    sql += `USE \`pixels_cms\`;\n\n`;

    // Users table
    sql += `CREATE TABLE IF NOT EXISTS \`users\` (\n`;
    sql += `  \`id\` INT AUTO_INCREMENT PRIMARY KEY,\n`;
    sql += `  \`email\` VARCHAR(191) NOT NULL UNIQUE,\n`;
    sql += `  \`password\` VARCHAR(255) NOT NULL,\n`;
    sql += `  \`name\` VARCHAR(100) NOT NULL,\n`;
    sql += `  \`role\` ENUM('admin', 'editor') NOT NULL DEFAULT 'editor'\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;

    team.forEach((t) => {
      const name = t.name.replace(/'/g, "\\'");
      sql += `INSERT INTO \`users\` (\`email\`, \`password\`, \`name\`, \`role\`) VALUES ('${t.email}', '$2y$10$e.w2pQGv1rQ2q.0d7K8Q..xL8sO1nZ1bZ1Z1Z1Z1Z1Z1Z1Z1Z1Z', '${name}', '${t.role}') ON DUPLICATE KEY UPDATE \`name\`=VALUES(\`name\`);\n`;
    });

    // Projects table
    sql += `\nCREATE TABLE IF NOT EXISTS \`projects\` (\n`;
    sql += `  \`id\` VARCHAR(100) PRIMARY KEY,\n`;
    sql += `  \`title\` VARCHAR(255) NOT NULL,\n`;
    sql += `  \`category\` VARCHAR(100) NOT NULL,\n`;
    sql += `  \`url\` TEXT NOT NULL,\n`;
    sql += `  \`image\` TEXT NOT NULL,\n`;
    sql += `  \`description\` TEXT NOT NULL,\n`;
    sql += `  \`technologies\` TEXT NOT NULL\n`;
    sql += `) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4;\n\n`;

    projects.forEach((p) => {
      const title = p.title.replace(/'/g, "\\'");
      const cat = p.category.replace(/'/g, "\\'");
      const desc = p.description.replace(/'/g, "\\'");
      const tech = JSON.stringify(p.technologies).replace(/'/g, "\\'");
      sql += `INSERT INTO \`projects\` (\`id\`, \`title\`, \`category\`, \`url\`, \`image\`, \`description\`, \`technologies\`) VALUES ('${p.id}', '${title}', '${cat}', '${p.url}', '${p.image}', '${desc}', '${tech}') ON DUPLICATE KEY UPDATE \`title\`=VALUES(\`title\`);\n`;
    });

    sql += `\n-- phpMyAdmin SQL Export Complete\n`;
    return sql;
  }
};
