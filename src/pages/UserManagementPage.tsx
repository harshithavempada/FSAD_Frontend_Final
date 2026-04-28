import React from "react";
import { Sidebar } from "../components/Sidebar";
import { Navbar } from "../components/Navbar";

export const UserManagementPage = () => {
  return (
    <div className="flex h-screen bg-black text-white">
      <Sidebar role="Admin" />
      <div className="flex-1">
        <Navbar title="User Management" />
        <div className="p-6">
          <h1 className="text-2xl font-bold">User Management</h1>
          <p className="text-slate-400 mt-2">
            Manage users here.
          </p>
        </div>
      </div>
    </div>
  );
};