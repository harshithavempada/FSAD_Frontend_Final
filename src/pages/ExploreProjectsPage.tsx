// src/pages/ExploreProjectsPage.tsx
import React, { useEffect, useState } from "react";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Input } from "../components/Input";
import { Search, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const ExploreProjectsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [filtered, setFiltered] = useState<any[]>([]);
  const [search, setSearch] = useState("");
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const stored = localStorage.getItem("projects");

  if (stored) {
    const data = JSON.parse(stored);
    setProjects(data);
    setFiltered(data);
  }

  setLoading(false);
}, []);

const joinProject = (id: number) => {
  const updated = projects.map((p) => {
    const alreadyJoined = p.members?.includes(user?.fullName);

    if (p.id === id && !alreadyJoined) {
      return {
        ...p,
        status: "Active",
        members: [...(p.members || []), user?.fullName || "You"],
      };
    }
    return p;
  });

  localStorage.setItem("projects", JSON.stringify(updated));
  setProjects(updated);
  setFiltered(updated);
};


  useEffect(() => {
    const q = search.toLowerCase();
    setFiltered(projects.filter(p =>
      p.title.toLowerCase().includes(q) ||
      p.domain?.toLowerCase().includes(q) ||
      p.description?.toLowerCase().includes(q)
    ));
  }, [search, projects]);

  const statusColor: Record<string, any> = {
    Active: "success", Pending: "warning", Completed: "default", Rejected: "error",
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role={user?.role || "Researcher"} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Explore Projects" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          <div className="relative">
            <Search className="absolute left-3 top-1/2 -translate-y-1/2 text-slate-400 h-4 w-4" />
            <input
              type="text"
              placeholder="Search projects by title, domain..."
              value={search}
              onChange={e => setSearch(e.target.value)}
              className="w-full bg-slate-900 border border-slate-800 text-white pl-10 pr-4 py-2.5 rounded-xl text-sm placeholder-slate-500 focus:outline-none focus:border-pink-500"
            />
          </div>

          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
            </div>
          ) : filtered.length === 0 ? (
            <Card className="p-8 text-center text-slate-400">No projects found.</Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {filtered.map((p) => {
  const isJoined = p.members?.includes(user?.fullName);

  return (
    <Card key={p.id} className="p-5 hover:border-pink-500/40 transition-colors h-full">
      <div className="flex items-start justify-between gap-2">
        <div className="flex-1">
          <h3 className="font-semibold text-white">{p.title}</h3>
          <p className="text-pink-400 text-sm mt-0.5">{p.domain}</p>
          <p className="text-slate-400 text-sm mt-2 line-clamp-3">{p.description}</p>
        </div>
        <Badge variant={statusColor[p.status]}>{p.status}</Badge>
      </div>

      <div className="mt-4 text-xs text-slate-500 flex items-center gap-4">
        <span>👤 {p.owner?.fullName || "Admin"}</span>
        <span>👥 {p.members?.length || 0} members</span>
        <span>📅 {new Date(p.createdAt).toLocaleDateString()}</span>
      </div>

      <button
        onClick={() => joinProject(p.id)}
        disabled={isJoined}
        className={`mt-4 w-full py-2 rounded-lg text-sm ${
          isJoined
            ? "bg-gray-600 cursor-not-allowed"
            : "bg-pink-600 hover:bg-pink-500"
        }`}
      >
        {isJoined ? "Joined ✅" : "Join Project"}
      </button>
    </Card>
  );
})}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};
