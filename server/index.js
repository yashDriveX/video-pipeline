import 'dotenv/config';
import express from 'express';
import morgan from 'morgan';
import config from './config.js';
import { globalErrorHandler } from './middleware/error-handler.js';

import healthRoutes from './routes/health.js';
import stitchRoutes from './routes/stitch.js';
import uploadRoutes from './routes/upload.js';
import processRoutes from './routes/process.js';
import webhookRoutes from './routes/webhook.js';
import lensWebhookRouter from './routes/lens-webhook.js';

const app = express();

app.use(express.json());
app.use(morgan(process.env.NODE_ENV === 'production' ? 'combined' : 'dev'));

// Routes
app.use(healthRoutes);
app.use(stitchRoutes);
app.use(uploadRoutes);
app.use(processRoutes);
app.use(webhookRoutes);
app.use(lensWebhookRouter);

// Global error handler (must be after routes)
app.use(globalErrorHandler);

const server = app.listen(config.server.port, () => {
  console.log(`Server running on port ${config.server.port}`);
});

server.timeout = config.server.timeout;

export { app, server };
export default app;
