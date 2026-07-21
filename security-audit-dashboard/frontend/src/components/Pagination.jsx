import React from 'react';
import {
  FiChevronLeft,
  FiChevronRight,
  FiChevronsLeft,
  FiChevronsRight
} from 'react-icons/fi';

const Pagination = ({
  pagination,
  onPageChange,
  onPageSizeChange,
  pageSizeOptions = [25, 50, 100]
}) => {
  const {
    currentPage = 1,
    totalPages = 1,
    totalItems = 0,
    itemsPerPage = 50,
    hasNextPage = false,
    hasPrevPage = false
  } = pagination;

  if (totalItems === 0) return null;

  const startItem = ((currentPage - 1) * itemsPerPage) + 1;
  const endItem = Math.min(currentPage * itemsPerPage, totalItems);

  // Generate page numbers with ellipsis
  const getPageNumbers = () => {
    const delta = 2;
    const range = [];
    const result = [];

    for (let i = 1; i <= totalPages; i++) {
      if (i === 1 || i === totalPages || (i >= currentPage - delta && i <= currentPage + delta)) {
        range.push(i);
      }
    }

    let prev = null;
    range.forEach((i) => {
      if (prev !== null) {
        if (i - prev === 2) {
          result.push(prev + 1);
        } else if (i - prev > 2) {
          result.push('...');
        }
      }
      result.push(i);
      prev = i;
    });

    return result;
  };

  const handlePageChange = (page) => {
    if (page >= 1 && page <= totalPages && page !== currentPage) {
      onPageChange(page);
    }
  };

  return (
    <div className="pagination">
      {/* Left: Info */}
      <div className="pagination-info">
        Showing <strong>{startItem}</strong> to <strong>{endItem}</strong> of{' '}
        <strong>{totalItems.toLocaleString()}</strong> results
      </div>

      {/* Center: Page Size */}
      {onPageSizeChange && (
        <div className="page-size-selector">
          <label>Rows:</label>
          <select
            className="page-size-select"
            value={itemsPerPage}
            onChange={(e) => onPageSizeChange(parseInt(e.target.value))}
          >
            {pageSizeOptions.map((size) => (
              <option key={size} value={size}>{size}</option>
            ))}
          </select>
        </div>
      )}

      {/* Right: Controls */}
      <div className="pagination-controls">
        <button
          className="pagination-btn"
          onClick={() => handlePageChange(1)}
          disabled={!hasPrevPage}
          title="First page"
        >
          <FiChevronsLeft />
        </button>
        <button
          className="pagination-btn"
          onClick={() => handlePageChange(currentPage - 1)}
          disabled={!hasPrevPage}
          title="Previous page"
        >
          <FiChevronLeft />
        </button>

        {getPageNumbers().map((page, index) =>
          page === '...' ? (
            <span key={`dots-${index}`} className="pagination-dots">…</span>
          ) : (
            <button
              key={page}
              className={`pagination-btn ${page === currentPage ? 'active' : ''}`}
              onClick={() => handlePageChange(page)}
            >
              {page}
            </button>
          )
        )}

        <button
          className="pagination-btn"
          onClick={() => handlePageChange(currentPage + 1)}
          disabled={!hasNextPage}
          title="Next page"
        >
          <FiChevronRight />
        </button>
        <button
          className="pagination-btn"
          onClick={() => handlePageChange(totalPages)}
          disabled={!hasNextPage}
          title="Last page"
        >
          <FiChevronsRight />
        </button>
      </div>
    </div>
  );
};

export default Pagination;