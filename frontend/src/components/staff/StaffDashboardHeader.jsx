import { useEffect, useRef } from "react";

function StaffDashboardHeader({
  avatarLetter,
  newNotifCount,
  notifPopup,
  notifications,
  onClearNotifications,
  onNotificationClick,
  onOpenProfileSettings,
  onLogout,
  onToggleNotifications,
  onToggleProfileMenu,
  setShowNotifications,
  setShowProfileMenu,
  showNotifications,
  showProfileMenu,
  staffDept,
  staffEmail,
  staffName,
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
    <header className="sd-navbar">
      <div className="sd-navbar-left">
        <div className="sd-logo-icon">PC</div>
        <div>
          <div className="sd-logo-title">Puthucode</div>
          <div className="sd-logo-sub">Complaint Portal</div>
        </div>
      </div>

      <div className="sd-navbar-center">
        <span className="sd-dept-tag">{staffDept}</span>
      </div>

      <div className="sd-navbar-right">
        <div ref={notificationRef} className="sd-icon-wrap">
          <button className="sd-icon-btn" onClick={onToggleNotifications} type="button">
            <svg xmlns="http://www.w3.org/2000/svg" width="20" height="20" viewBox="0 0 24 24"
              fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
              <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
              <path d="M13.73 21a2 2 0 01-3.46 0" />
            </svg>
            {newNotifCount > 0 && (
              <span className="sd-notif-badge">{newNotifCount > 9 ? "9+" : newNotifCount}</span>
            )}
          </button>

          {notifPopup && !showNotifications && (
            <div className="sd-notif-popup" role="status" aria-live="polite">
              <div className="sd-notif-popup-title">New notification</div>
              <div className="sd-notif-popup-msg">{notifPopup}</div>
            </div>
          )}

          {showNotifications && (
            <div className="sd-notif-dropdown">
              <div className="sd-notif-header">
                <span className="sd-notif-title">Notifications</span>
                <div className="sd-notif-header-actions">
                  {notifications.length > 0 && (
                    <>
                      <span className="sd-notif-count">{notifications.length}</span>
                      <button className="sd-notif-clear" onClick={onClearNotifications} type="button">
                        Clear all
                      </button>
                    </>
                  )}
                </div>
              </div>
              <div className="sd-notif-body">
                {notifications.length === 0 ? (
                  <div className="sd-notif-empty">
                    <svg xmlns="http://www.w3.org/2000/svg" width="32" height="32" viewBox="0 0 24 24"
                      fill="none" stroke="#d1d5db" strokeWidth="1.5">
                      <path d="M18 8a6 6 0 10-12 0c0 7-3 9-3 9h18s-3-2-3-9" />
                      <path d="M13.73 21a2 2 0 01-3.46 0" />
                    </svg>
                    <p>No new notifications</p>
                  </div>
                ) : (
                  notifications.map((notification) => (
                    <button
                      key={notification.id}
                      className="sd-notif-item"
                      onClick={() => onNotificationClick(notification)}
                      type="button"
                    >
                      <div className="sd-notif-dot" />
                      <div className="sd-notif-content">
                        <div className="sd-notif-msg">{notification.message}</div>
                        <div className="sd-notif-date">{notification.date}</div>
                      </div>
                    </button>
                  ))
                )}
              </div>
            </div>
          )}
        </div>

        <div ref={profileRef} className="sd-icon-wrap">
          <button className="sd-avatar-btn" onClick={onToggleProfileMenu} type="button">
            {avatarLetter}
          </button>

          {showProfileMenu && (
            <div className="sd-profile-dropdown">
              <div className="sd-profile-header">
                <div className="sd-profile-avatar">{avatarLetter}</div>
                {staffName && <div className="sd-profile-name">{staffName}</div>}
                <div className="sd-profile-email">{staffEmail}</div>
                <div className="sd-profile-dept">{staffDept}</div>
              </div>
              <div className="sd-profile-divider" />
              <button className="sd-profile-item" onClick={onOpenProfileSettings} type="button">
                <svg xmlns="http://www.w3.org/2000/svg" width="15" height="15" viewBox="0 0 24 24"
                  fill="none" stroke="currentColor" strokeWidth="2" strokeLinecap="round" strokeLinejoin="round">
                  <circle cx="12" cy="12" r="3" />
                  <path d="M19.4 15a1.65 1.65 0 00.33 1.82l.06.06a2 2 0 010 2.83 2 2 0 01-2.83 0l-.06-.06a1.65 1.65 0 00-1.82-.33 1.65 1.65 0 00-1 1.51V21a2 2 0 01-4 0v-.09A1.65 1.65 0 009 19.4a1.65 1.65 0 00-1.82.33l-.06.06a2 2 0 01-2.83-2.83l.06-.06A1.65 1.65 0 004.68 15a1.65 1.65 0 00-1.51-1H3a2 2 0 010-4h.09A1.65 1.65 0 004.6 9a1.65 1.65 0 00-.33-1.82l-.06-.06a2 2 0 012.83-2.83l.06.06A1.65 1.65 0 009 4.68a1.65 1.65 0 001-1.51V3a2 2 0 014 0v.09a1.65 1.65 0 001 1.51 1.65 1.65 0 001.82-.33l.06-.06a2 2 0 012.83 2.83l-.06.06A1.65 1.65 0 0019.4 9a1.65 1.65 0 001.51 1H21a2 2 0 010 4h-.09a1.65 1.65 0 00-1.51 1z" />
                </svg>
                Profile Settings
              </button>
              <div className="sd-profile-divider" />
              <button className="sd-profile-item sd-logout" onClick={onLogout} type="button">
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

export default StaffDashboardHeader;
