import { BrowserRouter as Router, Routes, Route } from "react-router-dom";

import Login from "./pages/shared/Login";
import CitizenLogin from "./pages/citizen/CitizenLogin";
import Register from "./pages/citizen/Register";
import IssueList from "./components/IssueList";
import AdminLogin from "./pages/admin/AdminLogin";
import AdminDashboard from "./pages/admin/AdminDashboard";
import StaffLogin from "./pages/staff/StaffLogin";
import StaffRegister from "./pages/staff/StaffRegister";
import VerifyCitizen from "./pages/admin/VerifyCitizen";
import VerifyStaff from "./pages/admin/VerifyStaff";
import CitizenDashboard from "./pages/citizen/CitizenDashboard";
import CitizenComplaints from "./pages/citizen/CitizenComplaints";
import CitizenProfileSettings from "./pages/citizen/CitizenProfileSettings";
import StaffDashboard from "./pages/staff/StaffDashboard";
import StaffComplaintDetails from "./pages/staff/StaffComplaintDetails";
import StaffNotifications from "./pages/staff/StaffNotifications";
import StaffProfileSettings from "./pages/staff/StaffProfileSettings";

function App() {
  return (
    <Router>
      <Routes>

        {/* ── General ── */}
        <Route path="/"        element={<Login />} />
        <Route path="/login"   element={<Login />} />
        <Route path="/issues"  element={<IssueList />} />

        {/* ── Citizen ── */}
        <Route path="/citizen-login"     element={<CitizenLogin />} />
        <Route path="/register"          element={<Register />} />
        <Route path="/citizen-dashboard" element={<CitizenDashboard />} />
        <Route path="/citizen-complaints"element={<CitizenComplaints />} />
        <Route path="/citizen-profile"   element={<CitizenProfileSettings />} />
        <Route path="/verify-citizen/:id"element={<VerifyCitizen />} />

        {/* ── Staff ── */}
        <Route path="/staff-login"            element={<StaffLogin />} />
        {/* Keep /authority-register for old links, but prefer /staff-register */}
        <Route path="/staff-register"         element={<StaffRegister />} />
        <Route path="/authority-register"     element={<StaffRegister />} />
        <Route path="/staff-dashboard"        element={<StaffDashboard />} />
        <Route path="/staff-complaints/:id"   element={<StaffComplaintDetails />} />
        <Route path="/staff-notifications"    element={<StaffNotifications />} />
        <Route path="/staff-profile"          element={<StaffProfileSettings />} />
        <Route path="/verify-staff/:id"       element={<VerifyStaff />} />

        {/* ── Admin ── */}
        {/* AdminDashboard contains all admin sections inside it (sidebar navigation) */}
        <Route path="/admin-login"      element={<AdminLogin />} />
        <Route path="/admin/dashboard"  element={<AdminDashboard />} />
        <Route path="/admin-dashboard"  element={<AdminDashboard />} />

      </Routes>
    </Router>
  );
}

export default App;
