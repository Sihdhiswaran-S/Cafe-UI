const LABELS = {
  new: "New",
  preparing: "Preparing",
  ready: "Ready",
  completed: "Collected",
  cancelled: "Cancelled",
};

export default function StatusBadge({ status }) {
  return <span className={`ad-badge ad-badge--${status}`}>{LABELS[status] || status}</span>;
}

export const STATUS_LABELS = LABELS;
