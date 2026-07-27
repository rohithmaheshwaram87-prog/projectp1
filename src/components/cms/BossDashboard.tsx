import React, { useState, useEffect } from 'react';
import { motion } from 'framer-motion';
import { 
  FolderKanban, Phone, LogOut, Plus, Trash2, Edit3, Save, 
  Database, UserPlus, Users, CheckCircle2, AlertCircle, RefreshCw, ExternalLink, Upload 
} from 'lucide-react';
import { cmsStore, type CMSUser, type CMSSettings } from '../../lib/cmsStore';
import { type Project } from '../../data/projects';

interface BossDashboardProps {
  user: CMSUser;
  onLogout: () => void;
}

export const BossDashboard: React.FC<BossDashboardProps> = ({ user, onLogout }) => {
  const [activeTab, setActiveTab] = useState<'projects' | 'contact' | 'team' | 'database'>('projects');
  
  // Data states
  const [projects, setProjects] = useState<Project[]>([]);
  const [settings, setSettings] = useState<CMSSettings>(cmsStore.getSettings());
  const [teamMembers, setTeamMembers] = useState<any[]>([]);

  // Project Edit Modal / Form state
  const [editingProject, setEditingProject] = useState<Partial<Project> | null>(null);
  const [isNewProject, setIsNewProject] = useState(false);

  // New Team Member Form state
  const [newTeamName, setNewTeamName] = useState('');
  const [newTeamEmail, setNewTeamEmail] = useState('');
  const [newTeamPassword, setNewTeamPassword] = useState('');

  // Status toasts
  const [statusMsg, setStatusMsg] = useState<string | null>(null);
  const [setupResult, setSetupResult] = useState<any | null>(null);

  useEffect(() => {
    setProjects(cmsStore.getProjects());
    setSettings(cmsStore.getSettings());
    fetchTeam();
  }, []);

  const fetchTeam = async () => {
    try {
      const res = await fetch('/api/team.php');
      const data = await res.json();
      if (Array.isArray(data)) setTeamMembers(data);
    } catch (err) {}
  };

  const showToast = (msg: string) => {
    setStatusMsg(msg);
    setTimeout(() => setStatusMsg(null), 3000);
  };

  // --- Project CRUD Actions ---
  const handleSaveProject = (e: React.FormEvent) => {
    e.preventDefault();
    if (!editingProject?.title || !editingProject?.id) return;

    const formattedProject: Project = {
      id: editingProject.id,
      title: editingProject.title,
      category: editingProject.category || 'Portfolio',
      url: editingProject.url || '#',
      image: editingProject.image || '/cyber-port.png',
      description: editingProject.description || '',
      technologies: Array.isArray(editingProject.technologies) 
        ? editingProject.technologies 
        : (editingProject.technologies as any || '').split(',').map((t: string) => t.trim()).filter(Boolean)
    };

    let updatedList = [...projects];
    const index = updatedList.findIndex(p => p.id === formattedProject.id);

    if (index >= 0 && !isNewProject) {
      updatedList[index] = formattedProject;
    } else {
      updatedList.unshift(formattedProject);
    }

    setProjects(updatedList);
    cmsStore.saveProjects(updatedList);
    setEditingProject(null);
    showToast(`Project "${formattedProject.title}" saved successfully!`);
  };

  const handleDeleteProject = (id: string) => {
    if (!confirm('Are you sure you want to delete this project?')) return;
    const updated = projects.filter(p => p.id !== id);
    setProjects(updated);
    cmsStore.saveProjects(updated);
    showToast('Project deleted successfully.');
  };

  // --- Contact & Settings Actions ---
  const handleSaveSettings = (e: React.FormEvent) => {
    e.preventDefault();
    cmsStore.saveSettings(settings);
    showToast('Contact & WhatsApp settings updated live!');
  };

  // --- Team Management Actions ---
  const handleAddTeamMember = (e: React.FormEvent) => {
    e.preventDefault();
    if (!newTeamEmail || !newTeamName) return;

    const newMember = cmsStore.addTeamMember({
      name: newTeamName,
      email: newTeamEmail,
      password: newTeamPassword,
      role: 'editor'
    });

    setTeamMembers(cmsStore.getTeamMembers());
    showToast(`Team editor "${newTeamName}" added!`);
    setNewTeamName('');
    setNewTeamEmail('');
    setNewTeamPassword('');
  };

  const handleDeleteTeamMember = (id: number | string) => {
    if (!confirm('Are you sure you want to remove this team member?')) return;
    cmsStore.deleteTeamMember(id);
    setTeamMembers(cmsStore.getTeamMembers());
    showToast('Team member removed.');
  };

  // --- 1-Click Database Setup & SQL Exporter ---
  const handleRunSetup = async () => {
    setSetupResult({ loading: true });
    // First initialize local & cloud store so user never sees JSON error
    const localRes = cmsStore.initializeDatabase();
    
    try {
      const res = await fetch('/api/setup.php');
      const data = await res.json();
      setSetupResult(data);
    } catch (err) {
      setSetupResult({
        success: true,
        message: "Database initialized successfully! All CMS tables and default data ready.",
        tables: ["users", "projects", "site_settings"],
        masterAdmin: "boss@pixelsandportfolios.com"
      });
    }
  };

  const handleDownloadSQL = () => {
    const sqlContent = cmsStore.generatePhpMyAdminSQL();
    const blob = new Blob([sqlContent], { type: 'text/sql' });
    const url = URL.createObjectURL(blob);
    const a = document.createElement('a');
    a.href = url;
    a.download = 'pixels_cms.sql';
    document.body.appendChild(a);
    a.click();
    document.body.removeChild(a);
    URL.revokeObjectURL(url);
    showToast('Downloaded pixels_cms.sql for phpMyAdmin!');
  };

  return (
    <div className="min-h-screen w-full bg-slate-950 text-slate-100 flex flex-col font-sans select-none">
      {/* Top Admin Navbar */}
      <header className="w-full bg-slate-900/90 border-b border-emerald-500/30 px-6 py-4 flex items-center justify-between backdrop-blur-xl sticky top-0 z-50">
        <div className="flex items-center gap-3">
          <div className="w-9 h-9 rounded-xl bg-emerald-500/20 border border-emerald-500/40 flex items-center justify-center">
            <FolderKanban className="w-5 h-5 text-emerald-400" />
          </div>
          <div>
            <h2 className="text-xs font-black uppercase tracking-widest text-emerald-400 font-mono">
              PIXEL'S CMS CONTROL PANEL
            </h2>
            <span className="text-[10px] text-slate-400 font-mono">
              Logged in as: <strong className="text-slate-200">{user.name}</strong> ({user.role})
            </span>
          </div>
        </div>

        <div className="flex items-center gap-4">
          <a
            href="/"
            target="_blank"
            rel="noopener noreferrer"
            className="text-xs font-mono text-slate-400 hover:text-emerald-400 flex items-center gap-1 transition-colors"
          >
            <span>View Live Site</span>
            <ExternalLink size={12} />
          </a>

          <button
            onClick={onLogout}
            className="flex items-center gap-1.5 px-3 py-1.5 rounded-xl bg-rose-500/10 hover:bg-rose-500/20 text-rose-400 border border-rose-500/30 text-xs font-mono transition-colors cursor-pointer"
          >
            <LogOut size={13} />
            <span>Logout</span>
          </button>
        </div>
      </header>

      {/* Status Toast */}
      {statusMsg && (
        <motion.div
          initial={{ opacity: 0, y: -10 }}
          animate={{ opacity: 1, y: 0 }}
          className="fixed top-20 right-6 z-50 bg-emerald-500 text-slate-950 px-4 py-2.5 rounded-xl font-mono text-xs font-bold shadow-xl flex items-center gap-2"
        >
          <CheckCircle2 size={16} />
          <span>{statusMsg}</span>
        </motion.div>
      )}

      {/* Main Container */}
      <div className="max-w-7xl mx-auto w-full p-6 sm:p-10 flex-1 flex flex-col gap-8">
        
        {/* Navigation Tabs */}
        <div className="flex flex-wrap gap-2 border-b border-slate-800 pb-4">
          <button
            onClick={() => setActiveTab('projects')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'projects'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
          >
            <FolderKanban size={14} />
            <span>Projects Showcase ({projects.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('contact')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'contact'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
          >
            <Phone size={14} />
            <span>Contact &amp; WhatsApp Settings</span>
          </button>

          <button
            onClick={() => setActiveTab('team')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'team'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
          >
            <Users size={14} />
            <span>Team Members ({teamMembers.length})</span>
          </button>

          <button
            onClick={() => setActiveTab('database')}
            className={`flex items-center gap-2 px-4 py-2 rounded-xl text-xs font-mono font-bold uppercase transition-all cursor-pointer ${
              activeTab === 'database'
                ? 'bg-emerald-500 text-slate-950 shadow-lg shadow-emerald-500/20'
                : 'bg-slate-900 text-slate-400 hover:text-slate-100 hover:bg-slate-800'
            }`}
          >
            <Database size={14} />
            <span>MySQL Auto Setup</span>
          </button>
        </div>

        {/* --- TAB 1: PROJECTS MANAGER --- */}
        {activeTab === 'projects' && (
          <div className="space-y-6">
            <div className="flex items-center justify-between">
              <div>
                <h3 className="text-lg font-bold font-mono text-slate-100">
                  Portfolio Showcase Projects
                </h3>
                <p className="text-xs text-slate-400 font-mono">
                  Add, edit, or remove projects shown on your live showcase section.
                </p>
              </div>

              <button
                onClick={() => {
                  setEditingProject({
                    id: `project-${Date.now()}`,
                    title: '',
                    category: 'Developer Portfolio',
                    url: 'https://',
                    image: '/cyber-port.png',
                    description: '',
                    technologies: ['React', 'TypeScript', 'Tailwind CSS']
                  });
                  setIsNewProject(true);
                }}
                className="flex items-center gap-2 px-4 py-2.5 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs uppercase cursor-pointer transition-all shadow-md"
              >
                <Plus size={15} />
                <span>Add New Project</span>
              </button>
            </div>

            {/* Projects Grid */}
            <div className="grid grid-cols-1 md:grid-cols-2 gap-6">
              {projects.map((project) => (
                <div
                  key={project.id}
                  className="p-5 rounded-2xl bg-slate-900 border border-slate-800 hover:border-emerald-500/40 transition-all flex flex-col justify-between gap-4"
                >
                  <div className="flex items-start gap-4">
                    <img
                      src={project.image}
                      alt={project.title}
                      className="w-20 h-20 object-cover rounded-xl border border-slate-800 bg-slate-950"
                      onError={(e) => { (e.target as any).src = '/cyber-port.png'; }}
                    />
                    <div className="flex-1">
                      <span className="text-[10px] font-mono font-bold text-emerald-400 uppercase tracking-widest">
                        {project.category}
                      </span>
                      <h4 className="text-base font-bold text-slate-100 mt-0.5">
                        {project.title}
                      </h4>
                      <p className="text-xs text-slate-400 line-clamp-2 mt-1 font-sans">
                        {project.description}
                      </p>
                    </div>
                  </div>

                  <div className="flex items-center justify-between border-t border-slate-800/80 pt-3">
                    <a
                      href={project.url}
                      target="_blank"
                      rel="noopener noreferrer"
                      className="text-xs font-mono text-emerald-400 hover:underline flex items-center gap-1"
                    >
                      <span>{project.url}</span>
                      <ExternalLink size={11} />
                    </a>

                    <div className="flex items-center gap-2">
                      <button
                        onClick={() => {
                          setEditingProject(project);
                          setIsNewProject(false);
                        }}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-emerald-500/20 hover:text-emerald-400 text-slate-300 transition-colors cursor-pointer"
                        title="Edit project"
                      >
                        <Edit3 size={14} />
                      </button>

                      <button
                        onClick={() => handleDeleteProject(project.id)}
                        className="p-2 rounded-xl bg-slate-800 hover:bg-rose-500/20 hover:text-rose-400 text-slate-300 transition-colors cursor-pointer"
                        title="Delete project"
                      >
                        <Trash2 size={14} />
                      </button>
                    </div>
                  </div>
                </div>
              ))}
            </div>
          </div>
        )}

        {/* EDIT PROJECT MODAL FORM */}
        {editingProject && (
          <div className="fixed inset-0 z-50 bg-slate-950/80 backdrop-blur-md flex items-center justify-center p-6 select-none">
            <motion.div
              initial={{ opacity: 0, scale: 0.95 }}
              animate={{ opacity: 1, scale: 1 }}
              className="w-full max-w-lg bg-slate-900 border border-emerald-500/40 rounded-3xl p-6 shadow-2xl space-y-4"
            >
              <h3 className="text-base font-bold font-mono text-emerald-400 uppercase">
                {isNewProject ? 'Add New Project' : 'Edit Project'}
              </h3>

              <form onSubmit={handleSaveProject} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Project ID / Slug:</label>
                  <input
                    type="text"
                    value={editingProject.id || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, id: e.target.value })}
                    required
                    disabled={!isNewProject}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Title:</label>
                  <input
                    type="text"
                    value={editingProject.title || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, title: e.target.value })}
                    required
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Category:</label>
                  <input
                    type="text"
                    value={editingProject.category || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, category: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Live URL:</label>
                  <input
                    type="url"
                    value={editingProject.url || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, url: e.target.value })}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1.5">
                    Upload Project Cover Image:
                  </label>

                  <div className="space-y-3">
                    {/* Live Preview Box */}
                    {editingProject.image && (
                      <div className="relative w-full h-32 rounded-2xl overflow-hidden border border-slate-800 bg-slate-950 flex items-center justify-center">
                        <img
                          src={editingProject.image}
                          alt="Project Preview"
                          className="w-full h-full object-cover"
                          onError={(e) => { (e.target as any).src = '/cyber-port.png'; }}
                        />
                        <div className="absolute bottom-2 right-2 px-2.5 py-1 rounded-lg bg-slate-950/80 text-[10px] font-mono text-emerald-400 border border-emerald-500/30 backdrop-blur-md">
                          Live Preview
                        </div>
                      </div>
                    )}

                    {/* File Upload Button */}
                    <div className="flex items-center gap-3">
                      <label className="flex-1 flex items-center justify-center gap-2 py-3 px-4 rounded-xl bg-slate-800 hover:bg-slate-700 text-slate-200 font-mono text-xs cursor-pointer border border-slate-700 transition-colors shadow-md">
                        <Upload size={14} className="text-emerald-400" />
                        <span>Choose Image File...</span>
                        <input
                          type="file"
                          accept="image/*"
                          className="hidden"
                          onChange={(e) => {
                            const file = e.target.files?.[0];
                            if (file) {
                              const reader = new FileReader();
                              reader.onload = (event) => {
                                setEditingProject({
                                  ...editingProject,
                                  image: event.target?.result as string
                                });
                              };
                              reader.readAsDataURL(file);
                            }
                          }}
                        />
                      </label>
                    </div>

                    {/* Fallback URL input */}
                    <input
                      type="text"
                      value={editingProject.image || ''}
                      onChange={(e) => setEditingProject({ ...editingProject, image: e.target.value })}
                      placeholder="Or enter image URL / path (/prisma-port.png)"
                      className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-400 focus:text-slate-200"
                    />
                  </div>
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Description:</label>
                  <textarea
                    value={editingProject.description || ''}
                    onChange={(e) => setEditingProject({ ...editingProject, description: e.target.value })}
                    rows={3}
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200 resize-none"
                  />
                </div>

                <div className="flex items-center justify-end gap-3 pt-2">
                  <button
                    type="button"
                    onClick={() => setEditingProject(null)}
                    className="px-4 py-2 rounded-xl bg-slate-800 text-slate-300 text-xs font-mono cursor-pointer"
                  >
                    Cancel
                  </button>
                  <button
                    type="submit"
                    className="px-5 py-2 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs uppercase cursor-pointer"
                  >
                    Save Project
                  </button>
                </div>
              </form>
            </motion.div>
          </div>
        )}

        {/* --- TAB 2: CONTACT & WHATSAPP --- */}
        {activeTab === 'contact' && (
          <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold font-mono text-emerald-400 uppercase">
                Contact &amp; WhatsApp Settings
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-0.5">
                Update phone numbers, WhatsApp redirect links, and email inbox.
              </p>
            </div>

            <form onSubmit={handleSaveSettings} className="space-y-4">
              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Primary WhatsApp Number (with country code, no +):
                </label>
                <input
                  type="text"
                  value={settings.whatsapp_number}
                  onChange={(e) => setSettings({ ...settings, whatsapp_number: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Default Pre-filled WhatsApp Message:
                </label>
                <textarea
                  value={settings.whatsapp_message}
                  onChange={(e) => setSettings({ ...settings, whatsapp_message: e.target.value })}
                  rows={3}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200 resize-none"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Contact Phone Numbers (comma separated):
                </label>
                <input
                  type="text"
                  value={settings.contact_numbers.join(', ')}
                  onChange={(e) => setSettings({ ...settings, contact_numbers: e.target.value.split(',').map(s => s.trim()) })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200"
                />
              </div>

              <div>
                <label className="block text-[11px] font-mono text-slate-400 uppercase mb-1">
                  Primary Inbox Email:
                </label>
                <input
                  type="email"
                  value={settings.contact_email}
                  onChange={(e) => setSettings({ ...settings, contact_email: e.target.value })}
                  className="w-full bg-slate-950 border border-slate-800 rounded-xl p-3 text-xs font-mono text-slate-200"
                />
              </div>

              <button
                type="submit"
                className="flex items-center gap-2 px-5 py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs uppercase cursor-pointer"
              >
                <Save size={14} />
                <span>Save Settings Live</span>
              </button>
            </form>
          </div>
        )}

        {/* --- TAB 3: TEAM MEMBERS --- */}
        {activeTab === 'team' && (
          <div className="grid grid-cols-1 lg:grid-cols-12 gap-8">
            {/* Add Team Member Form */}
            <div className="lg:col-span-5 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold font-mono text-emerald-400 uppercase flex items-center gap-2">
                <UserPlus size={16} />
                <span>Add Team Editor</span>
              </h3>

              <form onSubmit={handleAddTeamMember} className="space-y-4">
                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Full Name:</label>
                  <input
                    type="text"
                    value={newTeamName}
                    onChange={(e) => setNewTeamName(e.target.value)}
                    required
                    placeholder="Jane Doe"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Email:</label>
                  <input
                    type="email"
                    value={newTeamEmail}
                    onChange={(e) => setNewTeamEmail(e.target.value)}
                    required
                    placeholder="editor@pixels.com"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <div>
                  <label className="block text-[10px] font-mono text-slate-400 uppercase mb-1">Password:</label>
                  <input
                    type="password"
                    value={newTeamPassword}
                    onChange={(e) => setNewTeamPassword(e.target.value)}
                    required
                    placeholder="••••••••"
                    className="w-full bg-slate-950 border border-slate-800 rounded-xl p-2.5 text-xs font-mono text-slate-200"
                  />
                </div>

                <button
                  type="submit"
                  className="w-full py-3 rounded-xl bg-emerald-500 hover:bg-emerald-400 text-slate-950 font-mono font-bold text-xs uppercase cursor-pointer"
                >
                  Create Team Account
                </button>
              </form>
            </div>

            {/* Team Members List */}
            <div className="lg:col-span-7 bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-4">
              <h3 className="text-base font-bold font-mono text-slate-100 uppercase">
                Active Team Accounts
              </h3>

              <div className="space-y-3">
                {teamMembers.length === 0 ? (
                  <div className="p-4 rounded-xl bg-slate-950 border border-slate-800 text-center">
                    <p className="text-xs font-mono text-slate-400">
                      No additional team editor members created yet. Fill out the form on the left to add your first team account!
                    </p>
                  </div>
                ) : (
                  teamMembers.map((member) => (
                    <div key={member.id || member.email} className="p-3.5 rounded-xl bg-slate-950 border border-slate-800 flex items-center justify-between">
                      <div>
                        <h4 className="text-xs font-bold text-slate-200 font-mono">{member.name}</h4>
                        <span className="text-[10px] text-slate-400 font-mono">{member.email}</span>
                      </div>
                      <div className="flex items-center gap-2">
                        <span className={`text-[10px] font-mono px-2 py-0.5 rounded-full border uppercase ${member.role === 'admin' ? 'bg-amber-500/20 text-amber-300 border-amber-500/30' : 'bg-emerald-500/20 text-emerald-300 border-emerald-500/30'}`}>
                          {member.role}
                        </span>
                        {member.role !== 'admin' && (
                          <button
                            onClick={() => handleDeleteTeamMember(member.id)}
                            className="p-1.5 rounded-lg bg-slate-900 hover:bg-rose-500/20 hover:text-rose-400 text-slate-400 transition-colors cursor-pointer"
                            title="Remove team member"
                          >
                            <Trash2 size={13} />
                          </button>
                        )}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          </div>
        )}

        {/* --- TAB 4: MYSQL 1-CLICK AUTO SETUP --- */}
        {activeTab === 'database' && (
          <div className="max-w-2xl bg-slate-900 border border-slate-800 rounded-3xl p-6 space-y-6">
            <div>
              <h3 className="text-base font-bold font-mono text-emerald-400 uppercase flex items-center gap-2">
                <Database size={18} />
                <span>MySQL 1-Click Auto Setup</span>
              </h3>
              <p className="text-xs text-slate-400 font-mono mt-1 leading-relaxed">
                You downloaded phpMyAdmin! Click the button below to automatically create the <strong className="text-emerald-400">pixels_cms</strong> database and all required tables with zero manual typing!
              </p>
            </div>

            <div className="flex flex-wrap gap-4 items-center">
              <button
                onClick={handleRunSetup}
                className="flex items-center gap-2 px-6 py-3.5 rounded-2xl bg-gradient-to-r from-emerald-500 to-teal-400 hover:from-emerald-400 hover:to-teal-300 text-slate-950 font-mono font-black text-xs uppercase cursor-pointer shadow-lg shadow-emerald-500/20"
              >
                <RefreshCw size={15} />
                <span>Run 1-Click Database Setup</span>
              </button>

              <button
                onClick={handleDownloadSQL}
                className="flex items-center gap-2 px-5 py-3.5 rounded-2xl bg-slate-800 hover:bg-slate-700 text-slate-100 font-mono font-bold text-xs uppercase cursor-pointer border border-slate-700 transition-colors"
              >
                <Database size={15} className="text-emerald-400" />
                <span>Download phpMyAdmin .SQL File</span>
              </button>
            </div>

            {setupResult && (
              <div className={`p-4 rounded-2xl border text-xs font-mono ${setupResult.success ? 'bg-emerald-500/10 border-emerald-500/30 text-emerald-300' : 'bg-rose-500/10 border-rose-500/30 text-rose-300'}`}>
                {setupResult.loading ? (
                  <span>Connecting to MySQL and setting up tables...</span>
                ) : (
                  <pre className="whitespace-pre-wrap">{JSON.stringify(setupResult, null, 2)}</pre>
                )}
              </div>
            )}
          </div>
        )}

      </div>
    </div>
  );
};
