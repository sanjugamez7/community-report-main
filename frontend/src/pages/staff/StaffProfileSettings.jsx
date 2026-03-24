import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getStaffToken } from "../../services/api";
import "./StaffProfileSettings.css";

function StaffProfileSettings() {
  const navigate = useNavigate();
  const [profileInfo, setProfileInfo] = useState({
    name: localStorage.getItem("staffName") || "",
    email: localStorage.getItem("staffEmail") || "",
    department: localStorage.getItem("staffDepartment") || "Staff",
  });

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    password: "",
    confirmPassword: "",
  });
  const [pageLoading, setPageLoading] = useState(true);
  const [showPassword, setShowPassword] = useState(false);
  const [showConfirm, setShowConfirm] = useState(false);
  const [success, setSuccess] = useState("");
  const [error, setError]   = useState("");
  const [loading, setLoading] = useState(false);
  const displayName = formData.name.trim() || profileInfo.name || "Staff Authority";
  const avatarLetter = (displayName || profileInfo.email).charAt(0).toUpperCase() || "S";

  useEffect(() => {
    const token = getStaffToken();
    if (!token) {
      navigate("/staff-login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await API.get("/authority/profile", authHeader(token));
        const authority = res.data || {};

        setProfileInfo({
          name: authority.name || "",
          email: authority.email || localStorage.getItem("staffEmail") || "",
          department: authority.department || localStorage.getItem("staffDepartment") || "Staff",
        });
        setFormData((prev) => ({
          ...prev,
          name: authority.name || "",
          phone: authority.phone || "",
        }));

        localStorage.setItem("staffName", authority.name || "");
        localStorage.setItem("staffEmail", authority.email || "");
        localStorage.setItem("staffDepartment", authority.department || "Staff");
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("authorityToken");
          localStorage.removeItem("staffName");
          localStorage.removeItem("staffEmail");
          localStorage.removeItem("staffDepartment");
          navigate("/staff-login");
          return;
        }
        setError(err.response?.data?.message || "Failed to load profile.");
      } finally {
        setPageLoading(false);
      }
    };

    fetchProfile();
  }, [navigate]);

  const handleChange = (e) => {
    setFormData({ ...formData, [e.target.name]: e.target.value });
  };

  const handleSubmit = async (e) => {
    e.preventDefault();
    setSuccess(""); setError("");

    if (formData.password && formData.password !== formData.confirmPassword) {
      return setError("Passwords do not match.");
    }

    const token = getStaffToken();
    if (!token) { navigate("/staff-login"); return; }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
      };

      if (formData.password.trim()) {
        payload.password = formData.password;
      }

      const res = await API.put("/authority/profile", payload, authHeader(token));
      const updated = res.data?.authority || {};

      setProfileInfo({
        name: updated.name || payload.name,
        email: updated.email || profileInfo.email,
        department: updated.department || profileInfo.department,
      });
      setFormData((prev) => ({
        ...prev,
        name: updated.name || payload.name,
        phone: updated.phone || payload.phone,
        password: "",
        confirmPassword: "",
      }));

      localStorage.setItem("staffName", updated.name || payload.name);
      localStorage.setItem("staffEmail", updated.email || profileInfo.email);
      localStorage.setItem("staffDepartment", updated.department || profileInfo.department);

      setSuccess(res.data?.message || "Profile updated successfully.");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  const EyeIcon = ({ open }) => (
    <svg xmlns="http://www.w3.org/2000/svg" width="16" height="16" viewBox="0 0 24 24"
      fill="none" stroke="currentColor" strokeWidth="1.8" strokeLinecap="round" strokeLinejoin="round">
      {open ? (
        <><path d="M2 12s3.5-7 10-7 10 7 10 7-3.5 7-10 7-10-7-10-7z"/><circle cx="12" cy="12" r="3.2"/></>
      ) : (
        <><path d="M17.94 17.94A10.07 10.07 0 0112 20c-7 0-11-8-11-8a18.45 18.45 0 015.06-5.94"/><path d="M9.9 4.24A9.12 9.12 0 0112 4c7 0 11 8 11 8a18.5 18.5 0 01-2.16 3.19"/><line x1="1" y1="1" x2="23" y2="23"/></>
      )}
    </svg>
  );

  return (
    <div className="sps-page">
      <div className="sps-page-header">
        <div>
          <h1 className="sps-page-title">Profile Settings</h1>
          <p className="sps-page-sub">Update your staff account information</p>
        </div>
        <button className="sps-back-btn" onClick={() => navigate("/staff-dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      <div className="sps-layout">
        {/* Avatar card */}
        <div className="sps-avatar-card">
          <div className="sps-avatar">{avatarLetter}</div>
          <div className="sps-avatar-name">{displayName}</div>
          <div className="sps-avatar-email">{profileInfo.email}</div>
          <div className="sps-dept-tag">{profileInfo.department}</div>
          <div className="sps-role-tag">Staff Authority</div>
        </div>

        {/* Form card */}
        <div className="sps-form-card">
          {success && <div className="sps-alert sps-alert-success">{success}</div>}
          {error   && <div className="sps-alert sps-alert-error">{error}</div>}

          {pageLoading ? (
            <div className="sps-loading">
              <span className="sps-spinner sps-spinner-dark" /> Loading profile...
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="sps-form">
            <div className="sps-form-row">
              <div className="sps-form-group">
                <label className="sps-label">Full Name</label>
                <input type="text" name="name" placeholder="Enter your name"
                  autoComplete="name"
                  value={formData.name} onChange={handleChange}
                  className="sps-input" required />
              </div>
              <div className="sps-form-group">
                <label className="sps-label">Phone Number</label>
                <input type="text" name="phone" placeholder="Enter phone number"
                  autoComplete="tel" inputMode="tel"
                  value={formData.phone} onChange={handleChange}
                  className="sps-input" required />
              </div>
            </div>

            <div className="sps-section-label">Change Password</div>

            <div className="sps-form-row">
              <div className="sps-form-group">
                <label className="sps-label">New Password</label>
                <div className="sps-pw-wrap">
                  <input type={showPassword ? "text" : "password"} name="password"
                    autoComplete="new-password"
                    placeholder="Leave blank to keep current"
                    value={formData.password} onChange={handleChange}
                    className="sps-input" />
                  <button type="button" className="sps-eye-btn"
                    onClick={() => setShowPassword(!showPassword)}>
                    <EyeIcon open={showPassword} />
                  </button>
                </div>
              </div>
              <div className="sps-form-group">
                <label className="sps-label">Confirm Password</label>
                <div className="sps-pw-wrap">
                  <input type={showConfirm ? "text" : "password"} name="confirmPassword"
                    autoComplete="new-password"
                    placeholder="Repeat new password"
                    value={formData.confirmPassword} onChange={handleChange}
                    className="sps-input" />
                  <button type="button" className="sps-eye-btn"
                    onClick={() => setShowConfirm(!showConfirm)}>
                    <EyeIcon open={showConfirm} />
                  </button>
                </div>
                {formData.confirmPassword.length > 0 && (
                  <span className={`sps-match ${formData.password === formData.confirmPassword ? "ok" : "fail"}`}>
                    {formData.password === formData.confirmPassword ? "✓ Passwords match" : "✗ Passwords do not match"}
                  </span>
                )}
              </div>
            </div>

            <div className="sps-form-footer">
              <button type="submit" className="sps-save-btn" disabled={loading}>
                {loading ? <><span className="sps-spinner" /> Saving...</> : "Save Changes"}
              </button>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default StaffProfileSettings;
