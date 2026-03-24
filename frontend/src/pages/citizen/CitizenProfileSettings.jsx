import React, { useEffect, useState } from "react";
import { useNavigate } from "react-router-dom";
import { API, authHeader, getCitizenToken } from "../../services/api";
import "./CitizenProfileSettings.css";

function CitizenProfileSettings() {
  const navigate = useNavigate();
  const [profileInfo, setProfileInfo] = useState({
    name: localStorage.getItem("citizenName") || "",
    email: localStorage.getItem("citizenEmail") || "",
  });

  const [formData, setFormData] = useState({
    name: "",
    phone: "",
    address: "",
    password: "",
  });
  const [pageLoading, setPageLoading] = useState(true);
  const [success, setSuccess] = useState("");
  const [error, setError] = useState("");
  const [loading, setLoading] = useState(false);
  const displayName = formData.name.trim() || profileInfo.name || "Citizen";
  const avatarLetter = (displayName || profileInfo.email).charAt(0).toUpperCase() || "C";

  useEffect(() => {
    const token = getCitizenToken();
    if (!token) {
      navigate("/citizen-login");
      return;
    }

    const fetchProfile = async () => {
      try {
        const res = await API.get("/auth/profile", authHeader(token));
        const user = res.data || {};

        setProfileInfo({
          name: user.name || "",
          email: user.email || localStorage.getItem("citizenEmail") || "",
        });
        setFormData({
          name: user.name || "",
          phone: user.phone || "",
          address: user.address || "",
          password: "",
        });

        localStorage.setItem("citizenName", user.name || "");
        localStorage.setItem("citizenEmail", user.email || "");
      } catch (err) {
        const status = err?.response?.status;
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          localStorage.removeItem("citizenName");
          localStorage.removeItem("citizenEmail");
          navigate("/citizen-login");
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
    setError("");
    setSuccess("");

    const token = getCitizenToken();
    if (!token) {
      navigate("/citizen-login");
      return;
    }

    setLoading(true);
    try {
      const payload = {
        name: formData.name.trim(),
        phone: formData.phone.trim(),
        address: formData.address.trim(),
      };

      if (formData.password.trim()) {
        payload.password = formData.password;
      }

      const res = await API.put("/auth/profile", payload, authHeader(token));
      const updated = res.data?.user || {};

      setProfileInfo({
        name: updated.name || payload.name,
        email: updated.email || profileInfo.email,
      });
      setFormData({
        name: updated.name || payload.name,
        phone: updated.phone || payload.phone,
        address: updated.address || payload.address,
        password: "",
      });

      localStorage.setItem("citizenName", updated.name || payload.name);
      localStorage.setItem("citizenEmail", updated.email || profileInfo.email);

      setSuccess(res.data?.message || "Profile updated successfully.");
      setTimeout(() => setSuccess(""), 4000);
    } catch (err) {
      setError(err.response?.data?.message || "Update failed. Please try again.");
    } finally {
      setLoading(false);
    }
  };

  return (
    <div className="cps-page">
      <div className="cps-page-header">
        <div>
          <h1 className="cps-page-title">Profile Settings</h1>
          <p className="cps-page-sub">Update your personal information</p>
        </div>
        <button className="cps-back-btn" onClick={() => navigate("/citizen-dashboard")} type="button">
          ← Back to Dashboard
        </button>
      </div>

      <div className="cps-layout">
        {/* Avatar card */}
        <div className="cps-avatar-card">
          <div className="cps-avatar">{avatarLetter}</div>
          <div className="cps-avatar-name">{displayName}</div>
          <div className="cps-avatar-email">{profileInfo.email}</div>
          <div className="cps-avatar-role">Citizen</div>
        </div>

        {/* Form card */}
        <div className="cps-form-card">
          {success && <div className="cps-alert cps-alert-success">{success}</div>}
          {error   && <div className="cps-alert cps-alert-error">{error}</div>}

          {pageLoading ? (
            <div className="cps-loading">
              <span className="cps-spinner cps-spinner-dark" /> Loading profile...
            </div>
          ) : (
          <form onSubmit={handleSubmit} className="cps-form">
            <div className="cps-form-row">
              <div className="cps-form-group">
                <label className="cps-label">Full Name</label>
                <input type="text" name="name" placeholder="Enter your name"
                  autoComplete="name"
                  value={formData.name} onChange={handleChange}
                  required className="cps-input" />
              </div>
              <div className="cps-form-group">
                <label className="cps-label">Phone Number</label>
                <input type="text" name="phone" placeholder="Enter phone number"
                  autoComplete="tel" inputMode="tel"
                  value={formData.phone} onChange={handleChange}
                  required className="cps-input" />
              </div>
            </div>

            <div className="cps-form-group">
              <label className="cps-label">Address</label>
              <input type="text" name="address" placeholder="Enter your address"
                autoComplete="street-address"
                value={formData.address} onChange={handleChange}
                required className="cps-input" />
            </div>

            <div className="cps-form-group">
              <label className="cps-label">New Password</label>
              <input type="password" name="password" placeholder="Leave blank to keep current"
                autoComplete="new-password"
                value={formData.password} onChange={handleChange}
                className="cps-input" />
            </div>

            <div className="cps-form-footer">
              <button type="submit" className="cps-save-btn" disabled={loading}>
                {loading ? <><span className="cps-spinner" /> Saving...</> : "Save Changes"}
              </button>
            </div>
          </form>
          )}
        </div>
      </div>
    </div>
  );
}

export default CitizenProfileSettings;
