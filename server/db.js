const mongoose = require('mongoose');

/** Connects to MongoDB and returns the connection. */
async function connect(uri) {
  mongoose.set('strictQuery', true);
  await mongoose.connect(uri, { serverSelectionTimeoutMS: 8000 });
  return mongoose.connection;
}

/** Average round-trip time to the database in ms (two pings). */
async function measureLatency(connection) {
  const start = Date.now();
  await connection.db.admin().ping();
  await connection.db.admin().ping();
  return Math.round((Date.now() - start) / 2);
}

module.exports = { connect, measureLatency };
