// src/pages/MyProjectsPage.tsx
import React, { useEffect, useState } from "react";
import { Link } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Folder, Loader2 } from "lucide-react";
import { useAuth } from "../context/AuthContext";

export const MyProjectsPage = () => {
  const { user } = useAuth();
  const [projects, setProjects] = useState<any[]>([]);
  const [loading, setLoading] = useState(true);

  useEffect(() => {
    const stored = localStorage.getItem("projects");

    if (!stored) {
      // default projects
      const defaultProjects = [
        {
          id: 1,
          title: "AI Research",
          description: "Deep learning model",
          domain: "Artificial Intelligence",
          status: "Active",
          members: [user?.fullName || "You"], // 👈 YOUR PROJECT
          createdAt: new Date().toISOString(),
        },
        {
          id: 2,
          title: "Web Development",
          description: "Frontend UI project",
          domain: "Web Dev",
          status: "Pending",
          members: [user?.fullName || "You"], // 👈 YOUR PROJECT
          createdAt: new Date().toISOString(),
        },
        {
          id: 3,
          title: "Cyber Security",
          description: "Security research",
          domain: "Security",
          status: "Pending",
          members: [], // 👈 NOT YOUR PROJECT (goes to Explore)
          createdAt: new Date().toISOString(),
        }
      ];

      localStorage.setItem("projects", JSON.stringify(defaultProjects));
      setProjects(defaultProjects);
    } else {
      setProjects(JSON.parse(stored));
    }

    setLoading(false);
  }, [user]);

  // 👉 only YOUR projects
  const myProjects = projects.filter(p =>
    p.members?.includes(user?.fullName)
  );

  const statusColor: Record<string, any> = {
    Active: "success",
    Pending: "warning",
    Completed: "default",
    Rejected: "error",
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role={user?.role || "Researcher"} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Projects" />

        <main className="flex-1 overflow-y-auto p-6 space-y-4">
          {loading ? (
            <div className="flex justify-center py-12">
              <Loader2 className="h-8 w-8 animate-spin text-pink-500" />
            </div>
          ) : myProjects.length === 0 ? (
            <Card className="p-10 text-center text-slate-400">
              <Folder className="h-10 w-10 mx-auto mb-3 opacity-40" />
              <p>No projects yet. Explore and join a project.</p>
              <Link
                to="/explore"
                className="text-pink-400 hover:underline mt-2 inline-block"
              >
                Browse projects →
              </Link>
            </Card>
          ) : (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              {myProjects.map((p) => (
                <Link key={p.id} to={`/project/${p.id}`}>
                  <Card className="p-5 hover:border-pink-500/40 transition-colors cursor-pointer">
                    <div className="flex items-start justify-between">
                      <div>
                        <h3 className="font-semibold text-white">{p.title}</h3>
                        <p className="text-slate-400 text-sm">{p.domain}</p>
                        <p className="text-slate-500 text-xs mt-2 line-clamp-2">
                          {p.description}
                        </p>
                      </div>
                      <Badge variant={statusColor[p.status]}>
                        {p.status}
                      </Badge>
                    </div>

                    <div className="mt-3 text-xs text-slate-500">
                      👥 {p.members?.length || 0} members ·{" "}
                      {new Date(p.createdAt).toLocaleDateString()}
                    </div>
                  </Card>
                </Link>
              ))}
            </div>
          )}
        </main>
      </div>
    </div>
  );
};