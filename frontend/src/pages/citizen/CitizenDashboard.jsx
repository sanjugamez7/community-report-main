import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import CitizenComplaintForm from "../../components/citizen/CitizenComplaintForm";
import CitizenDashboardHeader from "../../components/citizen/CitizenDashboardHeader";
import { API, authHeader, getCitizenToken, multipartAuthHeader } from "../../services/api";
import "./CitizenDashboard.css";

const INITIAL_FORM_DATA = {
  title: "",
  department: "",
  panchayath: "Puthucode",
  wardNumber: "",
  streetArea: "",
  landmark: "",
  description: "",
  image: null,
};

function CitizenDashboard() {
  const navigate = useNavigate();
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [loading, setLoading] = useState(false);
  const [successMessage, setSuccessMessage] = useState("");
  const [errorMessage, setErrorMessage] = useState("");
  const [errors, setErrors] = useState({});
  const [newNotifCount, setNewNotifCount] = useState(0);
  const [notifPopup, setNotifPopup] = useState(null);
  const [formData, setFormData] = useState(INITIAL_FORM_DATA);
  const [imagePreview, setImagePreview] = useState("");
  const [imageName, setImageName] = useState("");
  const [notifications, setNotifications] = useState([]);

  const fetchNotificationsRef = useRef(null);
  const notifPopupTimerRef = useRef(null);

  const citizenName = localStorage.getItem("citizenName") || "";
  const citizenEmail = localStorage.getItem("citizenEmail") || "";
  const avatarLetter = (citizenName || citizenEmail).charAt(0).toUpperCase() || "C";

  useEffect(() => () => {
    if (notifPopupTimerRef.current) {
      clearTimeout(notifPopupTimerRef.current);
    }
  }, []);

  const showNotifPopup = (message) => {
    if (!message) return;
    if (notifPopupTimerRef.current) {
      clearTimeout(notifPopupTimerRef.current);
    }
    setNotifPopup(message);
    notifPopupTimerRef.current = setTimeout(() => {
      setNotifPopup(null);
      notifPopupTimerRef.current = null;
    }, 4000);
  };

  const fetchNotifications = async ({ showPopup = false } = {}) => {
    const token = getCitizenToken();
    if (!token) return [];

    try {
      const res = await API.get("/notifications", authHeader(token));
      const messages = res.data || [];
      const unread = messages.filter((notification) => !notification.read);
      const latestUnread = unread[0];

      setNotifications(messages);
      setNewNotifCount(unread.length);

      if (
        showPopup &&
        !showNotifications &&
        latestUnread &&
        sessionStorage.getItem("citizenLastNotifPopupId") !== latestUnread._id
      ) {
        showNotifPopup(latestUnread.message || "You have a new notification.");
        sessionStorage.setItem("citizenLastNotifPopupId", latestUnread._id);
      }

      return messages;
    } catch {
      setNotifications([]);
      setNewNotifCount(0);
      return [];
    }
  };
  fetchNotificationsRef.current = fetchNotifications;

  const markNotificationsRead = async () => {
    const token = getCitizenToken();
    if (!token) return;

    try {
      await API.put("/notifications/read-all", {}, authHeader(token));
      setNotifications((prev) =>
        prev.map((notification) =>
          typeof notification === "object" ? { ...notification, read: true } : notification
        )
      );
      setNewNotifCount(0);
    } catch {
      // Keep the dropdown usable even if the read-state update fails.
    }
  };

  const clearNotifications = async () => {
    const token = getCitizenToken();
    if (!token) return;

    try {
      await API.delete("/notifications/clear-all", authHeader(token));
      setNotifications([]);
      setNewNotifCount(0);
    } catch {
      // Keep the current list if the clear request fails.
    }
  };

  useEffect(() => {
    fetchNotificationsRef.current?.({ showPopup: true });
    const intervalId = setInterval(() => {
      fetchNotificationsRef.current?.({ showPopup: true });
    }, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const toggleNotifications = async () => {
    const next = !showNotifications;
    setShowNotifications(next);
    setShowProfileMenu(false);

    if (next) {
      const list = await fetchNotifications();
      if (list.some((notification) => !notification.read)) {
        await markNotificationsRead();
      }
    }
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
    setShowNotifications(false);
  };

  const onProfileSettings = () => {
    setShowProfileMenu(false);
    navigate("/citizen-profile");
  };

  const onMyComplaints = () => {
    setShowProfileMenu(false);
    navigate("/citizen-complaints");
  };

  const onLogout = () => {
    localStorage.removeItem("token");
    localStorage.removeItem("citizenName");
    localStorage.removeItem("citizenEmail");
    navigate("/citizen-login");
  };

  const handleInputChange = (event) => {
    const { name, value } = event.target;
    setFormData((prev) => ({ ...prev, [name]: value }));
    if (errors[name]) {
      setErrors((prev) => ({ ...prev, [name]: "" }));
    }
  };

  const handleImageChange = (event) => {
    const file = event.target.files[0] || null;
    setFormData((prev) => ({ ...prev, image: file }));
    setImageName(file ? file.name : "");
    setImagePreview(file ? URL.createObjectURL(file) : "");
    if (errors.image) {
      setErrors((prev) => ({ ...prev, image: "" }));
    }
  };

  const validateForm = () => {
    const nextErrors = {};
    if (!formData.title.trim()) nextErrors.title = "Title is required";
    if (!formData.department) nextErrors.department = "Department is required";
    if (!formData.wardNumber) nextErrors.wardNumber = "Ward number is required";
    if (!formData.streetArea.trim()) nextErrors.streetArea = "Street/Area is required";
    if (!formData.landmark.trim()) nextErrors.landmark = "Landmark is required";
    if (!formData.description.trim()) nextErrors.description = "Description is required";
    if (!formData.image) nextErrors.image = "Image is required";
    setErrors(nextErrors);
    return Object.keys(nextErrors).length === 0;
  };

  const handleSubmit = (event) => {
    event.preventDefault();
    setSuccessMessage("");
    setErrorMessage("");
    if (!validateForm()) return;

    const token = getCitizenToken();
    if (!token) {
      navigate("/citizen-login");
      return;
    }

    setLoading(true);
    const data = new FormData();
    data.append("title", formData.title);
    data.append("department", formData.department);
    data.append("panchayath", formData.panchayath);
    data.append("wardNumber", formData.wardNumber);
    data.append("streetArea", formData.streetArea);
    data.append("landmark", formData.landmark);
    data.append("description", formData.description);
    if (formData.image) data.append("image", formData.image);

    API.post("/complaints", data, multipartAuthHeader(token))
      .then(() => {
        setFormData({ ...INITIAL_FORM_DATA });
        setImagePreview("");
        setImageName("");
        setErrors({});
        setLoading(false);
        setSuccessMessage("Complaint submitted successfully!");
        setTimeout(() => setSuccessMessage(""), 4000);
      })
      .catch((error) => {
        setLoading(false);
        const status = error?.response?.status;
        const serverMsg = error?.response?.data?.message;
        setErrorMessage(serverMsg || error?.message || "Submission failed. Please try again.");
        if (status === 401 || status === 403) {
          localStorage.removeItem("token");
          navigate("/citizen-login");
        }
      });
  };

  return (
    <div className="cd-root">
      <CitizenDashboardHeader
        avatarLetter={avatarLetter}
        citizenEmail={citizenEmail}
        citizenName={citizenName}
        newNotifCount={newNotifCount}
        notifPopup={notifPopup}
        notifications={notifications}
        onClearNotifications={clearNotifications}
        onMyComplaints={onMyComplaints}
        onProfileSettings={onProfileSettings}
        onLogout={onLogout}
        onToggleNotifications={toggleNotifications}
        onToggleProfileMenu={toggleProfileMenu}
        setShowNotifications={setShowNotifications}
        setShowProfileMenu={setShowProfileMenu}
        showNotifications={showNotifications}
        showProfileMenu={showProfileMenu}
      />

      <main className="cd-main">
        <div className="cd-page-header">
          <h1 className="cd-page-title">Register a Complaint</h1>
          <p className="cd-page-sub">Fill in the details below to submit a new complaint to Puthucode Gram Panchayat.</p>
        </div>

        {successMessage && <div className="cd-alert cd-alert-success">{successMessage}</div>}
        {errorMessage && <div className="cd-alert cd-alert-error">{errorMessage}</div>}

        <CitizenComplaintForm
          errors={errors}
          formData={formData}
          imageName={imageName}
          imagePreview={imagePreview}
          loading={loading}
          onImageChange={handleImageChange}
          onInputChange={handleInputChange}
          onSubmit={handleSubmit}
        />
      </main>
    </div>
  );
}

export default CitizenDashboard;
