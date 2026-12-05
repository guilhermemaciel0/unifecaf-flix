import { Router } from 'express';
import { createFilmeController } from '../controllers/filmeController.js';

export function createFilmeRoutes(model) {
  const router = Router();
  const controller = createFilmeController(model);

  router.get('/filme', controller.listar);
  router.get('/filme/:id', controller.buscarPorId);
  router.get('/filtro/filme', controller.filtrar);
  return router;
}
