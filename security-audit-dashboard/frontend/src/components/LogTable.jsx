import React from 'react';
import { FiArrowUp, FiArrowDown, FiMinus, FiInbox } from 'react-icons/fi';

const LogTable = ({ logs, loading, onSort, currentSort }) => {
  const getSortIcon = (field) => {
    if (!currentSort) return <FiMinus className="sort-icon" />;
    const cleanSort = currentSort.replace('-', '');
    if (cleanSort !== field) return <FiMinus className="sort-icon" />;
    return currentSort.startsWith('-')
      ? <FiArrowDown className="sort-icon active" />
      : <FiArrowUp className="sort-icon active" />;
  };

  const getSeverityClass = (severity) => {
    const map = {
      CRITICAL: 'badge-severity-critical',
      HIGH: 'badge-severity-high',
      MEDIUM: 'badge-severity-medium',
      LOW: 'badge-severity-low'
    };
    return `badge ${map[severity] || ''}`;
  };

  const getStatusClass = (status) => {
    const map = {
      'Unresolved': 'badge-status-unresolved',
      'In Progress': 'badge-status-progress',
      'Resolved': 'badge-status-resolved',
      'False Positive': 'badge-status-false'
    };
    return `badge ${map[status] || ''}`;
  };

  const formatTimestamp = (ts) => {
    try {
      const d = new Date(ts);
      return d.toLocaleDateString('en-US', {
        month: 'short',
        day: '2-digit',
        year: 'numeric'
      }) + ' ' + d.toLocaleTimeString('en-US', {
        hour12: false,
        hour: '2-digit',
        minute: '2-digit',
        second: '2-digit'
      });
    } catch {
      return ts;
    }
  };

  const columns = [
    { key: 'timestamp', label: 'Timestamp', sortable: true },
    { key: 'actor', label: 'Actor', sortable: true },
    { key: 'role', label: 'Role', sortable: false },
    { key: 'action', label: 'Action', sortable: true },
    { key: 'resource', label: 'Resource', sortable: false },
    { key: 'resourceType', label: 'Type', sortable: false },
    { key: 'ipAddress', label: 'IP Address', sortable: false },
    { key: 'severity', label: 'Severity', sortable: true },
    { key: 'status', label: 'Status', sortable: true },
    { key: 'region', label: 'Region', sortable: false }
  ];

  if (loading) {
    return (
      <div className="loading-spinner">
        <div className="spinner"></div>
        <span className="loading-text">Loading audit logs...</span>
      </div>
    );
  }

  if (!logs || logs.length === 0) {
    return (
      <div className="empty-state">
        <FiInbox className="empty-state-icon" />
        <h3 className="empty-state-title">No logs found</h3>
        <p className="empty-state-text">Try adjusting your filters or upload some logs to get started.</p>
      </div>
    );
  }

  return (
    <div className="table-container">
      <table className="log-table">
        <thead>
          <tr>
            {columns.map((col) => (
              <th
                key={col.key}
                className={col.sortable ? 'sortable' : ''}
                onClick={col.sortable ? () => onSort(col.key) : undefined}
              >
                <div className="th-content">
                  {col.label}
                  {col.sortable && getSortIcon(col.key)}
                </div>
              </th>
            ))}
          </tr>
        </thead>
        <tbody>
          {logs.map((log) => (
            <tr key={log._id}>
              <td className="cell-timestamp">{formatTimestamp(log.timestamp)}</td>
              <td className="cell-actor">{log.actor}</td>
              <td><span className="badge badge-role">{log.role}</span></td>
              <td style={{ fontWeight: 500, color: 'var(--text-primary)' }}>{log.action}</td>
              <td className="cell-resource" title={log.resource}>{log.resource}</td>
              <td><span className="badge badge-resource-type">{log.resourceType}</span></td>
              <td className="cell-ip">{log.ipAddress}</td>
              <td><span className={getSeverityClass(log.severity)}>{log.severity}</span></td>
              <td><span className={getStatusClass(log.status)}>{log.status}</span></td>
              <td><span className="badge badge-region">{log.region}</span></td>
            </tr>
          ))}
        </tbody>
      </table>
    </div>
  );
};

export default LogTable;