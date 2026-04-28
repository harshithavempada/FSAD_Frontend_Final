// src/pages/ProfilePage.tsx
import React, { useState } from "react";
import { useNavigate } from "react-router-dom";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";
import { Card } from "../components/Card";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { LogOut, Save, Loader2, AlertCircle, CheckCircle } from "lucide-react";
import { updateProfile } from "../services/api";
import { useAuth } from "../context/AuthContext";

export const ProfilePage = () => {
  const { user, setUser, logout } = useAuth();
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: user?.fullName || "",
    institution: user?.institution || "",
    domain: user?.domain || "",
    password: "",
  });
  const [saving, setSaving] = useState(false);
  const [error, setError] = useState("");
  const [success, setSuccess] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleSave = async (e: React.FormEvent) => {
    e.preventDefault();
    setError(""); setSuccess("");
    setSaving(true);
    try {
      const updates: any = {
        fullName: form.fullName,
        institution: form.institution,
        domain: form.domain,
      };
      if (form.password) updates.password = form.password;
      const updated = await updateProfile(updates);
      setUser({ ...user!, ...updated });
      setSuccess("Profile updated successfully!");
      setForm({ ...form, password: "" });
    } catch (err: any) {
      setError(err.message || "Failed to update profile.");
    } finally {
      setSaving(false);
    }
  };

  const handleLogout = () => {
    logout();
    navigate("/");
  };

  return (
    <div className="flex h-screen bg-black text-white overflow-hidden">
      <Sidebar role={user?.role || "Researcher"} />
      <div className="flex-1 flex flex-col overflow-hidden">
        <Navbar title="My Profile" />
        <main className="flex-1 overflow-y-auto p-6">
          <div className="max-w-2xl mx-auto space-y-6">

            {/* Avatar / Info */}
            <Card className="p-6 flex items-center gap-6">
              <div className="h-20 w-20 rounded-full bg-pink-600/30 border-2 border-pink-500 flex items-center justify-center text-3xl font-bold text-pink-400">
                {user?.fullName?.[0]}
              </div>
              <div>
                <h2 className="text-xl font-bold text-white">{user?.fullName}</h2>
                <p className="text-slate-400">{user?.email}</p>
                <span className="inline-block mt-1 px-3 py-0.5 rounded-full text-xs font-medium bg-pink-600/20 text-pink-400 border border-pink-500/30">
                  {user?.role}
                </span>
              </div>
            </Card>

            {/* Edit form */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-4">Edit Profile</h3>

              {error && (
                <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm mb-4">
                  <AlertCircle className="h-4 w-4" /> {error}
                </div>
              )}
              {success && (
                <div className="flex items-center gap-2 bg-green-500/10 border border-green-500/30 text-green-400 px-4 py-3 rounded-lg text-sm mb-4">
                  <CheckCircle className="h-4 w-4" /> {success}
                </div>
              )}

              <form onSubmit={handleSave} className="space-y-4">
                <Input label="Full Name" name="fullName" value={form.fullName} onChange={handleChange} />
                <Input label="Institution" name="institution" value={form.institution} onChange={handleChange} />
                <Input label="Research Domain" name="domain" value={form.domain} onChange={handleChange} />
                <Input label="New Password (leave blank to keep current)" name="password" type="password"
                  placeholder="••••••••" value={form.password} onChange={handleChange} />
                <Button type="submit" className="flex items-center gap-2" disabled={saving}>
                  {saving ? <Loader2 className="h-4 w-4 animate-spin" /> : <Save className="h-4 w-4" />}
                  Save Changes
                </Button>
              </form>
            </Card>

            {/* Logout */}
            <Card className="p-6">
              <h3 className="text-lg font-semibold mb-2">Account</h3>
              <p className="text-slate-400 text-sm mb-4">Sign out of your account on this device.</p>
              <Button variant="outline" onClick={handleLogout} className="flex items-center gap-2 text-red-400 border-red-500/30 hover:bg-red-500/10">
                <LogOut className="h-4 w-4" /> Logout
              </Button>
            </Card>
          </div>
        </main>
      </div>
    </div>
  );
};
