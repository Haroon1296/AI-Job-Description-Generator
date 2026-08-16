import express from 'express';
import helmet from 'helmet';
import cors from 'cors';
import compression from 'compression';
import { env } from './config/env.js';
import jobRoutes from './routes/jobRoutes.js';
import templateRoutes from './routes/templateRoutes.js';
import { globalRateLimiter } from './middleware/rateLimiter.js';
import { errorHandler, notFound } from './middleware/errorHandler.js';

export function createApp() {
  const app = express();

  // Render / Railway / Fly put exactly one proxy in front of the process. Without
  // this, every request looks like it comes from the proxy and rate limiting
  // would apply to all users collectively.
  app.set('trust proxy', env.TRUST_PROXY);
  app.disable('x-powered-by');

  app.use(helmet());
  app.use(
    cors({
      origin: env.corsOrigins.length === 1 && env.corsOrigins[0] === '*' ? true : env.corsOrigins,
    }),
  );
  app.use(compression());

  // A job description round-trips through refine actions, so the cap is generous
  // enough for a full JD but nowhere near large enough to be a memory problem.
  app.use(express.json({ limit: '128kb' }));

  app.use(globalRateLimiter);

  app.get('/api/health', (req, res) => {
    res.json({ status: 'ok', uptime: Math.round(process.uptime()) });
  });

  app.use('/api/jobs', jobRoutes);
  app.use('/api/templates', templateRoutes);

  app.use(notFound);
  app.use(errorHandler);

  return app;
}
