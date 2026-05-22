import '../styles/StatCard.css';

const StatCard = ({ icon, title, value, color = 'blue' }) => {
  return (
    <div className={`stat-card stat-card-${color}`}>
      {icon && <div className="stat-icon">{icon}</div>}
      <div className="stat-info">
        <p className="stat-title">{title}</p>
        <p className="stat-value">{value}</p>
      </div>
    </div>
  );
};

export default StatCard;
