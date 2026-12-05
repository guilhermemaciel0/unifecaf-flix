import express from 'express';
import { createFilmeRoutes } from './routes/filmeRoutes.js';
import { errorHandler } from './middlewares/errorHandler.js';
import { erroDaApi } from './views/filmeView.js';

export function createApp(model) {
  const app = express();
  app.disable('x-powered-by');
  app.set('query parser', 'simple');
  app.use((req, res, next) => {
    res.set('X-Content-Type-Options', 'nosniff');
    next();
  });
  app.use('/v1/controle-filmes', createFilmeRoutes(model));
  app.use((req, res) => res.status(404).json(erroDaApi('Rota não encontrada.')));
  app.use(errorHandler);
  return app;
}
