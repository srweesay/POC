import { Route, Routes } from "react-router-dom";
import NavBar from "./components/NavBar.jsx";
import Home from "./pages/Home.jsx";
import Login from "./pages/Login.jsx";
import Register from "./pages/Register.jsx";
import AuthCallback from "./pages/AuthCallback.jsx";
import ProfilePage from "./pages/ProfilePage.jsx"; // <--- ADD THIS IMPORT
import InvestorDashboard from "./pages/investor/InvestorDashboard.jsx";
import AdminDashboard from "./pages/admin/AdminDashboard.jsx";
import CsdDashboard from "./pages/csd/CsdDashboard.jsx";
import ProtectedRoute from "./routes/ProtectedRoute.jsx";

export default function App() {
  return (
    <div
      className="container"
      style={{ minHeight: "100vh", display: "flex", flexDirection: "column" }}
    >
      <NavBar />
      <Routes>
        <Route path="/" element={<Home />} />
        <Route path="/login" element={<Login />} />
        <Route path="/register" element={<Register />} />
        <Route path="/auth/callback" element={<AuthCallback />} />
        <Route
          path="/profile" // <--- ADD THIS ROUTE
          element={
            <ProtectedRoute allowRole={['INVESTOR', 'ADMIN', 'CSD_OPERATOR']}>
              <ProfilePage />
            </ProtectedRoute>
          }
        />
        <Route
          path="/investor"
          element={
            <ProtectedRoute allowRole="INVESTOR">
              <InvestorDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/admin"
          element={
            <ProtectedRoute allowRole="ADMIN">
              <AdminDashboard />
            </ProtectedRoute>
          }
        />
        <Route
          path="/csd"
          element={
            <ProtectedRoute allowRole="CSD_OPERATOR">
              <CsdDashboard />
            </ProtectedRoute>
          }
        />
      </Routes>
    </div>
  );
}
