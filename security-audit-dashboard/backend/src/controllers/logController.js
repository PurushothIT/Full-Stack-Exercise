const Log = require('../models/Log');
const { getIsConnected } = require('../config/database');

// --- IN-MEMORY FALLBACK DATA ENGINE ---
let inMemoryLogs = [];

function generateMockLogs(count = 10000) {
  const actors = [
    'priya.nair@company.com', 'john.doe@company.com', 'sarah.chen@company.com',
    'mike.johnson@company.com', 'aisha.kumar@company.com', 'david.wilson@company.com',
    'emma.garcia@company.com', 'raj.patel@company.com', 'lisa.wang@company.com',
    'omar.ali@company.com', 'anna.mueller@company.com', 'carlos.silva@company.com',
    'yuki.tanaka@company.com', 'james.brown@company.com', 'fatima.hassan@company.com'
  ];
  const roles = ['admin', 'user', 'manager', 'auditor', 'developer'];
  const actions = ['DELETE_USER', 'CREATE_USER', 'UPDATE_USER', 'VIEW_LOGS',
    'CONFIG_CHANGE', 'LOGIN', 'LOGOUT', 'DATA_EXPORT',
    'PERMISSION_CHANGE', 'SYSTEM_UPDATE'];
  const resourceTypes = ['USER', 'SYSTEM', 'CONFIG', 'DATA', 'API', 'AUTH', 'LOG'];
  const regions = ['us-east-1', 'us-west-2', 'eu-west-1', 'ap-south-1',
    'ap-northeast-1', 'sa-east-1', 'me-south-1'];
  const severities = ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'];
  const statuses = ['Unresolved', 'In Progress', 'Resolved', 'False Positive'];

  const logs = [];
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;

  for (let i = 0; i < count; i++) {
    const action = actions[i % actions.length];
    const resourceType = resourceTypes[i % resourceTypes.length];
    const id = (i % 999) + 1;
    const resourceMap = {
      USER: `/api/users/${id}`,
      SYSTEM: `/api/system/settings/${id}`,
      CONFIG: `/api/config/${id}`,
      DATA: `/api/data/export/${id}`,
      API: `/api/endpoints/${id}`,
      AUTH: `/api/auth/sessions/${id}`,
      LOG: `/api/logs/${id}`
    };

    logs.push({
      _id: `mem_${i + 1}_${Date.now()}`,
      actor: actors[i % actors.length],
      role: roles[i % roles.length],
      action,
      resource: resourceMap[resourceType],
      resourceType,
      ipAddress: `192.168.${(i % 254) + 1}.${(i % 200) + 1}`,
      region: regions[i % regions.length],
      severity: severities[i % severities.length],
      status: statuses[i % statuses.length],
      timestamp: new Date(thirtyDaysAgo + (i * 259200000 / count)).toISOString()
    });
  }
  return logs;
}

// Lazy initialize mock logs
function getInMemoryLogs() {
  if (inMemoryLogs.length === 0) {
    inMemoryLogs = generateMockLogs(10000);
  }
  return inMemoryLogs;
}

// Bulk upload logs
exports.bulkUploadLogs = async (req, res) => {
  try {
    const { logs } = req.body;

    if (getIsConnected()) {
      try {
        const result = await Log.bulkInsert(logs);
        return res.status(201).json({
          success: true,
          message: `Successfully uploaded ${result.insertedCount} log records to MongoDB.`,
          data: {
            insertedCount: result.insertedCount,
            totalReceived: logs.length,
            failedCount: logs.length - result.insertedCount
          }
        });
      } catch (err) {
        console.warn('MongoDB bulkInsert failed, falling back to in-memory store:', err.message);
      }
    }

    // In-memory fallback upload
    const formattedLogs = logs.map((log, index) => ({
      _id: `mem_up_${Date.now()}_${index}`,
      actor: log.actor || 'unknown@company.com',
      role: log.role || 'user',
      action: log.action || 'UNKNOWN_ACTION',
      resource: log.resource || '/api/unknown',
      resourceType: log.resourceType || 'SYSTEM',
      ipAddress: log.ipAddress || '127.0.0.1',
      region: log.region || 'us-east-1',
      severity: log.severity || 'LOW',
      status: log.status || 'Unresolved',
      timestamp: log.timestamp ? new Date(log.timestamp).toISOString() : new Date().toISOString()
    }));

    const mem = getInMemoryLogs();
    mem.unshift(...formattedLogs);

    res.status(201).json({
      success: true,
      message: `Successfully uploaded ${formattedLogs.length} log records to In-Memory store.`,
      data: {
        insertedCount: formattedLogs.length,
        totalReceived: logs.length,
        failedCount: 0
      }
    });
  } catch (error) {
    console.error('Bulk upload error:', error.message);
    res.status(500).json({
      success: false,
      message: 'Failed to upload logs.',
      error: error.message
    });
  }
};

