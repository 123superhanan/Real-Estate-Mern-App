// frontend/src/components/AdminPanel.jsx
import React from "react";
import { Link } from "react-router-dom";
import { Settings } from "lucide-react";
import { useAuth } from "../hooks/useAuth";

const AdminPanel = () => {
  const { user } = useAuth();

  if (user?.role !== "admin") {
    return (
      <div className="container mx-auto px-4 py-12 text-center">
        <h2 className="text-2xl font-bold text-red-600">Access Denied</h2>
        <p className="mt-2">
          You don't have permission to access the admin panel.
        </p>
        <Link
          to="/admin-dashboard"
          className="text-blue-600 hover:underline mt-4 inline-block"
        >
          Go to Home
        </Link>
      </div>
    );
  }

  // If user is admin, redirect to the full admin dashboard
  window.location.href = "/admin";
  return null;
};

export default AdminPanel;
