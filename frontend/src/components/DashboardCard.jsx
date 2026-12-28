
function DashboardCard({ title, value, icon, color }) {
  return (
    <div className={`dashboard-card ${color}`}>
      <div className="dashboard-card-info">
        <p>{title}</p>
        <h2>{value}</h2>
      </div>

      <div className="dashboard-card-icon">
        {icon}
      </div>
    </div>
  );
}

export default DashboardCard;
