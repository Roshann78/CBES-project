const crypto = require('crypto');
global.crypto = crypto;

require('dotenv').config();
const app = require('./app');
const connectDB = require('./config/db');

// ─── Handle Uncaught Exceptions ───────────────────────────────────
process.on('uncaughtException', (err) => {
  console.error('💥 UNCAUGHT EXCEPTION! Shutting down...');
  console.error(err.name, err.message, err.stack);
  process.exit(1);
});

// ─── Server Startup ───────────────────────────────────────────────

const PORT = process.env.PORT || 5000;

let server;
const startServer = async () => {
  // Connect to MongoDB
  await connectDB();

  server = app.listen(PORT, () => {
    console.log(`\n🚀 Server running on port ${PORT} in ${process.env.NODE_ENV || 'development'} mode`);
    console.log(`📡 API endpoints map: http://localhost:${PORT}/`);
    console.log(`❤️  Health check:     http://localhost:${PORT}/api/v1/health\n`);
  });
};

startServer();

// ─── Handle Unhandled Promise Rejections ──────────────────────────
process.on('unhandledRejection', (err) => {
  console.error('💥 UNHANDLED REJECTION! Shutting down gracefully...');
  console.error(err.name, err.message, err.stack);
  if (server) {
    server.close(() => {
      process.exit(1);
    });
  } else {
    process.exit(1);
  }
});
