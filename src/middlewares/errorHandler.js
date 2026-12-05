import { erroDaApi } from '../views/filmeView.js';

export function errorHandler(error, req, res, next) {
  if (res.headersSent) return next(error);
  // Mensagem genérica ao cliente; código técnico fica apenas no terminal do servidor.
  console.error('Falha interna da API:', error.code || error.name || 'erro desconhecido');
  return res.status(500).json(erroDaApi('Não foi possível concluir a consulta. Tente novamente mais tarde.'));
}
