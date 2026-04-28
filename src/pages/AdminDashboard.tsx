// src/pages/AdminDashboard.tsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import {
  Folder, Users, CheckCircle, Clock, PlusCircle, Loader2, X, AlertCircle
} from "lucide-react";
import {
  getAllProjects, getAllUsers, createProject, updateProjectStatus,
  deleteProject, Project
} from "../services/api";
import { useAuth } from "../context/AuthContext";

export const AdminDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<Project[]>([]);
  const [users, setUsers] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);
  const [showModal, setShowModal] = useState(false);
  const [creating, setCreating] = useState(false);
  const [error, setError] = useState("");
  const [form, setForm] = useState({ title: "", domain: "", description: "" });

  const load = async () => {
    setLoading(true);
    try {
      const [p, u] = await Promise.all([getAllProjects(), getAllUsers()]);
      setProjects(p);
      setUsers(u);
    } catch (e) {
      console.error(e);
    } finally {
      setLoading(false);
    }
  };

  useEffect(() => { load(); }, []);

  const handleCreate = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setCreating(true);
    try {
      await createProject(form);
      setShowModal(false);
      setForm({ title: "", domain: "", description: "" });
      load();
    } catch (err: any) {
      setError(err.message);
    } finally {
      setCreating(false);
    }
  };

  const handleStatusChange = async (id: number, status: string) => {
    try {
      await updateProjectStatus(id, status);
      load();
    } catch (e) { console.error(e); }
  };

  const handleDelete = async (id: number) => {
    if (!confirm("Delete this project?")) return;
    try {
      await deleteProject(id);
      load();
    } catch (e) { console.error(e); }
  };

  const statusColor: Record<string, any> = {
    Active: "success", Pending: "warning", Completed: "default", Rejected: "error",
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role="Admin" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Admin Dashboard" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">

          {/* Welcome */}
          <div className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 border border-pink-500/20 rounded-2xl p-6 flex items-center justify-between">
            <div>
              <h1 className="text-2xl font-bold text-white">Admin Panel</h1>
              <p className="text-slate-400 mt-1">Manage projects, researchers, and platform activity</p>
            </div>
            <Button onClick={() => setShowModal(true)} className="flex items-center gap-2">
              <PlusCircle className="h-4 w-4" /> New Project
            </Button>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-2 md:grid-cols-4 gap-4">
            {[
              { label: "Total Projects", value: projects.length, icon: Folder, color: "text-pink-400" },
              { label: "Active", value: projects.filter(p => p.status === "Active").length, icon: CheckCircle, color: "text-green-400" },
              { label: "Pending", value: projects.filter(p => p.status === "Pending").length, icon: Clock, color: "text-yellow-400" },
              { label: "Researchers", value: users.filter(u => u.role === "Researcher").length, icon: Users, color: "text-blue-400" },
            ].map(({ label, value, icon: Icon, color }) => (
              <Card key={label} className="p-5 flex items-center gap-3">
                <Icon className={`h-7 w-7 ${color}`} />
                <div>
                  <p className="text-xl font-bold text-white">{loading ? "…" : value}</p>
                  <p className="text-slate-400 text-xs">{label}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* Projects Table */}
          <div>
            <h2 className="text-lg font-semibold mb-3">All Projects</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
              </div>
            ) : (
              <div className="space-y-3">
                {projects.map((p) => (
                  <Card key={p.id} className="p-4 flex items-center justify-between gap-4">
                    <div className="flex-1 min-w-0">
                      <Link to={`/project/${p.id}`} className="font-semibold text-white hover:text-pink-400 transition-colors">
                        {p.title}
                      </Link>
                      <p className="text-slate-400 text-sm">{p.domain} · {p.members?.length || 0} members</p>
                    </div>
                    <div className="flex items-center gap-2 shrink-0">
                      <Badge variant={statusColor[p.status]}>{p.status}</Badge>
                      <select
                        className="bg-slate-800 border border-slate-700 text-slate-300 text-xs rounded-lg px-2 py-1"
                        value={p.status}
                        onChange={(e) => handleStatusChange(p.id, e.target.value)}
                      >
                        {["Pending", "Active", "Completed", "Rejected"].map(s => (
                          <option key={s} value={s}>{s}</option>
                        ))}
                      </select>
                      <button
                        onClick={() => handleDelete(p.id)}
                        className="text-red-400 hover:text-red-300 transition-colors p-1"
                      >
                        <X className="h-4 w-4" />
                      </button>
                    </div>
                  </Card>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>

      {/* Create Project Modal */}
      {showModal && (
        <div className="fixed inset-0 bg-black/70 backdrop-blur-sm flex items-center justify-center z-50 p-4">
          <div className="bg-slate-900 border border-slate-800 rounded-2xl p-6 w-full max-w-lg space-y-4">
            <div className="flex items-center justify-between">
              <h2 className="text-xl font-bold text-white">Create New Project</h2>
              <button onClick={() => setShowModal(false)} className="text-slate-400 hover:text-white">
                <X className="h-5 w-5" />
              </button>
            </div>
            {error && (
              <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
                <AlertCircle className="h-4 w-4" /> {error}
              </div>
            )}
            <form onSubmit={handleCreate} className="space-y-4">
              <Input label="Project Title" value={form.title} onChange={e => setForm({...form, title: e.target.value})} required />
              <Input label="Domain" value={form.domain} onChange={e => setForm({...form, domain: e.target.value})} placeholder="e.g. AI, Bioinformatics" />
              <div className="space-y-1.5">
                <label className="text-sm font-medium text-slate-300">Description</label>
                <textarea
                  className="w-full bg-slate-800 border border-slate-700 text-white rounded-lg px-4 py-2.5 text-sm placeholder-slate-500 focus:outline-none focus:border-pink-500 resize-none"
                  rows={4}
                  placeholder="Describe the research project..."
                  value={form.description}
                  onChange={e => setForm({...form, description: e.target.value})}
                />
              </div>
              <div className="flex gap-3">
                <Button type="button" variant="outline" className="flex-1" onClick={() => setShowModal(false)}>Cancel</Button>
                <Button type="submit" className="flex-1" disabled={creating}>
                  {creating ? <Loader2 className="h-4 w-4 animate-spin mx-auto" /> : "Create Project"}
                </Button>
              </div>
            </form>
          </div>
        </div>
      )}
    </div>
  );
};
