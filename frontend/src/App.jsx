import { Routes, Route } from "react-router-dom";
import Login from "./pages/Login";
import Register from "./pages/Register";
import Stores from "./pages/Stores";
import AdminDashboard from "./pages/AdminDashboard";
import Navbar from "./components/Navbar";
import ProtectedRoute from "./components/ProtectedRoute";
import OwnerDashboard from "./pages/OwnerDashboard";
import AdminStores from "./pages/AdminStores";
import UpdatePassword from "./pages/UpdatePassword";
import UserDetails from "./pages/UserDetails";
import AdminUsers from "./pages/AdminUsers";

function App() {
  return (
    <>
      <Navbar />

      <Routes>

        <Route path="/" element={<Login />} />
        <Route path="/register" element={<Register />} />

        {/* USER */}
        <Route
          path="/stores"
          element={
            <ProtectedRoute allowedRole="USER">
              <Stores />
            </ProtectedRoute>
          }
        />

        {/* ADMIN DASHBOARD */}
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />

        {/* ADMIN STORES */}
        <Route
          path="/admin/stores"
          element={
            <ProtectedRoute allowedRole="ADMIN">
              <AdminStores />
            </ProtectedRoute>
          }
        />

        {/* OWNER */}
      <Route
  path="/owner-dashboard"
  element={
    <ProtectedRoute allowedRole="OWNER">
      <OwnerDashboard />
    </ProtectedRoute>
  }
/>

<Route
  path="/update-password"
  element={
    <ProtectedRoute>
      <UpdatePassword />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/user/:id"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <UserDetails />
    </ProtectedRoute>
  }
/>

<Route
  path="/admin/users"
  element={
    <ProtectedRoute allowedRole="ADMIN">
      <AdminUsers />
    </ProtectedRoute>
  }
/>
      </Routes>
    </>
  );
}

export default App;