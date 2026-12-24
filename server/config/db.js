const mongoose = require('mongoose');
const env = require('./env');

// Track connection state clearly for the health endpoint and logs
let dbState = {
  status: 'not_configured', // 'not_configured' | 'connected' | 'disconnected'
  message: 'MONGODB_URI is not set in server/.env yet.',
};

// Keep Mongoose strict about query filters to guard against unexpected operator payloads
mongoose.set('strictQuery', true);

/**
 * Connects to MongoDB Atlas using Mongoose.
 * Never logs the raw connection URI or credentials.
 */
async function connectDatabase() {
  if (!env.mongodbUri) {
    dbState = {
      status: 'not_configured',
      message: 'MONGODB_URI is not set. Add your MongoDB Atlas URI in server/.env to connect.',
    };
    console.warn(`[Database] ${dbState.message}`);
    return false;
  }

  try {
    const conn = await mongoose.connect(env.mongodbUri, {
      serverSelectionTimeoutMS: 5000,
    });

    dbState = {
      status: 'connected',
      message: `Connected to MongoDB (${conn.connection.name || 'default'})`,
    };
    console.log(`[Database] ${dbState.message}`);

    mongoose.connection.on('disconnected', () => {
      dbState = {
        status: 'disconnected',
        message: 'MongoDB connection was closed.',
      };
      console.warn(`[Database] ${dbState.message}`);
    });

    mongoose.connection.on('reconnected', () => {
      dbState = {
        status: 'connected',
        message: 'Reconnected to MongoDB.',
      };
      console.log(`[Database] ${dbState.message}`);
    });

    return true;
  } catch (error) {
    // Log only the error name/message, never the connection string
    dbState = {
      status: 'disconnected',
      message: 'Failed to connect to MongoDB Atlas. Check MONGODB_URI and Atlas network access.',
    };
    console.error(`[Database] Connection error: ${error.name} — ${error.message}`);
    return false;
  }
}

async function disconnectDatabase() {
  if (mongoose.connection.readyState !== 0) {
    await mongoose.connection.close();
  }
}

function getDatabaseStatus() {
  const readyStateMap = {
    0: 'disconnected',
    1: 'connected',
    2: 'connecting',
    3: 'disconnecting',
  };

  const readyState = mongoose.connection.readyState;
  const derivedStatus = !env.mongodbUri
    ? 'not_configured'
    : readyStateMap[readyState] || dbState.status;

  return {
    status: derivedStatus,
    connected: readyState === 1,
    databaseName: readyState === 1 ? mongoose.connection.name : null,
    message: dbState.message,
  };
}

module.exports = {
  connectDatabase,
  disconnectDatabase,
  getDatabaseStatus,
};
