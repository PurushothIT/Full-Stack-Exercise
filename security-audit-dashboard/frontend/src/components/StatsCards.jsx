import React from 'react';
import { FiShield, FiAlertTriangle, FiAlertOctagon, FiClock } from 'react-icons/fi';

const StatsCards = ({ stats }) => {
  if (!stats) {
    return (
      <div className="stats-grid">
        {[1, 2, 3, 4].map((i) => (
          <div key={i} className="stat-card">
            <div className="skeleton" style={{ width: 44, height: 44, borderRadius: 10, marginBottom: 16 }} />
            <div className="skeleton" style={{ width: 80, height: 32, marginBottom: 8 }} />
            <div className="skeleton" style={{ width: 100, height: 14 }} />
          </div>
        ))}
      </div>
    );
  }

  const getSeverityCount = (severity) => {
    const item = stats.severityDistribution?.find(s => s._id === severity);
    return item ? item.count : 0;
  };

  const getStatusCount = (status) => {
    const item = stats.statusDistribution?.find(s => s._id === status);
    return item ? item.count : 0;
  };

  const cards = [
    {
      label: 'Total Logs',
      value: stats.totalLogs || 0,
      icon: <FiShield />,
      className: 'stat-total'
    },
    {
      label: 'Critical',
      value: getSeverityCount('CRITICAL'),
      icon: <FiAlertOctagon />,
      className: 'stat-critical'
    },
    {
      label: 'High Severity',
      value: getSeverityCount('HIGH'),
      icon: <FiAlertTriangle />,
      className: 'stat-high'
    },
    {
      label: 'Unresolved',
      value: getStatusCount('Unresolved'),
      icon: <FiClock />,
      className: 'stat-unresolved'
    }
  ];

  return (
    <div className="stats-grid">
      {cards.map((card) => (
        <div key={card.label} className={`stat-card ${card.className}`}>
          <div className="stat-card-icon">{card.icon}</div>
          <div className="stat-card-value">
            {card.value.toLocaleString()}
          </div>
          <div className="stat-card-label">{card.label}</div>
        </div>
      ))}
    </div>
  );
};

export default StatsCards;
