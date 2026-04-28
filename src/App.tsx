// src/App.tsx
import { BrowserRouter as Router, Routes, Route, Navigate } from "react-router-dom";
import { AuthProvider, useAuth } from "./context/AuthContext";
import { LoginPage } from "./pages/LoginPage";
import { RegisterPage } from "./pages/RegisterPage";
import { ResearcherDashboard } from "./pages/ResearcherDashboard";
import { AdminDashboard } from "./pages/AdminDashboard";
import { ProjectDetailsPage } from "./pages/ProjectDetailsPage";
import { MyProjectsPage } from "./pages/MyProjectsPage";
import { ExploreProjectsPage } from "./pages/ExploreProjectsPage";
import { MessagesPage } from "./pages/MessagesPage";
import { ProfilePage } from "./pages/ProfilePage";
import { AdminProjectsPage } from "./pages/AdminProjectsPage";
import { UserManagementPage } from "./pages/UserManagementPage";

// 🔐 Check login
const PrivateRoute = ({ children }: { children: React.ReactNode }) => {
  const { user } = useAuth();
  return user ? <>{children}</> : <Navigate to="/" replace />;
};

// 🔐 Check role
const RoleRoute = ({ role, children }: { role: string; children: React.ReactNode }) => {
  const { user } = useAuth();

  if (!user) return <Navigate to="/" replace />;

  if (user.role !== role) {
    return <Navigate to={user.role === "Admin" ? "/admin" : "/researcher"} replace />;
  }

  return <>{children}</>;
};

function AppRoutes() {
  return (
    <Routes>
      {/* Public */}
      <Route path="/" element={<LoginPage />} />
      <Route path="/register" element={<RegisterPage />} />

      {/* Researcher */}
      {/* Dashboards */}

<Route
  path="/admin"
  element={
    <PrivateRoute>
      <RoleRoute role="Admin">
        <AdminDashboard />
      </RoleRoute>
    </PrivateRoute>
  }
/>

<Route
  path="/researcher"
  element={
    <PrivateRoute>
      <RoleRoute role="Researcher">
        <ResearcherDashboard />
      </RoleRoute>
    </PrivateRoute>
  }
/>
      {/* Common Protected */}
      <Route path="/project/:id" element={<PrivateRoute><ProjectDetailsPage /></PrivateRoute>} />
      <Route path="/my-projects" element={<PrivateRoute><MyProjectsPage /></PrivateRoute>} />
      <Route path="/explore" element={<PrivateRoute><ExploreProjectsPage /></PrivateRoute>} />
      <Route path="/messages" element={<PrivateRoute><MessagesPage /></PrivateRoute>} />
      <Route path="/profile" element={<PrivateRoute><ProfilePage /></PrivateRoute>} />

      {/* Fallback */}
      <Route path="*" element={<Navigate to="/" replace />} />
    </Routes>
  );
}

export default function App() {
  return (
    <AuthProvider>
      <Router>
        <AppRoutes />
      </Router>
    </AuthProvider>
  );
}