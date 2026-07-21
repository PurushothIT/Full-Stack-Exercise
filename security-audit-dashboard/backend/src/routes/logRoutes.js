const express = require('express');
const {
  bulkUploadLogs,
  getLogs,
  getLogStats,
  getFilterOptions
} = require('../controllers/logController');

const router = express.Router();

// Lightweight validation middleware for bulk upload
const validateBulkUpload = (req, res, next) => {
  const { logs } = req.body;

  if (!logs || !Array.isArray(logs)) {
    return res.status(400).json({
      success: false,
      message: 'Invalid request. Expected { logs: [...] } with an array of log records.'
    });
  }

  if (logs.length === 0) {
    return res.status(400).json({
      success: false,
      message: 'Empty logs array provided.'
    });
  }

  const maxBatch = parseInt(process.env.MAX_LOG_BATCH) || 10000;
  if (logs.length > maxBatch) {
    return res.status(400).json({
      success: false,
      message: `Batch size exceeds limit of ${maxBatch}. Received ${logs.length} records.`
    });
  }

  next();
};

// Routes
router.post('/logs/bulk-upload', validateBulkUpload, bulkUploadLogs);
router.get('/logs', getLogs);
router.get('/logs/stats', getLogStats);
router.get('/logs/filter-options', getFilterOptions);

module.exports = router;