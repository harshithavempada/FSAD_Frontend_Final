// src/pages/RegisterPage.tsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { Button } from "../components/Button";
import { Input } from "../components/Input";
import { GraduationCap, AlertCircle, Loader2 } from "lucide-react";
import { register } from "../services/api";

export const RegisterPage = () => {
  const navigate = useNavigate();

  const [form, setForm] = useState({
    fullName: "",
    email: "",
    password: "",
    institution: "",
    domain: "",
    role: "Researcher" as "Admin" | "Researcher",
  });
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState("");

  const handleChange = (e: React.ChangeEvent<HTMLInputElement>) => {
    setForm({ ...form, [e.target.name]: e.target.value });
  };

  const handleRegister = async (e: React.FormEvent) => {
    e.preventDefault();
    setError("");
    setLoading(true);
    try {
      await register(form);
      navigate("/"); // Go to login after successful register
    } catch (err: any) {
      setError(err.message || "Registration failed. Try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="min-h-screen bg-black flex items-center justify-center p-4 py-12">
      <div className="max-w-xl w-full space-y-8 bg-slate-900 p-8 rounded-2xl border border-slate-800 shadow-xl shadow-black/50">
        <div className="text-center">
          <div className="inline-flex items-center justify-center p-3 bg-pink-600 rounded-xl mb-4">
            <GraduationCap className="h-8 w-8 text-white" />
          </div>
          <h2 className="text-3xl font-bold text-white">Join ResearchHub</h2>
          <p className="mt-2 text-slate-400">Empowering global research collaboration</p>
        </div>

        {error && (
          <div className="flex items-center gap-2 bg-red-500/10 border border-red-500/30 text-red-400 px-4 py-3 rounded-lg text-sm">
            <AlertCircle className="h-4 w-4 shrink-0" />
            {error}
          </div>
        )}

        <form className="mt-8 space-y-6" onSubmit={handleRegister}>
          <div className="grid grid-cols-1 md:grid-cols-2 gap-4">
            <Input label="Full Name" name="fullName" placeholder="Dr. Jane Doe" value={form.fullName} onChange={handleChange} required />
            <Input label="Email Address" name="email" type="email" placeholder="jane@university.edu" value={form.email} onChange={handleChange} required />
            <Input label="Institution" name="institution" placeholder="University of Excellence" value={form.institution} onChange={handleChange} required />
            <Input label="Research Domain" name="domain" placeholder="e.g. Astrophysics" value={form.domain} onChange={handleChange} required />
            <Input label="Password" name="password" type="password" placeholder="••••••••" value={form.password} onChange={handleChange} required className="md:col-span-2" />
          </div>

          <div className="space-y-1.5">
            <label className="text-sm font-medium text-slate-300">Register as</label>
            <div className="grid grid-cols-2 gap-3">
              {(["Researcher", "Admin"] as const).map((r) => (
                <button
                  key={r}
                  type="button"
                  onClick={() => setForm({ ...form, role: r })}
                  className={`py-2 px-4 rounded-lg text-sm font-medium border transition-all ${
                    form.role === r
                      ? "bg-pink-500/10 border-pink-500/30 text-pink-500 shadow-sm"
                      : "bg-slate-800 border-slate-700 text-slate-400 hover:bg-slate-700"
                  }`}
                >
                  {r}
                </button>
              ))}
            </div>
          </div>

          <Button type="submit" className="w-full" size="lg" disabled={loading}>
            {loading ? (
              <span className="flex items-center justify-center gap-2">
                <Loader2 className="h-4 w-4 animate-spin" /> Creating account...
              </span>
            ) : (
              "Create Account"
            )}
          </Button>
        </form>

        <p className="text-center text-sm text-slate-400">
          Already have an account?{" "}
          <Link to="/" className="font-medium text-pink-500 hover:text-pink-400">
            Sign in here
          </Link>
        </p>
      </div>
    </div>
  );
};
