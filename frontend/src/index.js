// frontend/src/index.js
import React from "react";
import ReactDOM from "react-dom/client";
import App from "./App";
import "./styles/index.css";
import { PropertyProvider } from "./context/PropertyContext";
import { AuthProvider } from "./context/AuthContext";
import { AdminProvider } from "./context/AdminContext";
ReactDOM.createRoot(document.getElementById("root")).render(
  <AuthProvider>
    <AdminProvider>
      <PropertyProvider>
        <App />
      </PropertyProvider>
    </AdminProvider>
  </AuthProvider>
);
