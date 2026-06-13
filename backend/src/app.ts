import express from 'express';
import cors from 'cors';
import { errorHandler } from './middleware/errorMiddleware.ts';

// Import Route Handlers
import authRoutes from './routes/authRoutes.ts';
import studentRoutes from './routes/studentRoutes.ts';
import teacherRoutes from './routes/teacherRoutes.ts';
import classRoutes from './routes/classRoutes.ts';
import dashboardRoutes from './routes/dashboardRoutes.ts';
import analyticsRoutes from './routes/analyticsRoutes.ts';
import predictionRoutes from './routes/predictionRoutes.ts';
import aiRoutes from './routes/aiRoutes.ts';

const app = express();

// Global Middlewares
app.use(cors());
app.use(express.json());

// API Base Route Verification
app.get('/api/health', (req, res) => {
  res.json({ status: 'healthy', timestamp: new Date() });
});

// Mounting API Routes
app.use('/api/auth', authRoutes);
app.use('/api/students', studentRoutes);
app.use('/api/teachers', teacherRoutes);
app.use('/api/classes', classRoutes);
app.use('/api/dashboard', dashboardRoutes);
app.use('/api/analytics', analyticsRoutes);
app.use('/api/predictions', predictionRoutes);
app.use('/api/ai', aiRoutes);

// Catch-all 404 Route
app.use('*', (req, res) => {
  res.status(404).json({ message: `Route not found: [${req.method}] ${req.originalUrl}` });
});

// Global Error Handler Middleware
app.use(errorHandler);

export default app;
