import React from "react";
import { BrowserRouter as Router, Routes, Route } from "react-router-dom";
import { AuthProvider } from "./context/AuthContext";
import Header from "./components/Header";
import Footer from "./components/Footer";
import HomePage from "./pages/Home";
import Listings from "./pages/Listings";
import Property from "./pages/Property";
import AddProperty from "./pages/AddProperty";
import Profile from "./pages/Profile";
import AdminDashboard from "./pages/AdminDashboard";
import UserAuth from "./components/UserAuth";
import ProtectedRoute from "./components/ProtectedRoute";
import { ToastContainer } from "react-toastify";

const App = () => {
  return (
    <>
      <AuthProvider>
        <Router>
          <div className="min-h-screen flex flex-col bg-gray-50">
            <Header />
            <main className="flex-grow">
              <Routes>
                <Route path="/" element={<HomePage />} />
                <Route path="/listings" element={<Listings />} />
                <Route path="/property/:id" element={<Property />} />

                {/* 🔒 Only Admin, Owner, Agent can add property */}
                <Route
                  path="/add-property"
                  element={
                    <ProtectedRoute roles={["admin", "owner", "agent"]}>
                      <AddProperty />
                    </ProtectedRoute>
                  }
                />

                <Route path="/profile" element={<Profile />} />
                <Route path="/auth" element={<UserAuth />} />

                {/*  Admin-only dashboard */}
                <Route
                  path="/admin"
                  element={
                    <ProtectedRoute roles={["admin"]}>
                      <AdminDashboard />
                    </ProtectedRoute>
                  }
                />
              </Routes>
            </main>
            <Footer />
          </div>
          <ToastContainer
            position="top-left"
            autoClose={3000}
            hideProgressBar={false}
            newestOnTop
            closeOnClick
            pauseOnHover
            draggable
            theme="colored"
            limit={3}
            toastClassName="rounded-md shadow-md"
          />
        </Router>
      </AuthProvider>
    </>
  );
};

export default App;