// Get logs with filtering, sorting, and pagination
exports.getLogs = async (req, res) => {
  try {
    const {
      page = 1,
      limit = 50,
      sort = '-timestamp',
      actor,
      role,
      action,
      resourceType,
      severity,
      status,
      region,
      startDate,
      endDate,
      search
    } = req.query;

    const pageNum = Math.max(1, parseInt(page));
    const limitNum = Math.min(100, Math.max(1, parseInt(limit)));
    const skip = (pageNum - 1) * limitNum;

    // 1. Try MongoDB query if connected
    if (getIsConnected()) {
      try {
        const filter = {};
        if (actor) filter.actor = { $regex: actor, $options: 'i' };
        if (role) filter.role = role;
        if (action) filter.action = action;
        if (resourceType) filter.resourceType = resourceType;
        if (severity) filter.severity = severity;
        if (status) filter.status = status;
        if (region) filter.region = region;

        if (startDate || endDate) {
          filter.timestamp = {};
          if (startDate) filter.timestamp.$gte = new Date(startDate);
          if (endDate) {
            const end = new Date(endDate);
            end.setHours(23, 59, 59, 999);
            filter.timestamp.$lte = end;
          }
        }

        if (search) {
          const searchRegex = { $regex: search, $options: 'i' };
          filter.$or = [
            { actor: searchRegex },
            { resource: searchRegex },
            { action: searchRegex },
            { ipAddress: searchRegex }
          ];
        }

        const sortFields = {};
        if (sort) {
          sort.split(',').forEach(item => {
            if (item.startsWith('-')) {
              sortFields[item.substring(1)] = -1;
            } else {
              sortFields[item] = 1;
            }
          });
        }

        const [logs, totalCount] = await Promise.all([
          Log.find(filter).sort(sortFields).skip(skip).limit(limitNum).lean(),
          Log.countDocuments(filter)
        ]);

        const totalPages = Math.ceil(totalCount / limitNum);

        return res.status(200).json({
          success: true,
          data: {
            logs,
            pagination: {
              currentPage: pageNum,
              totalPages,
              totalItems: totalCount,
              itemsPerPage: limitNum,
              hasNextPage: pageNum < totalPages,
              hasPrevPage: pageNum > 1
            }
          }
        });
      } catch (err) {
        console.warn('MongoDB query failed, using in-memory fallback:', err.message);
      }
    }

    // 2. In-Memory Query Engine Fallback
    let items = [...getInMemoryLogs()];

    // Filtering
    if (actor) {
      const actorLower = actor.toLowerCase();
      items = items.filter(l => l.actor.toLowerCase().includes(actorLower));
    }
    if (role) items = items.filter(l => l.role === role);
    if (action) items = items.filter(l => l.action === action);
    if (resourceType) items = items.filter(l => l.resourceType === resourceType);
    if (severity) items = items.filter(l => l.severity === severity);
    if (status) items = items.filter(l => l.status === status);
    if (region) items = items.filter(l => l.region === region);

    if (startDate) {
      const startMs = new Date(startDate).getTime();
      items = items.filter(l => new Date(l.timestamp).getTime() >= startMs);
    }
    if (endDate) {
      const end = new Date(endDate);
      end.setHours(23, 59, 59, 999);
      const endMs = end.getTime();
      items = items.filter(l => new Date(l.timestamp).getTime() <= endMs);
    }

    if (search) {
      const searchLower = search.toLowerCase();
      items = items.filter(l =>
        l.actor.toLowerCase().includes(searchLower) ||
        l.resource.toLowerCase().includes(searchLower) ||
        l.action.toLowerCase().includes(searchLower) ||
        l.ipAddress.includes(searchLower)
      );
    }

    // Sorting
    if (sort) {
      const isDesc = sort.startsWith('-');
      const field = isDesc ? sort.substring(1) : sort;

      items.sort((a, b) => {
        let valA = a[field];
        let valB = b[field];

        if (field === 'timestamp') {
          valA = new Date(valA).getTime();
          valB = new Date(valB).getTime();
        } else if (typeof valA === 'string') {
          valA = valA.toLowerCase();
          valB = valB.toLowerCase();
        }

        if (valA < valB) return isDesc ? 1 : -1;
        if (valA > valB) return isDesc ? -1 : 1;
        return 0;
      });
    }

    const totalCount = items.length;
    const totalPages = Math.ceil(totalCount / limitNum) || 1;
    const paginatedLogs = items.slice(skip, skip + limitNum);

    res.status(200).json({
      success: true,
      data: {
        logs: paginatedLogs,
        pagination: {
          currentPage: pageNum,
          totalPages,
          totalItems: totalCount,
          itemsPerPage: limitNum,
          hasNextPage: pageNum < totalPages,
          hasPrevPage: pageNum > 1
        }
      }
    });
  } catch (error) {
    console.error('Get logs error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve logs.',
      error: error.message
    });
  }
};

