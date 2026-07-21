require('dotenv').config();
const mongoose = require('mongoose');
const Log = require('./models/Log');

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

function randomItem(arr) {
  return arr[Math.floor(Math.random() * arr.length)];
}

function randomIP() {
  return `${Math.floor(Math.random() * 223) + 1}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 256)}.${Math.floor(Math.random() * 254) + 1}`;
}

function randomDate() {
  const now = Date.now();
  const thirtyDaysAgo = now - 30 * 24 * 60 * 60 * 1000;
  return new Date(thirtyDaysAgo + Math.random() * (now - thirtyDaysAgo));
}

function generateLog() {
  const action = randomItem(actions);
  const resourceType = randomItem(resourceTypes);
  const id = Math.floor(Math.random() * 9999) + 1;
  const resourceMap = {
    USER: `/api/users/${id}`,
    SYSTEM: `/api/system/settings/${id}`,
    CONFIG: `/api/config/${id}`,
    DATA: `/api/data/export/${id}`,
    API: `/api/endpoints/${id}`,
    AUTH: `/api/auth/sessions/${id}`,
    LOG: `/api/logs/${id}`
  };

  return {
    actor: randomItem(actors),
    role: randomItem(roles),
    action,
    resource: resourceMap[resourceType],
    resourceType,
    ipAddress: randomIP(),
    region: randomItem(regions),
    severity: randomItem(severities),
    status: randomItem(statuses),
    timestamp: randomDate()
  };
}

async function seed() {
  try {
    await mongoose.connect(process.env.MONGODB_URI);
    console.log('Connected to MongoDB');

    // Clear existing data
    await Log.deleteMany({});
    console.log('Cleared existing logs');

    // Generate 10,000 logs in batches of 1000
    const TOTAL = 10000;
    const BATCH_SIZE = 1000;
    let inserted = 0;

    for (let i = 0; i < TOTAL; i += BATCH_SIZE) {
      const batch = [];
      const batchSize = Math.min(BATCH_SIZE, TOTAL - i);
      for (let j = 0; j < batchSize; j++) {
        batch.push(generateLog());
      }
      await Log.insertMany(batch);
      inserted += batchSize;
      console.log(`Inserted ${inserted}/${TOTAL} records...`);
    }

    console.log(`\nSeeding complete! ${TOTAL} log records inserted.`);
    process.exit(0);
  } catch (error) {
    console.error('Seeding error:', error);
    process.exit(1);
  }
}

seed();
