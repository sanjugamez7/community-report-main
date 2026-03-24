import React, { useEffect, useRef, useState } from "react";
import { useNavigate } from "react-router-dom";
import StaffComplaintsPanel from "../../components/staff/StaffComplaintsPanel";
import StaffDashboardHeader from "../../components/staff/StaffDashboardHeader";
import StaffStatsRow from "../../components/staff/StaffStatsRow";
import { API, authHeader, getStaffToken } from "../../services/api";
import "./StaffDashboard.css";

const COMPLETED_STATUSES = ["Resolved", "Reported as Fake", "Rejected"];

function StaffDashboard() {
  const navigate = useNavigate();
  const [pendingComplaints, setPendingComplaints] = useState([]);
  const [inProgressComplaints, setInProgressComplaints] = useState([]);
  const [resolvedComplaints, setResolvedComplaints] = useState([]);
  const [showNotifications, setShowNotifications] = useState(false);
  const [showProfileMenu, setShowProfileMenu] = useState(false);
  const [notifications, setNotifications] = useState([]);
  const [newNotifCount, setNewNotifCount] = useState(0);
  const [notifPopup, setNotifPopup] = useState(null);
  const [activeTab, setActiveTab] = useState("pending");

  const fetchStaffNotificationsRef = useRef(null);
  const notifPopupTimerRef = useRef(null);

  const staffName = localStorage.getItem("staffName") || "";
  const staffEmail = localStorage.getItem("staffEmail") || "";
  const staffDept = localStorage.getItem("staffDepartment") || "Staff";
  const avatarLetter = (staffName || staffEmail).charAt(0).toUpperCase() || "S";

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

  const fetchStaffNotifications = async ({ showPopup = false } = {}) => {
    const token = getStaffToken();
    if (!token) return [];

    try {
      const res = await API.get("/notifications/staff", authHeader(token));
      const list = res.data || [];
      const mapped = list.map((notification) => ({
        id: notification._id,
        complaintId: notification.complaintId,
        message: notification.message,
        date: new Date(notification.createdAt).toLocaleDateString(),
        read: !!notification.read,
      }));
      const unread = mapped.filter((notification) => !notification.read);
      const latestUnread = unread[0];

      setNotifications(mapped);
      setNewNotifCount(unread.length);

      if (
        showPopup &&
        !showNotifications &&
        latestUnread &&
        sessionStorage.getItem("staffLastNotifPopupId") !== latestUnread.id
      ) {
        showNotifPopup(latestUnread.message || "You have a new notification.");
        sessionStorage.setItem("staffLastNotifPopupId", latestUnread.id);
      }

      return mapped;
    } catch {
      setNotifications([]);
      setNewNotifCount(0);
      return [];
    }
  };
  fetchStaffNotificationsRef.current = fetchStaffNotifications;

  const markStaffNotificationsRead = async () => {
    const token = getStaffToken();
    if (!token) return;

    try {
      await API.put("/notifications/staff/read-all", {}, authHeader(token));
      setNotifications((prev) => prev.map((notification) => ({ ...notification, read: true })));
      setNewNotifCount(0);
    } catch {
      // Avoid blocking the dropdown if the read-state request fails.
    }
  };

  const clearStaffNotifications = async () => {
    const token = getStaffToken();
    if (!token) return;

    try {
      await API.delete("/notifications/staff/clear-all", authHeader(token));
      setNotifications([]);
      setNewNotifCount(0);
    } catch {
      // Keep the current list if the clear request fails.
    }
  };

  useEffect(() => {
    const token = getStaffToken();
    if (!token) {
      navigate("/staff-login");
      return;
    }

    API.get("/complaints/department/list", authHeader(token))
      .then((res) => {
        const list = res.data || [];
        setPendingComplaints(list.filter((complaint) => complaint.status === "Pending"));
        setInProgressComplaints(list.filter((complaint) => complaint.status === "In Progress"));
        setResolvedComplaints(list.filter((complaint) => COMPLETED_STATUSES.includes(complaint.status)));
        fetchStaffNotificationsRef.current?.();
      })
      .catch(() => {
        setPendingComplaints([]);
        setInProgressComplaints([]);
        setResolvedComplaints([]);
      });
  }, [navigate]);

  useEffect(() => {
    const intervalId = setInterval(() => {
      fetchStaffNotificationsRef.current?.({ showPopup: true });
    }, 5000);
    return () => clearInterval(intervalId);
  }, []);

  const toggleNotifications = async () => {
    const next = !showNotifications;
    setShowNotifications(next);
    setShowProfileMenu(false);

    if (next) {
      const list = await fetchStaffNotifications();
      if (list.some((notification) => !notification.read)) {
        await markStaffNotificationsRead();
      }
    }
  };

  const toggleProfileMenu = () => {
    setShowProfileMenu(!showProfileMenu);
    setShowNotifications(false);
  };

  const handleLogout = () => {
    localStorage.removeItem("authorityToken");
    localStorage.removeItem("staffName");
    localStorage.removeItem("staffDepartment");
    localStorage.removeItem("staffEmail");
    navigate("/staff-login");
  };

  const openComplaint = (id) => navigate(`/staff-complaints/${id}`);
  const openNotification = (notification) => navigate(`/staff-notifications?complaintId=${notification.complaintId}`);

  const displayedComplaints =
    activeTab === "pending"
      ? pendingComplaints
      : activeTab === "in-progress"
        ? inProgressComplaints
        : resolvedComplaints;

  return (
    <div className="sd-root">
      <StaffDashboardHeader
        avatarLetter={avatarLetter}
        newNotifCount={newNotifCount}
        notifPopup={notifPopup}
        notifications={notifications}
        onClearNotifications={clearStaffNotifications}
        onNotificationClick={openNotification}
        onOpenProfileSettings={() => navigate("/staff-profile")}
        onLogout={handleLogout}
        onToggleNotifications={toggleNotifications}
        onToggleProfileMenu={toggleProfileMenu}
        setShowNotifications={setShowNotifications}
        setShowProfileMenu={setShowProfileMenu}
        showNotifications={showNotifications}
        showProfileMenu={showProfileMenu}
        staffDept={staffDept}
        staffEmail={staffEmail}
        staffName={staffName}
      />

      <main className="sd-main">
        <StaffStatsRow
          inProgressCount={inProgressComplaints.length}
          pendingCount={pendingComplaints.length}
          resolvedCount={resolvedComplaints.length}
        />

        <StaffComplaintsPanel
          activeTab={activeTab}
          complaints={displayedComplaints}
          inProgressCount={inProgressComplaints.length}
          onOpenComplaint={openComplaint}
          onTabChange={setActiveTab}
          pendingCount={pendingComplaints.length}
          resolvedCount={resolvedComplaints.length}
        />
      </main>
    </div>
  );
}

export default StaffDashboard;
