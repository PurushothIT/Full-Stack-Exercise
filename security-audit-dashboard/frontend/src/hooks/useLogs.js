import { useState, useEffect, useCallback, useRef } from 'react';
import { getLogs, getFilterOptions, uploadLogs, getLogStats } from '../services/api';

const initialFilters = {
  page: 1,
  limit: 50,
  sort: '-timestamp',
  actor: '',
  role: '',
  action: '',
  resourceType: '',
  severity: '',
  status: '',
  region: '',
  startDate: '',
  endDate: '',
  search: ''
};

export const useLogs = () => {
  const [logs, setLogs] = useState([]);
  const [loading, setLoading] = useState(false);
  const [error, setError] = useState(null);
  const [pagination, setPagination] = useState({
    currentPage: 1,
    totalPages: 1,
    totalItems: 0,
    itemsPerPage: 50,
    hasNextPage: false,
    hasPrevPage: false
  });
  const [filters, setFilters] = useState(initialFilters);
  const [filterOptions, setFilterOptions] = useState({});
  const [stats, setStats] = useState(null);

  // Use ref to always have the latest filters without stale closures
  const filtersRef = useRef(filters);
  filtersRef.current = filters;

  const fetchLogs = useCallback(async (overrideFilters = {}) => {
    setLoading(true);
    setError(null);
    try {
      const params = { ...filtersRef.current, ...overrideFilters };
      // Remove empty string params
      const cleanParams = {};
      Object.entries(params).forEach(([key, value]) => {
        if (value !== '' && value !== null && value !== undefined) {
          cleanParams[key] = value;
        }
      });
      const response = await getLogs(cleanParams);
      setLogs(response.data.logs);
      setPagination(response.data.pagination);
      setFilters(params);
    } catch (err) {
      setError(err.message || 'Failed to fetch logs');
      console.error('Fetch logs error:', err);
    } finally {
      setLoading(false);
    }
  }, []);

  const fetchFilterOptions = useCallback(async () => {
    try {
      const response = await getFilterOptions();
      setFilterOptions(response.data);
    } catch (err) {
      console.error('Fetch filter options error:', err);
    }
  }, []);

  const fetchStats = useCallback(async () => {
    try {
      const response = await getLogStats();
      setStats(response.data);
    } catch (err) {
      console.error('Fetch stats error:', err);
    }
  }, []);

  const uploadLogsBulk = useCallback(async (logsData) => {
    try {
      const response = await uploadLogs(logsData);
      // Refresh logs and stats after upload
      await Promise.all([fetchLogs(), fetchStats(), fetchFilterOptions()]);
      return response;
    } catch (err) {
      throw err;
    }
  }, [fetchLogs, fetchStats, fetchFilterOptions]);

  const updateFilters = useCallback((newFilters) => {
    const merged = { ...filtersRef.current, ...newFilters, page: 1 };
    setFilters(merged);
    fetchLogs(merged);
  }, [fetchLogs]);

  const changePage = useCallback((newPage) => {
    const merged = { ...filtersRef.current, page: newPage };
    setFilters(merged);
    fetchLogs(merged);
  }, [fetchLogs]);

  const changePageSize = useCallback((newSize) => {
    const merged = { ...filtersRef.current, limit: newSize, page: 1 };
    setFilters(merged);
    fetchLogs(merged);
  }, [fetchLogs]);

  const changeSort = useCallback((sortField) => {
    const currentSort = filtersRef.current.sort;
    let newSort;
    if (currentSort === sortField) {
      newSort = `-${sortField}`;
    } else if (currentSort === `-${sortField}`) {
      newSort = sortField;
    } else {
      newSort = `-${sortField}`;
    }
    const merged = { ...filtersRef.current, sort: newSort, page: 1 };
    setFilters(merged);
    fetchLogs(merged);
  }, [fetchLogs]);

  useEffect(() => {
    fetchLogs();
    fetchFilterOptions();
    fetchStats();
  }, [fetchLogs, fetchFilterOptions, fetchStats]);

  return {
    logs,
    loading,
    error,
    pagination,
    filters,
    filterOptions,
    stats,
    fetchLogs,
    uploadLogsBulk,
    updateFilters,
    changePage,
    changePageSize,
    changeSort,
    fetchFilterOptions,
    fetchStats
  };
};