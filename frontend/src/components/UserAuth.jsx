// src/components/UserAuth.jsx
import React, { useState } from "react";
import { useAuth } from "../context/AuthContext";
import { useNavigate } from "react-router-dom";
import { toast } from "react-toastify";

const UserAuth = () => {
  const { signup, login, loading } = useAuth();
  const navigate = useNavigate();

  const [isLogin, setIsLogin] = useState(true);
  const [formData, setFormData] = useState({
    name: "",
    email: "",
    password: "",
    role: "user", // default corrected
  });
  const [error, setError] = useState(null);

  const handleLogin = async (e) => {
    e.preventDefault();
    setError(null);
    const res = await login(formData.email, formData.password);
    if (res?.token) {
      navigate("/");
      toast.success("Login successful!");
    } else {
      toast.error(res?.message || "Login failed");
    }
  };

  const handleSignup = async (e) => {
    e.preventDefault();
    setError(null);

    const payload = {
      name: formData.name,
      email: formData.email,
      password: formData.password,
      role: formData.role, // e.g. 'admin'|'owner'|'agent'|'user'
    };

    // Add initSecret only when admin requested AND env var present.
    // Note: REACT_APP_INIT_ADMIN_SECRET is embedded at build time and is not secret in distributed builds.
    if (
      formData.role === "admin" &&
      process.env.REACT_APP_INIT_ADMIN_SECRET &&
      process.env.REACT_APP_INIT_ADMIN_SECRET.length > 0
    ) {
      payload.initSecret = process.env.REACT_APP_INIT_ADMIN_SECRET;
    }

    const res = await signup(payload);

    if (res?.token) {
      if (res.user?.role === "admin") {
        toast.success("You are now an admin — welcome!");
      } else {
        toast.success("Signup successful!");
      }
      navigate("/");
    } else {
      if (res?.errors) {
        setError(res.errors.map((er) => er.msg).join(", "));
      } else {
        toast.error(res?.message || "Signup failed");
      }
    }
  };

  return (
    <div className="min-h-screen flex items-center justify-center bg-gray-50">
      <div className="bg-white p-8 rounded-lg shadow-md w-full max-w-md">
        <h2 className="text-2xl font-bold mb-6 text-center">
          {isLogin ? "Login to Your Account" : "Create an Account"}
        </h2>

        {error && <div className="mb-4 text-sm text-red-600">{error}</div>}

        <form onSubmit={isLogin ? handleLogin : handleSignup}>
          {!isLogin && (
            <div className="mb-4">
              <input
                type="text"
                placeholder="Full Name"
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.name}
                onChange={(e) =>
                  setFormData({ ...formData, name: e.target.value })
                }
                required
                autoComplete="name"
              />
            </div>
          )}

          <div className="mb-4">
            <input
              type="email"
              placeholder="Email Address"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.email}
              onChange={(e) =>
                setFormData({ ...formData, email: e.target.value })
              }
              required
              autoComplete="email"
            />
          </div>

          <div className="mb-4">
            <input
              type="password"
              placeholder="Password"
              className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
              value={formData.password}
              onChange={(e) =>
                setFormData({ ...formData, password: e.target.value })
              }
              required
              autoComplete={isLogin ? "current-password" : "new-password"}
            />
          </div>

          {!isLogin && (
            <div className="mb-4">
              <select
                className="w-full px-3 py-2 border border-gray-300 rounded-md focus:outline-none focus:ring-2 focus:ring-blue-500"
                value={formData.role}
                onChange={(e) =>
                  setFormData({ ...formData, role: e.target.value })
                }
              >
                <option value="user">Buyer/Tenant</option>
                <option value="owner">Property Owner</option>
                <option value="agent">Real Estate Agent</option>
                <option value="admin">Admin</option>
              </select>
            </div>
          )}

          <button
            type="submit"
            disabled={loading}
            className="w-full bg-blue-600 text-white py-2 rounded-md hover:bg-blue-700 mb-4 disabled:opacity-60"
          >
            {isLogin
              ? loading
                ? "Logging in..."
                : "Login"
              : loading
              ? "Signing up..."
              : "Sign Up"}
          </button>
        </form>

        <div className="text-center">
          <button
            onClick={() => {
              setIsLogin(!isLogin);
              setError(null);
            }}
            className="text-blue-600 hover:text-blue-800"
          >
            {isLogin
              ? "Don't have an account? Sign Up"
              : "Already have an account? Login"}
          </button>
        </div>
      </div>
    </div>
  );
};

export default UserAuth;
