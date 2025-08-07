// src/components/Header.jsx
import React, { useState } from "react";
import { Link, useNavigate } from "react-router-dom";
import { User, LogOut } from "lucide-react";
import { useAuth } from "../hooks/useAuth"; // <- change path if your hook is at ../context/AuthContext

const roleNavMap = {
  guest: [
    { to: "/", label: "Home", type: "scroll", id: "hero" },
    { to: "/listings", label: "Listings" },

    { to: "/auth", label: "Login / Sign Up" },
  ],
  user: [
    { to: "/", label: "Home", type: "scroll", id: "hero" },
    { to: "/listings", label: "Listings" },
    { to: "/profile", label: "Profile" },
  ],
  owner: [
    { to: "/", label: "Home", type: "scroll", id: "hero" },
    { to: "/listings", label: "Listings" },
    { to: "/add-property", label: "Add Property" },
    { to: "/profile", label: "Profile" },
  ],
  agent: [
    { to: "/", label: "Home", type: "scroll", id: "hero" },
    { to: "/listings", label: "Listings" },
    { to: "/add-property", label: "Add Property" },
    { to: "/profile", label: "Profile" },
  ],
  admin: [
    { to: "/", label: "Home", type: "scroll", id: "hero" },
    { to: "/listings", label: "Listings" },
    { to: "/add-property", label: "Add Property" },
    { to: "/admin", label: "Admin Dashboard" },
    { to: "/profile", label: "Profile" },
  ],
};

const Header = () => {
  const { isLoggedIn, user, logout } = useAuth();
  const navigate = useNavigate();
  const [isMenuOpen, setIsMenuOpen] = useState(false);

  const role = isLoggedIn ? user?.role || "user" : "guest";
  const navItems = roleNavMap[role] || roleNavMap.guest;

  const handleLogout = () => {
    logout();
    setIsMenuOpen(false);
    navigate("/");
  };

  const scrollOrNavigate = (item) => {
    if (item.type === "scroll" && typeof window !== "undefined") {
      if (window.location.pathname === "/") {
        const section = document.getElementById(item.id);
        if (section) {
          section.scrollIntoView({ behavior: "smooth" });
          setIsMenuOpen(false);
          return;
        }
      }
      // if not on home, send to home with hash
      window.location.href = `/#${item.id}`;
      return;
    }
    // normal link
    navigate(item.to);
    setIsMenuOpen(false);
  };

  return (
    <header className="bg-white shadow-md sticky top-0 z-50">
      <div className="container mx-auto px-4 py-4">
        <div className="flex justify-between items-center">
          <Link to="/" className="text-2xl font-bold text-blue-600">
            RealEstate
          </Link>

          {/* Desktop nav */}
          <nav className="hidden md:flex space-x-6">
            {navItems.map((item) =>
              item.type === "scroll" ? (
                <button
                  key={item.label}
                  onClick={() => scrollOrNavigate(item)}
                  className="text-gray-700 hover:text-blue-600"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  className="text-gray-700 hover:text-blue-600"
                >
                  {item.label}
                </Link>
              )
            )}
          </nav>

          {/* Mobile / user area */}
          <div className="flex items-center space-x-4">
            {/* small screen menu toggle */}
            <div className="md:hidden">
              <button
                onClick={() => setIsMenuOpen(!isMenuOpen)}
                className="px-3 py-2 border rounded-md"
                aria-label="Toggle menu"
              >
                ☰
              </button>
            </div>

            {isLoggedIn ? (
              <div className="relative">
                <button
                  onClick={() => setIsMenuOpen(!isMenuOpen)}
                  className="flex items-center space-x-2 bg-gray-100 rounded-full p-2"
                  aria-haspopup="true"
                  aria-expanded={isMenuOpen}
                >
                  <User className="h-5 w-5" />
                  <span className="hidden md:inline">{user?.name}</span>
                </button>

                {/* dropdown */}
                {isMenuOpen && (
                  <div className="absolute right-0 mt-2 w-56 bg-white rounded-md shadow-lg py-1 z-50">
                    {/* Render same nav items in dropdown */}
                    {navItems.map((item) =>
                      item.type === "scroll" ? (
                        <button
                          key={item.label}
                          onClick={() => scrollOrNavigate(item)}
                          className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {item.label}
                        </button>
                      ) : (
                        <Link
                          key={item.label}
                          to={item.to}
                          onClick={() => setIsMenuOpen(false)}
                          className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        >
                          {item.label}
                        </Link>
                      )
                    )}

                    <div className="border-t my-1" />

                    {user?.role === "admin" && (
                      <Link
                        to="/admin"
                        className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                        onClick={() => setIsMenuOpen(false)}
                      >
                        Admin Panel
                      </Link>
                    )}

                    <button
                      onClick={handleLogout}
                      className="flex items-center gap-2 w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                    >
                      <LogOut className="h-4 w-4" />
                      Logout
                    </button>
                  </div>
                )}
              </div>
            ) : (
              <Link
                to="/auth"
                className="bg-blue-600 text-white px-4 py-2 rounded-md hover:bg-blue-700"
              >
                Login
              </Link>
            )}
          </div>
        </div>

        {/* Mobile nav list (below header) */}
        {isMenuOpen && (
          <div className="md:hidden mt-2 space-y-1">
            {navItems.map((item) =>
              item.type === "scroll" ? (
                <button
                  key={item.label}
                  onClick={() => scrollOrNavigate(item)}
                  className="block w-full text-left px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  {item.label}
                </button>
              ) : (
                <Link
                  key={item.label}
                  to={item.to}
                  onClick={() => setIsMenuOpen(false)}
                  className="block px-4 py-2 text-sm text-gray-700 hover:bg-gray-100"
                >
                  {item.label}
                </Link>
              )
            )}
          </div>
        )}
      </div>
    </header>
  );
};

export default Header;
