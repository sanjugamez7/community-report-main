function StaffStatsRow({ inProgressCount, pendingCount, resolvedCount }) {
  const totalCount = pendingCount + inProgressCount + resolvedCount;

  return (
    <div className="sd-stats-row">
      <div className="sd-stat-card">
        <div className="sd-stat-num">{pendingCount}</div>
        <div className="sd-stat-label">Pending</div>
      </div>
      <div className="sd-stat-card">
        <div className="sd-stat-num">{inProgressCount}</div>
        <div className="sd-stat-label">In Progress</div>
      </div>
      <div className="sd-stat-card">
        <div className="sd-stat-num">{resolvedCount}</div>
        <div className="sd-stat-label">Resolved</div>
      </div>
      <div className="sd-stat-card">
        <div className="sd-stat-num">{totalCount}</div>
        <div className="sd-stat-label">Total</div>
      </div>
    </div>
  );
}

export default StaffStatsRow;
