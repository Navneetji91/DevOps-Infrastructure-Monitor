import express from 'express';
import cors from 'cors';
import { env } from './config/env.js';
import apiRoutes from './routes/index.js';
import { notFoundHandler } from './middleware/notFound.js';
import { errorHandler } from './middleware/errorHandler.js';

const app = express();

app.use(
  cors({
    origin: env.corsOrigins,
    methods: ['GET'],
  })
);
app.use(express.json());

app.get('/', (req, res) => {
  res.json({
    success: true,
    service: 'Netscope Backend API',
    endpoints: [
      'GET /api/health',
      'GET /api/infrastructure/status',
      'GET /api/deployment/status',
      'GET /api/monitoring/status',
      'GET /api/nagios/status',
      'GET /api/activity',
    ],
  });
});

app.use('/api', apiRoutes);

app.use(notFoundHandler);
app.use(errorHandler);

app.listen(env.port, () => {
  console.log(`Netscope backend running on http://localhost:${env.port}`);
  console.log(`Allowed CORS origins: ${env.corsOrigins.join(', ')}`);
  console.log(`Monitoring target URL: ${env.monitorTargetUrl}`);
});