// Get log statistics
exports.getLogStats = async (req, res) => {
  try {
    if (getIsConnected()) {
      try {
        const [
          totalLogs,
          severityDistribution,
          statusDistribution,
          roleDistribution,
          actionDistribution,
          recentActivities
        ] = await Promise.all([
          Log.countDocuments(),
          Log.aggregate([{ $group: { _id: '$severity', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
          Log.aggregate([{ $group: { _id: '$status', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
          Log.aggregate([{ $group: { _id: '$role', count: { $sum: 1 } } }, { $sort: { _id: 1 } }]),
          Log.aggregate([{ $group: { _id: '$action', count: { $sum: 1 } } }, { $sort: { count: -1 } }, { $limit: 10 }]),
          Log.find().sort({ timestamp: -1 }).limit(10).lean()
        ]);

        return res.status(200).json({
          success: true,
          data: {
            totalLogs,
            severityDistribution,
            statusDistribution,
            roleDistribution,
            actionDistribution,
            recentActivities
          }
        });
      } catch (err) {
        console.warn('MongoDB stats failed, using in-memory fallback:', err.message);
      }
    }

    // In-memory Stats Engine
    const logs = getInMemoryLogs();
    const countBy = (field) => {
      const map = {};
      logs.forEach(l => {
        const val = l[field];
        map[val] = (map[val] || 0) + 1;
      });
      return Object.entries(map).map(([_id, count]) => ({ _id, count }));
    };

    res.status(200).json({
      success: true,
      data: {
        totalLogs: logs.length,
        severityDistribution: countBy('severity'),
        statusDistribution: countBy('status'),
        roleDistribution: countBy('role'),
        actionDistribution: countBy('action').sort((a, b) => b.count - a.count).slice(0, 10),
        recentActivities: logs.slice(0, 10)
      }
    });
  } catch (error) {
    console.error('Get stats error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve statistics.',
      error: error.message
    });
  }
};

// Get unique filter options
exports.getFilterOptions = async (req, res) => {
  try {
    if (getIsConnected()) {
      try {
        const [actors, actions, roles, resourceTypes, regions] = await Promise.all([
          Log.distinct('actor'),
          Log.distinct('action'),
          Log.distinct('role'),
          Log.distinct('resourceType'),
          Log.distinct('region')
        ]);

        return res.status(200).json({
          success: true,
          data: {
            actors: actors.sort(),
            actions: actions.sort(),
            roles: roles.sort(),
            resourceTypes: resourceTypes.sort(),
            regions: regions.sort(),
            severities: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
            statuses: ['Unresolved', 'In Progress', 'Resolved', 'False Positive']
          }
        });
      } catch (err) {
        console.warn('MongoDB filter options failed, using in-memory fallback:', err.message);
      }
    }

    // In-Memory Filter Options Engine
    const logs = getInMemoryLogs();
    const unique = (field) => Array.from(new Set(logs.map(l => l[field]))).sort();

    res.status(200).json({
      success: true,
      data: {
        actors: unique('actor'),
        actions: unique('action'),
        roles: unique('role'),
        resourceTypes: unique('resourceType'),
        regions: unique('region'),
        severities: ['LOW', 'MEDIUM', 'HIGH', 'CRITICAL'],
        statuses: ['Unresolved', 'In Progress', 'Resolved', 'False Positive']
      }
    });
  } catch (error) {
    console.error('Get filter options error:', error);
    res.status(500).json({
      success: false,
      message: 'Failed to retrieve filter options.',
      error: error.message
    });
  }
};