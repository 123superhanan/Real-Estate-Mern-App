// src/context/AdminContext.jsx
import React, {
  createContext,
  useContext,
  useState,
  useEffect,
  useCallback,
} from "react";
import api from "../utils/api";
import { toast } from "react-toastify";

const AdminContext = createContext();

export const AdminProvider = ({ children }) => {
  const [properties, setProperties] = useState([]);
  const [users, setUsers] = useState([]);
  const [stats, setStats] = useState(null);
  const [loading, setLoading] = useState(false);

  const fetchStats = useCallback(async () => {
    try {
      const { data } = await api.get("/admin/stats");
      if (data?.success) setStats(data.stats || data);
    } catch (err) {
      console.error("fetchStats", err);
    }
  }, []);

  const fetchProperties = useCallback(async (opts = {}) => {
    try {
      setLoading(true);
      const { limit, page, query } = opts;
      const q = [];
      if (limit) q.push(`limit=${limit}`);
      if (page) q.push(`page=${page}`);
      if (query) q.push(`q=${encodeURIComponent(query)}`);
      const url = `/admin/properties${q.length ? `?${q.join("&")}` : ""}`;
      const { data } = await api.get(url);
      if (data?.success) {
        const items = data.items.map((p) => ({
          id: p._id || p.id,
          title: p.title,
          images: p.images?.length
            ? p.images
            : ["https://placehold.co/100x100"],
          agent: p.agent || { name: "Unknown", email: "" },
          status: p.status || "pending",
          location: p.location || "",
          ...p,
        }));
        setProperties(items);
      }
    } catch (err) {
      console.error("fetchProperties", err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchUsers = useCallback(async (opts = {}) => {
    try {
      setLoading(true);
      const { limit, page, query } = opts;
      const q = [];
      if (limit) q.push(`limit=${limit}`);
      if (page) q.push(`page=${page}`);
      if (query) q.push(`q=${encodeURIComponent(query)}`);
      const url = `/admin/users${q.length ? `?${q.join("&")}` : ""}`;
      const { data } = await api.get(url);
      if (data?.success) {
        const items = data.items.map((u) => ({
          id: u._id || u.id,
          name: u.name,
          email: u.email,
          role: u.role,
          status: u.status || "active",
          joined: u.createdAt
            ? new Date(u.createdAt).toLocaleDateString()
            : u.joined,
          ...u,
        }));
        setUsers(items);
      }
    } catch (err) {
      console.error("fetchUsers", err);
    } finally {
      setLoading(false);
    }
  }, []);

  // Changed POST → PATCH to match backend
  const approveProperty = async (propertyId) => {
    try {
      const { data } = await api.patch(
        `/admin/properties/${propertyId}/approve`
      );
      if (data?.success) {
        setProperties((prev) =>
          prev.map((p) =>
            p.id === propertyId ? { ...p, status: "approved" } : p
          )
        );
        toast.success("Property approved");
      } else toast.error(data.message || "Could not approve property");
    } catch (err) {
      console.error(err);
      toast.error("Error approving property");
    }
  };

  const rejectProperty = async (propertyId) => {
    try {
      const { data } = await api.patch(
        `/admin/properties/${propertyId}/reject`
      );
      if (data?.success) {
        setProperties((prev) =>
          prev.map((p) =>
            p.id === propertyId ? { ...p, status: "rejected" } : p
          )
        );
        toast.success("Property rejected");
      } else toast.error(data.message || "Could not reject property");
    } catch (err) {
      console.error(err);
      toast.error("Error rejecting property");
    }
  };

  const deleteProperty = async (propertyId) => {
    try {
      const { data } = await api.delete(`/admin/properties/${propertyId}`);
      if (data?.success) {
        setProperties((prev) => prev.filter((p) => p.id !== propertyId));
        toast.success("Property deleted");
      } else toast.error(data.message || "Could not delete property");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting property");
    }
  };

  const deleteUser = async (userId) => {
    try {
      const { data } = await api.delete(`/admin/users/${userId}`);
      if (data?.success) {
        setUsers((prev) => prev.filter((u) => u.id !== userId));
        toast.success("User deleted");
      } else toast.error(data.message || "Could not delete user");
    } catch (err) {
      console.error(err);
      toast.error("Error deleting user");
    }
  };

  const refreshAll = useCallback(async () => {
    await Promise.all([
      fetchStats(),
      fetchProperties({ limit: 10 }),
      fetchUsers({ limit: 10 }),
    ]);
  }, [fetchStats, fetchProperties, fetchUsers]);

  useEffect(() => {
    refreshAll();
  }, [refreshAll]);

  return (
    <AdminContext.Provider
      value={{
        properties,
        users,
        stats,
        loading,
        fetchStats,
        fetchProperties,
        fetchUsers,
        refreshAll,
        approveProperty,
        rejectProperty,
        deleteProperty,
        deleteUser,
      }}
    >
      {children}
    </AdminContext.Provider>
  );
};

export const useAdmin = () => useContext(AdminContext);
export default AdminContext;
