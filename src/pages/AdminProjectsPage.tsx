import React from "react";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";

export const AdminProjectsPage = () => {
  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar role="Admin" />
      <div className="flex-1">
        <Navbar title="Manage Projects" />
        <div className="p-6">
          <h1 className="text-2xl font-bold">Manage Projects</h1>
          <p className="text-slate-400 mt-2">
            Manage all projects here.
          </p>
        </div>
      </div>
    </div>
  );
};