require('dotenv').config();
const http = require('http');
const app = require('./app');
const connectDB = require('./core/db');

const PORT = process.env.PORT || 5000;
const server = http.createServer(app);

async function startServer() {
  try {
    await connectDB();
    server.listen(PORT, () => {
      console.log(`Server is running on port ${PORT}`);
    });
  } catch (error) {
    console.error('Failed to start server:', error.message);
    process.exit(1);
  }
}

startServer();
