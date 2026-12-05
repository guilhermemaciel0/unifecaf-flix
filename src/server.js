import { createApp } from './app.js';
import { pool } from './config/database.js';
import { env } from './config/env.js';
import { createFilmeModel } from './models/filmeModel.js';

try {
  // Só anuncia a API depois de confirmar banco e tabela disponíveis.
  await pool.execute('SELECT id FROM filme LIMIT 1');
  const app = createApp(createFilmeModel(pool));
  const server = app.listen(env.port, env.host, () => {
    console.log(`UniFECAF Flix em http://${env.host}:${env.port}/v1/controle-filmes/filme`);
  });

  let closing = false;
  function shutdown() {
    if (closing) return;
    closing = true;
    console.log('Encerrando API e conexões com o MySQL...');
    const timer = setTimeout(() => process.exit(1), 10000);
    timer.unref();
    server.close(async () => {
      await pool.end();
      clearTimeout(timer);
    });
    server.closeIdleConnections();
  }
  process.on('SIGINT', shutdown);
  process.on('SIGTERM', shutdown);
  server.on('error', async (error) => {
    console.error('Não foi possível abrir a porta da API:', error.code || error.name);
    await pool.end();
    process.exitCode = 1;
  });
} catch (error) {
  console.error('Não foi possível iniciar a API. Confira o .env, o MySQL e a tabela filme.');
  console.error('Código:', error.code || error.name);
  await pool.end();
  process.exitCode = 1;
}
