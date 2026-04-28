// src/pages/ProjectDetailsPage.tsx
import React, { useEffect, useState, useRef } from "react";
import { useParams } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Badge } from "../components/Badge";
import { Button } from "../components/Button";
import {
  Send, Upload, Download, Trash2, CheckCircle, Clock, Loader2, FileText, MessageSquare, Flag
} from "lucide-react";
import {
  getProject, getProjectMessages, sendMessage, getProjectDocuments,
  uploadDocument, downloadDocument, deleteDocument,
  getProjectMilestones, updateMilestoneStatus,
  Project, Message, Document, Milestone
} from "../services/api";
import { useAuth } from "../context/AuthContext";

type Tab = "overview" | "messages" | "documents" | "milestones";

export const ProjectDetailsPage = () => {
  const { id } = useParams<{ id: string }>();
  const { user } = useAuth();
  const projectId = Number(id);

  const [project, setProject] = useState<Project | null>(null);
  const [messages, setMessages] = useState<Message[]>([]);
  const [documents, setDocuments] = useState<Document[]>([]);
  const [milestones, setMilestones] = useState<Milestone[]>([]);
  const [tab, setTab] = useState<Tab>("overview");
  const [msgInput, setMsgInput] = useState("");
  const [sending, setSending] = useState(false);
  const [loading, setLoading] = useState(true);
  const [uploading, setUploading] = useState(false);
  const fileRef = useRef<HTMLInputElement>(null);
  const msgEndRef = useRef<HTMLDivElement>(null);

  useEffect(() => {
    if (!projectId) return;
    Promise.all([
      getProject(projectId).then(setProject),
      getProjectMessages(projectId).then(setMessages),
      getProjectDocuments(projectId).then(setDocuments),
      getProjectMilestones(projectId).then(setMilestones),
    ]).catch(console.error).finally(() => setLoading(false));
  }, [projectId]);

  useEffect(() => {
    msgEndRef.current?.scrollIntoView({ behavior: "smooth" });
  }, [messages]);

  const handleSendMessage = async (e: React.FormEvent) => {
    e.preventDefault();
    if (!msgInput.trim()) return;
    setSending(true);
    try {
      const msg = await sendMessage({ content: msgInput, projectId });
      setMessages([...messages, msg]);
      setMsgInput("");
    } catch (e) { console.error(e); }
    finally { setSending(false); }
  };

  const handleUpload = async (e: React.ChangeEvent<HTMLInputElement>) => {
    const file = e.target.files?.[0];
    if (!file) return;
    setUploading(true);
    try {
      const doc = await uploadDocument(file, projectId);
      setDocuments([...documents, doc]);
    } catch (e) { console.error(e); }
    finally { setUploading(false); }
  };

  const handleDeleteDoc = async (docId: number) => {
    if (!confirm("Delete this document?")) return;
    await deleteDocument(docId);
    setDocuments(documents.filter(d => d.id !== docId));
  };

  const handleMilestoneStatus = async (milestoneId: number, status: string) => {
    const updated = await updateMilestoneStatus(milestoneId, status);
    setMilestones(milestones.map(m => m.id === milestoneId ? updated : m));
  };

  const statusColor: Record<string, any> = {
    Active: "success", Pending: "warning", Completed: "default", Rejected: "error",
  };

  const tabs: { key: Tab; label: string; icon: any }[] = [
    { key: "overview", label: "Overview", icon: FileText },
    { key: "messages", label: "Chat", icon: MessageSquare },
    { key: "documents", label: "Documents", icon: Upload },
    { key: "milestones", label: "Milestones", icon: Flag },
  ];

  if (loading) return (
    <div className="flex h-screen bg-black items-center justify-center">
      <Loader2 className="h-10 w-10 animate-spin text-pink-500" />
    </div>
  );

  if (!project) return (
    <div className="flex h-screen bg-black items-center justify-center text-white">Project not found.</div>
  );

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role={user?.role || "Researcher"} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title={project.title} />
        <main className="flex-1 overflow-y-auto p-6 space-y-4">

          {/* Header */}
          <Card className="p-5 flex items-start justify-between gap-4">
            <div>
              <h1 className="text-xl font-bold text-white">{project.title}</h1>
              <p className="text-pink-400 text-sm mt-1">{project.domain}</p>
              <p className="text-slate-400 text-sm mt-2">{project.description}</p>
            </div>
            <Badge variant={statusColor[project.status]}>{project.status}</Badge>
          </Card>

          {/* Tabs */}
          <div className="flex gap-1 bg-slate-900 border border-slate-800 rounded-xl p-1">
            {tabs.map(({ key, label, icon: Icon }) => (
              <button
                key={key}
                onClick={() => setTab(key)}
                className={`flex-1 flex items-center justify-center gap-2 py-2 rounded-lg text-sm font-medium transition-all ${
                  tab === key
                    ? "bg-pink-600 text-white"
                    : "text-slate-400 hover:text-white"
                }`}
              >
                <Icon className="h-4 w-4" /> {label}
              </button>
            ))}
          </div>

          {/* Tab Content */}
          {tab === "overview" && (
            <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
              <Card className="p-5">
                <h3 className="font-semibold mb-3 text-slate-300">Project Info</h3>
                <div className="space-y-2 text-sm">
                  <div className="flex justify-between"><span className="text-slate-400">Owner</span><span>{project.owner?.fullName}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Created</span><span>{new Date(project.createdAt).toLocaleDateString()}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Members</span><span>{project.members?.length || 0}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Documents</span><span>{documents.length}</span></div>
                  <div className="flex justify-between"><span className="text-slate-400">Milestones</span><span>{milestones.length}</span></div>
                </div>
              </Card>
              <Card className="p-5">
                <h3 className="font-semibold mb-3 text-slate-300">Members</h3>
                <div className="space-y-2">
                  {project.members?.map((m: any) => (
                    <div key={m.id} className="flex items-center gap-3">
                      <div className="h-8 w-8 rounded-full bg-pink-600/30 flex items-center justify-center text-pink-400 font-bold text-xs">
                        {m.fullName?.[0]}
                      </div>
                      <div>
                        <p className="text-sm font-medium text-white">{m.fullName}</p>
                        <p className="text-xs text-slate-400">{m.email}</p>
                      </div>
                    </div>
                  ))}
                </div>
              </Card>
            </div>
          )}

          {tab === "messages" && (
            <Card className="flex flex-col h-[500px]">
              <div className="flex-1 overflow-y-auto p-4 space-y-3">
                {messages.length === 0 && (
                  <p className="text-center text-slate-500 py-8">No messages yet. Start the conversation!</p>
                )}
                {messages.map((m) => {
                  const isMe = m.sender?.fullName === user?.fullName;
                  return (
                    <div key={m.id} className={`flex ${isMe ? "justify-end" : "justify-start"}`}>
                      <div className={`max-w-xs lg:max-w-md px-4 py-2 rounded-2xl text-sm ${
                        isMe ? "bg-pink-600 text-white" : "bg-slate-800 text-slate-200"
                      }`}>
                        {!isMe && <p className="text-xs text-slate-400 mb-1">{m.sender?.fullName}</p>}
                        <p>{m.content}</p>
                        <p className={`text-xs mt-1 ${isMe ? "text-pink-200" : "text-slate-500"}`}>
                          {new Date(m.timestamp).toLocaleTimeString()}
                        </p>
                      </div>
                    </div>
                  );
                })}
                <div ref={msgEndRef} />
              </div>
              <form onSubmit={handleSendMessage} className="p-4 border-t border-slate-800 flex gap-2">
                <input
                  className="flex-1 bg-slate-800 border border-slate-700 text-white rounded-xl px-4 py-2 text-sm placeholder-slate-500 focus:outline-none focus:border-pink-500"
                  placeholder="Type a message..."
                  value={msgInput}
                  onChange={e => setMsgInput(e.target.value)}
                />
                <Button type="submit" disabled={sending || !msgInput.trim()}>
                  <Send className="h-4 w-4" />
                </Button>
              </form>
            </Card>
          )}

          {tab === "documents" && (
            <Card className="p-5 space-y-4">
              <div className="flex items-center justify-between">
                <h3 className="font-semibold text-slate-300">Documents ({documents.length})</h3>
                <div>
                  <input ref={fileRef} type="file" className="hidden" onChange={handleUpload} />
                  <Button onClick={() => fileRef.current?.click()} disabled={uploading}
                    className="flex items-center gap-2 text-sm">
                    {uploading ? <Loader2 className="h-4 w-4 animate-spin" /> : <Upload className="h-4 w-4" />}
                    Upload File
                  </Button>
                </div>
              </div>
              {documents.length === 0 ? (
                <p className="text-slate-500 text-center py-6">No documents uploaded yet.</p>
              ) : (
                <div className="space-y-2">
                  {documents.map((doc) => (
                    <div key={doc.id} className="flex items-center justify-between bg-slate-800 rounded-xl px-4 py-3">
                      <div className="flex items-center gap-3">
                        <FileText className="h-5 w-5 text-pink-400" />
                        <div>
                          <p className="text-sm font-medium text-white">{doc.fileName}</p>
                          <p className="text-xs text-slate-400">
                            {(doc.fileSize / 1024).toFixed(1)} KB · {doc.uploadedBy?.fullName} · {new Date(doc.uploadedAt).toLocaleDateString()}
                          </p>
                        </div>
                      </div>
                      <div className="flex gap-2">
                        <button onClick={() => downloadDocument(doc.id, doc.fileName)}
                          className="text-slate-400 hover:text-white transition-colors">
                          <Download className="h-4 w-4" />
                        </button>
                        {user?.role === "Admin" && (
                          <button onClick={() => handleDeleteDoc(doc.id)}
                            className="text-red-400 hover:text-red-300 transition-colors">
                            <Trash2 className="h-4 w-4" />
                          </button>
                        )}
                      </div>
                    </div>
                  ))}
                </div>
              )}
            </Card>
          )}

          {tab === "milestones" && (
            <Card className="p-5 space-y-3">
              <h3 className="font-semibold text-slate-300">Milestones ({milestones.length})</h3>
              {milestones.length === 0 ? (
                <p className="text-slate-500 text-center py-6">No milestones set for this project.</p>
              ) : (
                milestones.map((m) => (
                  <div key={m.id} className="flex items-center justify-between bg-slate-800 rounded-xl px-4 py-3">
                    <div className="flex items-center gap-3">
                      {m.status === "Completed"
                        ? <CheckCircle className="h-5 w-5 text-green-400" />
                        : <Clock className="h-5 w-5 text-yellow-400" />
                      }
                      <div>
                        <p className="text-sm font-medium text-white">{m.title}</p>
                        {m.dueDate && <p className="text-xs text-slate-400">Due: {new Date(m.dueDate).toLocaleDateString()}</p>}
                      </div>
                    </div>
                    <select
                      className="bg-slate-700 border border-slate-600 text-slate-300 text-xs rounded-lg px-2 py-1"
                      value={m.status}
                      onChange={e => handleMilestoneStatus(m.id, e.target.value)}
                    >
                      <option value="Pending">Pending</option>
                      <option value="InProgress">In Progress</option>
                      <option value="Completed">Completed</option>
                    </select>
                  </div>
                ))
              )}
            </Card>
          )}

        </main>
      </div>
    </div>
  );
};
