// src/services/api.ts
// Central API service - connects React frontend to Spring Boot backend

const BASE_URL = import.meta.env.VITE_API_URL || "http://localhost:8080/api";

// ─── Helpers ──────────────────────────────────────────────────────────────────
const getHeaders = () => ({
  "Content-Type": "application/json",
  Authorization: `Bearer ${localStorage.getItem("token") || ""}`,
});

const handleResponse = async (res: Response) => {
  if (!res.ok) {
    const error = await res.text();
    throw new Error(error || `HTTP ${res.status}`);
  }
  const text = await res.text();
  return text ? JSON.parse(text) : null;
};

// ─── AUTH ─────────────────────────────────────────────────────────────────────
export interface AuthUser {
  id: number;
  fullName: string;
  email: string;
  role: "Admin" | "Researcher";
  institution?: string;
  domain?: string;
  avatar?: string;
  token?: string;
}

export const login = async (email: string, password: string): Promise<AuthUser> => {
  const res = await fetch(`${BASE_URL}/auth/login`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify({ email, password }),
  });
  const data = await handleResponse(res);
  localStorage.setItem("token", data.token);
  localStorage.setItem("user", JSON.stringify(data));
  return data;
};

export const register = async (payload: {
  fullName: string;
  email: string;
  password: string;
  institution: string;
  domain: string;
  role: "Admin" | "Researcher";
}): Promise<void> => {
  const res = await fetch(`${BASE_URL}/auth/register`, {
    method: "POST",
    headers: { "Content-Type": "application/json" },
    body: JSON.stringify(payload),
  });
  await handleResponse(res);
};

export const logout = () => {
  localStorage.removeItem("token");
  localStorage.removeItem("user");
};

export const getCurrentUser = (): AuthUser | null => {
  const raw = localStorage.getItem("user");
  return raw ? JSON.parse(raw) : null;
};

// ─── PROJECTS ─────────────────────────────────────────────────────────────────
export interface Project {
  id: number;
  title: string;
  domain: string;
  description: string;
  status: "Pending" | "Active" | "Completed" | "Rejected";
  owner: { id: number; fullName: string; email: string };
  members: { id: number; fullName: string; email: string }[];
  createdAt: string;
}

export const getAllProjects = async (): Promise<Project[]> => {
  const res = await fetch(`${BASE_URL}/projects`, { headers: getHeaders() });
  return handleResponse(res);
};

export const getProject = async (id: number): Promise<Project> => {
  const res = await fetch(`${BASE_URL}/projects/${id}`, { headers: getHeaders() });
  return handleResponse(res);
};

export const getMyProjects = async (): Promise<Project[]> => {
  const res = await fetch(`${BASE_URL}/projects/my`, { headers: getHeaders() });
  return handleResponse(res);
};

export const createProject = async (payload: {
  title: string;
  domain: string;
  description: string;
}): Promise<Project> => {
  const res = await fetch(`${BASE_URL}/projects`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const updateProjectStatus = async (
  id: number,
  status: string
): Promise<Project> => {
  const res = await fetch(`${BASE_URL}/projects/${id}/status`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
};

export const addMemberToProject = async (
  projectId: number,
  userId: number
): Promise<void> => {
  const res = await fetch(`${BASE_URL}/projects/${projectId}/members/${userId}`, {
    method: "POST",
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const deleteProject = async (id: number): Promise<void> => {
  const res = await fetch(`${BASE_URL}/projects/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ─── DOCUMENTS ────────────────────────────────────────────────────────────────
export interface Document {
  id: number;
  fileName: string;
  fileType: string;
  fileSize: number;
  uploadedAt: string;
  uploadedBy: { id: number; fullName: string };
  project: { id: number; title: string };
}

export const getProjectDocuments = async (projectId: number): Promise<Document[]> => {
  const res = await fetch(`${BASE_URL}/documents/project/${projectId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const uploadDocument = async (
  file: File,
  projectId: number
): Promise<Document> => {
  const formData = new FormData();
  formData.append("file", file);
  formData.append("projectId", String(projectId));

  const res = await fetch(`${BASE_URL}/documents/upload`, {
    method: "POST",
    headers: { Authorization: `Bearer ${localStorage.getItem("token") || ""}` },
    body: formData,
  });
  return handleResponse(res);
};

export const downloadDocument = (id: number, fileName: string) => {
  const token = localStorage.getItem("token");
  fetch(`${BASE_URL}/documents/download/${id}`, {
    headers: { Authorization: `Bearer ${token}` },
  })
    .then((res) => res.blob())
    .then((blob) => {
      const url = window.URL.createObjectURL(blob);
      const a = document.createElement("a");
      a.href = url;
      a.download = fileName;
      a.click();
      window.URL.revokeObjectURL(url);
    });
};

export const deleteDocument = async (id: number): Promise<void> => {
  const res = await fetch(`${BASE_URL}/documents/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ─── MESSAGES ─────────────────────────────────────────────────────────────────
export interface Message {
  id: number;
  content: string;
  timestamp: string;
  sender: { id: number; fullName: string; avatar?: string };
  project?: { id: number };
  receiver?: { id: number; fullName: string };
}

export const getProjectMessages = async (projectId: number): Promise<Message[]> => {
  const res = await fetch(`${BASE_URL}/messages/project/${projectId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const getDirectMessages = async (otherUserId: number): Promise<Message[]> => {
  const res = await fetch(`${BASE_URL}/messages/direct/${otherUserId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const sendMessage = async (payload: {
  content: string;
  projectId?: number;
  receiverId?: number;
}): Promise<Message> => {
  const res = await fetch(`${BASE_URL}/messages`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

// ─── MILESTONES ───────────────────────────────────────────────────────────────
export interface Milestone {
  id: number;
  title: string;
  description: string;
  dueDate: string;
  status: "Pending" | "InProgress" | "Completed";
  project: { id: number; title: string };
  createdAt: string;
}

export const getProjectMilestones = async (projectId: number): Promise<Milestone[]> => {
  const res = await fetch(`${BASE_URL}/milestones/project/${projectId}`, {
    headers: getHeaders(),
  });
  return handleResponse(res);
};

export const createMilestone = async (payload: {
  title: string;
  description: string;
  dueDate: string;
  projectId: number;
}): Promise<Milestone> => {
  const res = await fetch(`${BASE_URL}/milestones`, {
    method: "POST",
    headers: getHeaders(),
    body: JSON.stringify(payload),
  });
  return handleResponse(res);
};

export const updateMilestoneStatus = async (
  id: number,
  status: string
): Promise<Milestone> => {
  const res = await fetch(`${BASE_URL}/milestones/${id}/status`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify({ status }),
  });
  return handleResponse(res);
};

export const deleteMilestone = async (id: number): Promise<void> => {
  const res = await fetch(`${BASE_URL}/milestones/${id}`, {
    method: "DELETE",
    headers: getHeaders(),
  });
  return handleResponse(res);
};

// ─── USERS ────────────────────────────────────────────────────────────────────
export const getAllUsers = async () => {
  const res = await fetch(`${BASE_URL}/users`, { headers: getHeaders() });
  return handleResponse(res);
};

export const updateProfile = async (updates: {
  fullName?: string;
  institution?: string;
  domain?: string;
  avatar?: string;
  password?: string;
}) => {
  const res = await fetch(`${BASE_URL}/users/profile`, {
    method: "PUT",
    headers: getHeaders(),
    body: JSON.stringify(updates),
  });
  return handleResponse(res);
};
