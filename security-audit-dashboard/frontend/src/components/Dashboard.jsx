import React, { useState } from 'react';
import { useLogs } from '../hooks/useLogs';
import StatsCards from './StatsCards';
import LogTable from './LogTable';
import LogFilters from './LogFilters';
import Pagination from './Pagination';
import BulkUpload from './BulkUpload';
import { FiUploadCloud, FiList, FiShield } from 'react-icons/fi';

const Dashboard = () => {
  const {
    logs,
    loading,
    error,
    pagination,
    filters,
    filterOptions,
    stats,
    fetchLogs,
    fetchStats,
    fetchFilterOptions,
    uploadLogsBulk,
    updateFilters,
    changePage,
    changePageSize,
    changeSort
  } = useLogs();

  const [showUpload, setShowUpload] = useState(false);

  return (
    <div className="dashboard">
      {/* Header */}
      <header className="header">
        <div className="header-inner">
          <div className="header-brand">
            <div className="header-logo">
              <FiShield />
            </div>
            <div>
              <h1 className="header-title">SecureWatch</h1>
              <p className="header-subtitle">Audit Log Dashboard</p>
            </div>
          </div>
          <div className="header-actions">
            <button
              className={showUpload ? 'btn btn-secondary' : 'btn btn-primary'}
              onClick={() => setShowUpload(!showUpload)}
            >
              {showUpload ? (
                <><FiList /> View Logs</>
              ) : (
                <><FiUploadCloud /> Upload Logs</>
              )}
            </button>
          </div>
        </div>
      </header>

      {/* Main Content */}
      <main className="dashboard-main">
        {error && (
          <div className="error-banner" style={{ justifyContent: 'space-between' }}>
            <div style={{ display: 'flex', alignItems: 'center', gap: 10 }}>
              <FiShield /> {error}
            </div>
            <button
              className="btn btn-secondary"
              style={{ padding: '4px 12px', fontSize: '0.8rem' }}
              onClick={() => {
                fetchLogs();
                fetchStats();
                fetchFilterOptions();
              }}
            >
              Retry
            </button>
          </div>
        )}

        {showUpload ? (
          <BulkUpload onUpload={uploadLogsBulk} />
        ) : (
          <>
            <StatsCards stats={stats} />

            <div className="card">
              <LogFilters
                filters={filters}
                filterOptions={filterOptions}
                onFilterChange={updateFilters}
              />

              <LogTable
                logs={logs}
                loading={loading}
                onSort={changeSort}
                currentSort={filters.sort}
              />

              <Pagination
                pagination={pagination}
                onPageChange={changePage}
                onPageSizeChange={changePageSize}
              />
            </div>
          </>
        )}
      </main>
    </div>
  );
};

export default Dashboard;