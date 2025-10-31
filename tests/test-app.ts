import express from 'express';
import { registerRoutes } from '../server/routes';

/**
 * Create a test Express app with all routes and middleware
 * This is similar to the production app but without starting the server
 */
export async function createTestApp() {
  const app = express();

  // Parse JSON bodies
  app.use(express.json());
  app.use(express.urlencoded({ extended: false }));

  // Setup authentication and API routes
  await registerRoutes(app);

  // Error handler
  app.use((err: any, _req: any, res: any, _next: any) => {
    const status = err.status || err.statusCode || 500;
    const message = err.message || "Internal Server Error";
    res.status(status).json({ message });
  });

  return app;
}
