// src/pages/ResearcherDashboard.tsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Folder, CheckCircle, Clock, FileText, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const ResearcherDashboard = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
  const stored = localStorage.getItem("projects");

  if (!stored) {
    // default data (first time only)
    const defaultProjects = [
      {
        id: 1,
        title: "AI Research",
        description: "Deep learning model",
        domain: "Artificial Intelligence",
        status: "Active",
        members: [],
        createdAt: new Date().toISOString(),
      },
      {
        id: 2,
        title: "Web Development",
        description: "Frontend UI project",
        domain: "Web Dev",
        status: "Pending",
        members: [],
        createdAt: new Date().toISOString(),
      }
    ];

    localStorage.setItem("projects", JSON.stringify(defaultProjects));
    setProjects(defaultProjects);
  } else {
    setProjects(JSON.parse(stored));
  }

  setLoading(false);
}, []);

  const active = projects.filter((p) => p.status === "Active").length;
  const completed = projects.filter((p) => p.status === "Completed").length;
  const pending = projects.filter((p) => p.status === "Pending").length;

  const statusColor: Record<string, any> = {
    Active: "success",
    Pending: "warning",
    Completed: "default",
    Rejected: "error",
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role="Researcher" />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="Researcher Dashboard" />
        <main className="flex-1 overflow-y-auto p-6 space-y-6">
          {/* Welcome */}
          <div className="bg-gradient-to-r from-pink-600/20 to-purple-600/20 border border-pink-500/20 rounded-2xl p-6">
            <h1 className="text-2xl font-bold text-white">
              Welcome back, {user?.fullName || "Researcher"} 👋
            </h1>
            <p className="text-slate-400 mt-1">{user?.institution} · {user?.domain}</p>
          </div>

          {/* Stats */}
          <div className="grid grid-cols-1 sm:grid-cols-3 gap-4">
            {[
              { icon: Folder, label: "My Projects", value: projects.length, color: "text-pink-400" },
              { icon: CheckCircle, label: "Active", value: active, color: "text-green-400" },
              { icon: Clock, label: "Pending", value: pending, color: "text-yellow-400" },
            ].map(({ icon: Icon, label, value, color }) => (
              <Card key={label} className="flex items-center gap-4 p-5">
                <Icon className={`h-8 w-8 ${color}`} />
                <div>
                  <p className="text-2xl font-bold text-white">{value}</p>
                  <p className="text-slate-400 text-sm">{label}</p>
                </div>
              </Card>
            ))}
          </div>

          {/* Projects */}
          <div>
            <h2 className="text-lg font-semibold text-white mb-3">My Projects</h2>
            {loading ? (
              <div className="flex justify-center py-12">
                <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
              </div>
            ) : projects.length === 0 ? (
              <Card className="p-8 text-center text-slate-400">
                <FileText className="h-10 w-10 mx-auto mb-3 opacity-40" />
                <p>You haven't joined any projects yet.</p>
                <Link to="/explore" className="text-pink-400 hover:underline mt-2 inline-block">
                  Explore projects →
                </Link>
              </Card>
            ) : (
              <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
                {projects.map((p) => (
                  <Link key={p.id} to={`/project/${p.id}`}>
                    <Card className="p-5 hover:border-pink-500/40 transition-colors cursor-pointer">
                      <div className="flex items-start justify-between">
                        <div className="flex-1">
                          <h3 className="font-semibold text-white">{p.title}</h3>
                          <p className="text-slate-400 text-sm mt-1">{p.domain}</p>
                          <p className="text-slate-500 text-xs mt-2 line-clamp-2">{p.description}</p>
                        </div>
                        <Badge variant={statusColor[p.status]}>{p.status}</Badge>
                      </div>
                      <div className="mt-3 text-xs text-slate-500">
                        {p.members?.length || 0} member(s) · Created {new Date(p.createdAt).toLocaleDateString()}
                      </div>
                    </Card>
                  </Link>
                ))}
              </div>
            )}
          </div>
        </main>
      </div>
    </div>
  );
};
