import StaffStatusBadge from "./StaffStatusBadge";

function StaffComplaintsPanel({
  activeTab,
  complaints,
  inProgressCount,
  onOpenComplaint,
  onTabChange,
  pendingCount,
  resolvedCount,
}) {
  const emptyLabels = {
    pending: "pending",
    "in-progress": "in progress",
    resolved: "resolved",
  };

  return (
    <>
      <div className="sd-page-header">
        <h1 className="sd-page-title">Complaints</h1>
        <div className="sd-tabs">
          <button
            className={`sd-tab ${activeTab === "pending" ? "sd-tab-active" : ""}`}
            onClick={() => onTabChange("pending")}
            type="button"
          >
            Pending
            {pendingCount > 0 && <span className="sd-tab-count">{pendingCount}</span>}
          </button>
          <button
            className={`sd-tab ${activeTab === "in-progress" ? "sd-tab-active" : ""}`}
            onClick={() => onTabChange("in-progress")}
            type="button"
          >
            In Progress
            {inProgressCount > 0 && (
              <span className="sd-tab-count sd-tab-count-blue">{inProgressCount}</span>
            )}
          </button>
          <button
            className={`sd-tab ${activeTab === "resolved" ? "sd-tab-active" : ""}`}
            onClick={() => onTabChange("resolved")}
            type="button"
          >
            Resolved
            {resolvedCount > 0 && (
              <span className="sd-tab-count sd-tab-count-green">{resolvedCount}</span>
            )}
          </button>
        </div>
      </div>

      <div className="sd-card">
        {complaints.length === 0 ? (
          <div className="sd-empty">
            <svg xmlns="http://www.w3.org/2000/svg" width="40" height="40" viewBox="0 0 24 24"
              fill="none" stroke="#d1d5db" strokeWidth="1.5">
              <path d="M14 2H6a2 2 0 00-2 2v16a2 2 0 002 2h12a2 2 0 002-2V8z" />
              <polyline points="14 2 14 8 20 8" />
            </svg>
            <p>No {emptyLabels[activeTab]} complaints.</p>
          </div>
        ) : (
          <div className="sd-table-wrap">
            <table className="sd-table">
              <thead>
                <tr>
                  <th>#</th>
                  <th>Title</th>
                  <th>Ward / Area</th>
                  <th>Date</th>
                  <th>Status</th>
                  <th>Action</th>
                </tr>
              </thead>
              <tbody>
                {complaints.map((complaint, index) => (
                  <tr key={complaint._id}>
                    <td className="sd-num">{index + 1}</td>
                    <td className="sd-title-cell">{complaint.title}</td>
                    <td className="sd-muted">
                      {complaint.wardNumber}
                      {complaint.streetArea ? `, ${complaint.streetArea}` : ""}
                    </td>
                    <td className="sd-muted">{new Date(complaint.createdAt).toLocaleDateString()}</td>
                    <td><StaffStatusBadge status={complaint.status} /></td>
                    <td>
                      <button className="sd-view-btn" onClick={() => onOpenComplaint(complaint._id)} type="button">
                        View
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>
    </>
  );
}

export default StaffComplaintsPanel;
