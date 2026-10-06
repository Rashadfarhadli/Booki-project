const app = require('./app');
const connectDB = require('./config/db');

const port = Number(process.env.PORT || 5000);
let connectionPromise;

async function ensureDatabaseConnection() {
  if (!connectionPromise) {
    connectionPromise = connectDB().catch((error) => {
      connectionPromise = undefined;
      throw error;
    });
  }
  return connectionPromise;
}

async function vercelHandler(req, res) {
  try {
    await ensureDatabaseConnection();
    return app(req, res);
  } catch (error) {
    console.error(`Serverless startup failed: ${error.message}`);
    return res.status(500).json({ success: false, message: 'Serverə qoşulmaq mümkün olmadı.' });
  }
}

async function start() {
  try {
    await ensureDatabaseConnection();
    const server = app.listen(port, () => console.log(`BookStore API listening on port ${port}`));
    server.on('error', (error) => {
      if (error.code === 'EADDRINUSE') {
        console.error(`Port ${port} is already in use. Set another PORT in backend/.env and restart the server.`);
      } else {
        console.error(`HTTP server failed: ${error.message}`);
      }
      process.exit(1);
    });
  } catch (error) {
    console.error(`Startup failed: ${error.message}`);
    process.exit(1);
  }
}

if (require.main === module) {
  start();
}

module.exports = vercelHandler;
