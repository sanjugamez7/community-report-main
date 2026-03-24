import { useEffect, useRef } from "react";

function CitizenDashboardHeader({
  avatarLetter,
  citizenEmail,
  citizenName,
  newNotifCount,
  notifPopup,
  notifications,
  onClearNotifications,
  onMyComplaints,
  onProfileSettings,
  onLogout,
  onToggleNotifications,
  onToggleProfileMenu,
  setShowNotifications,
  setShowProfileMenu,
  showNotifications,
  showProfileMenu,
}) {
  const notificationRef = useRef(null);
  const profileRef = useRef(null);

  useEffect(() => {
    const handleClickOutside = (event) => {
      if (notificationRef.current && !notificationRef.current.contains(event.target)) {
        setShowNotifications(false);
      }
      if (profileRef.current && !profileRef.current.contains(event.target)) {
        setShowProfileMenu(false);
      }
    };

    document.addEventListener("mousedown", handleClickOutside);
    return () => document.removeEventListener("mousedown", handleClickOutside);
  }, [setShowNotifications, setShowProfileMenu]);

  return (
    <header className="cd-navbar">
      <div className="cd-navbar-left">
        <div className="cd-logo-icon">PC</div>
        <div>
          <div className="cd-logo-title">Puthucode</div>
          <div className="cd-logo-sub">Complaint Portal</div>
        </div>
      </div>

      <div className="cd-navbar-right">
        <div ref={notificationRef} className="cd-icon-wrap">
          <button className="cd-icon-btn" onClick={onToggleNotifications} type="button" aria-label="Notifications">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {newNotifCount > 0 && (
              <span className="cd-notif-badge">{newNotifCount > 9 ? "9+" : newNotifCount}</span>
            )}
          </button>

          {notifPopup && !showNotifications && (
            <div className="cd-notif-popup" role="status" aria-live="polite">
              <div className="cd-notif-popup-title">New notification</div>
              <div className="cd-notif-popup-msg">{notifPopup}</div>
            </div>
          )}

          {showNotifications && (
            <div className="cd-notif-dropdown">
              <div className="cd-notif-header">
                <span className="cd-notif-title">Notifications</span>
                <div className="cd-notif-header-actions">
                  {notifications.length > 0 && (
                    <>
                      <span className="cd-notif-count">{notifications.length}</span>
                      <button className="cd-notif-clear" onClick={onClearNotifications} type="button">
                        Clear all
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="cd-notif-body">
                {notifications.length === 0 ? (
                  <div className="cd-notif-empty">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"
                      fill="none" stroke="#d1d5db" strokeWidth="1.5">
                      <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 01-3.46 0" />
                    </svg>
                    <p>No new notifications</p>
                  </div>
                ) : (
                  notifications.map((notification, idx) => (
                    <div
                      key={typeof notification === "object" ? notification._id || idx : idx}
                      className="cd-notif-item"
                    >
                      <div className="cd-notif-dot" />
                      <div className="cd-notif-msg">
                        {typeof notification === "object" ? notification.message : notification}
                      </div>
                    </div>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div ref={profileRef} className="cd-icon-wrap">
          <button className="cd-avatar-btn" onClick={onToggleProfileMenu} type="button" aria-label="Profile">
            {avatarLetter}
          </button>

          {showProfileMenu && (
            <div className="cd-profile-dropdown">
              <div className="cd-profile-header">
                <div className="cd-profile-avatar">{avatarLetter}</div>
                {citizenName && <div className="cd-profile-name">{citizenName}</div>}
                <div className="cd-profile-email">{citizenEmail}</div>
              </div>
              <div className="cd-profile-divider" />
              <button className="cd-profile-item" onClick={onMyComplaints} type="button">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
                  <polyline points="14 2 14 8 20 8" />
                  <line x1="16" y1="13" x2="8" y2="13" />
                  <line x1="16" y1="17" x2="8" y2="17" />
                  <polyline points="10 9 9 9 8 9" />
                </svg>
                My Complaints
              </button>
              <button className="cd-profile-item" onClick={onProfileSettings} type="button">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
                Profile Settings
              </button>
              <div className="cd-profile-divider" />
              <button className="cd-profile-item cd-logout" onClick={onLogout} type="button">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <path d="M9 21H5a2 2 0 01-2-2V5a2 2 0 012-2h4" />
                  <polyline points="16 17 21 12 16 7" />
                  <line x1="21" y1="12" x2="9" y2="12" />
                </svg>
                Logout
              </button>
            </div>
          )}
        </div>
      </div>
    </header>
  );
}

export default CitizenDashboardHeader;
