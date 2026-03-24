const STATUS_STYLE = {
  Pending: { bg: "#fef3c7", color: "#92400e" },
  "In Progress": { bg: "#dbeafe", color: "#1e40af" },
  Resolved: { bg: "#d1fae5", color: "#065f46" },
  "Reported as Fake": { bg: "#fee2e2", color: "#991b1b" },
  Rejected: { bg: "#fee2e2", color: "#991b1b" },
};

function StaffStatusBadge({ status }) {
  const style = STATUS_STYLE[status] || { bg: "#f1f5f9", color: "#6b7280" };
  return (
    <span className="sd-badge" style={{ background: style.bg, color: style.color }}>
      {status}
    </span>
  );
}

export default StaffStatusBadge;
