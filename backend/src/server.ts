import app from './app.ts';
import { envConfig } from './config/envConfig.ts';
import { connectDB } from './database/connection.ts';

const startServer = async () => {
  // 1. Establish connection to local MongoDB database
  await connectDB();

  // 2. Spin up Express HTTP server
  const PORT = envConfig.PORT;
  app.listen(PORT, () => {
    console.log(`Server is running in development mode on port ${PORT}`);
    console.log(`API URL: http://localhost:${PORT}`);
  });
};

startServer().catch((error) => {
  console.error('CRITICAL: Server startup failed:', error);
  process.exit(1);
});
