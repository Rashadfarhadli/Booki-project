const app = require('./app');
const connectDB = require('./config/db');

const port = Number(process.env.PORT || 5000);

async function start() {
  try {
    await connectDB();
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

start();
