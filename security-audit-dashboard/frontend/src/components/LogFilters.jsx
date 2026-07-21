import React, { useState, useRef, useCallback } from 'react';
import { FiSearch, FiChevronDown, FiFilter, FiX } from 'react-icons/fi';

const LogFilters = ({ filters, filterOptions, onFilterChange }) => {
  const [isOpen, setIsOpen] = useState(true);
  const searchTimerRef = useRef(null);

  const handleSearchChange = useCallback((e) => {
    const value = e.target.value;
    if (searchTimerRef.current) clearTimeout(searchTimerRef.current);
    searchTimerRef.current = setTimeout(() => {
      onFilterChange({ search: value });
    }, 400);
  }, [onFilterChange]);

  const handleFilterChange = (field, value) => {
    onFilterChange({ [field]: value });
  };

  const activeFilterCount = Object.entries(filters).filter(
    ([key, value]) => !['page', 'limit', 'sort'].includes(key) && value !== '' && value !== null && value !== undefined
  ).length;

  const clearAllFilters = () => {
    onFilterChange({
      actor: '', role: '', action: '', resourceType: '',
      severity: '', status: '', region: '',
      startDate: '', endDate: '', search: ''
    });
    // Reset search input
    const searchInput = document.getElementById('log-search-input');
    if (searchInput) searchInput.value = '';
  };

  return (
    <div className="filters-section">
      {/* Collapsible Header */}
      <div className="filters-header" onClick={() => setIsOpen(!isOpen)}>
        <div className="filters-header-left">
          <FiFilter />
          <span className="filters-title">Filters & Search</span>
          {activeFilterCount > 0 && (
            <span className="filters-count">{activeFilterCount}</span>
          )}
        </div>
        <FiChevronDown className={`filters-toggle-icon ${isOpen ? 'open' : ''}`} />
      </div>

      {/* Filter Body */}
      {isOpen && (
        <div className="filters-body">
          {/* Search Bar */}
          <div className="search-bar">
            <div className="search-input-wrapper">
              <FiSearch className="search-icon" />
              <input
                id="log-search-input"
                type="text"
                defaultValue={filters.search || ''}
                onChange={handleSearchChange}
                placeholder="Search by actor, resource, action, or IP address..."
                className="search-input"
              />
            </div>
          </div>

          {/* Filter Grid */}
          <div className="filters-grid">
            <div className="filter-group">
              <label className="filter-label">Actor</label>
              <input
                type="text"
                value={filters.actor || ''}
                onChange={(e) => handleFilterChange('actor', e.target.value)}
                placeholder="Email address"
                className="filter-input"
              />
            </div>

            <div className="filter-group">
              <label className="filter-label">Role</label>
              <select
                value={filters.role || ''}
                onChange={(e) => handleFilterChange('role', e.target.value)}
                className="filter-select"
              >
                <option value="">All Roles</option>
                {(filterOptions.roles || []).map(role => (
                  <option key={role} value={role}>{role}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Action</label>
              <select
                value={filters.action || ''}
                onChange={(e) => handleFilterChange('action', e.target.value)}
                className="filter-select"
              >
                <option value="">All Actions</option>
                {(filterOptions.actions || []).map(action => (
                  <option key={action} value={action}>{action}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Resource Type</label>
              <select
                value={filters.resourceType || ''}
                onChange={(e) => handleFilterChange('resourceType', e.target.value)}
                className="filter-select"
              >
                <option value="">All Types</option>
                {(filterOptions.resourceTypes || []).map(type => (
                  <option key={type} value={type}>{type}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Severity</label>
              <select
                value={filters.severity || ''}
                onChange={(e) => handleFilterChange('severity', e.target.value)}
                className="filter-select"
              >
                <option value="">All Severities</option>
                {(filterOptions.severities || []).map(sev => (
                  <option key={sev} value={sev}>{sev}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Status</label>
              <select
                value={filters.status || ''}
                onChange={(e) => handleFilterChange('status', e.target.value)}
                className="filter-select"
              >
                <option value="">All Statuses</option>
                {(filterOptions.statuses || []).map(status => (
                  <option key={status} value={status}>{status}</option>
                ))}
              </select>
            </div>

            <div className="filter-group">
              <label className="filter-label">Region</label>
              <select
                value={filters.region || ''}
                onChange={(e) => handleFilterChange('region', e.target.value)}
                className="filter-select"
              >
                <option value="">All Regions</option>
                {(filterOptions.regions || []).map(region => (
                  <option key={region} value={region}>{region}</option>
                ))}
              </select>
            </div>

            <div className="filter-group filter-date-row">
              <div className="filter-group">
                <label className="filter-label">Start Date</label>
                <input
                  type="date"
                  value={filters.startDate || ''}
                  onChange={(e) => handleFilterChange('startDate', e.target.value)}
                  className="filter-input"
                />
              </div>
              <div className="filter-group">
                <label className="filter-label">End Date</label>
                <input
                  type="date"
                  value={filters.endDate || ''}
                  onChange={(e) => handleFilterChange('endDate', e.target.value)}
                  className="filter-input"
                />
              </div>
            </div>
          </div>

          {/* Clear Filters */}
          {activeFilterCount > 0 && (
            <div className="filters-actions">
              <button className="btn btn-ghost" onClick={clearAllFilters}>
                <FiX /> Clear All Filters
              </button>
            </div>
          )}
        </div>
      )}
    </div>
  );
};

export default LogFilters;