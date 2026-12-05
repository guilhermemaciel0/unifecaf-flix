import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';
import { pool } from '../src/config/database.js';
import { createFilmeModel } from '../src/models/filmeModel.js';

// Requer MySQL e a base de exemplo importada. Não apaga nem insere registros.
test('integração HTTP + Model + MySQL real', async (t) => {
  t.after(() => pool.end());
  const [[version]] = await pool.query('SELECT VERSION() AS versao');
  t.diagnostic(`Banco: MySQL ${version.versao}`);
  assert.doesNotMatch(version.versao, /mariadb/i);
  const server = createApp(createFilmeModel(pool)).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const base = `http://127.0.0.1:${server.address().port}/v1/controle-filmes`;
  async function get(path) {
    const response = await fetch(base + path);
    return { status: response.status, body: await response.json() };
  }

  await t.test('lista os seis filmes persistidos', async () => {
    const result = await get('/filme');
    assert.equal(result.status, 200);
    assert.ok(result.body.quantidade >= 6);
    assert.equal(result.body.filmes[0].nome, 'Além do Horizonte');
  });
  await t.test('busca por ID e preserva a data no formato YYYY-MM-DD', async () => {
    const result = await get('/filme/1');
    assert.equal(result.status, 200);
    assert.equal(result.body.filme.id, 1);
    assert.equal(result.body.filme.data_lancamento, '2024-02-15');
  });
  await t.test('filtra por parte do nome sem diferenciar caixa ou acento', async () => {
    const result = await get('/filtro/filme?nome=HORIZONTE');
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.filmes.map((f) => f.id), [1]);
    const accented = await get('/filtro/filme?nome=sao%20paulo');
    assert.deepEqual(accented.body.filmes.map((f) => f.id), [2]);
  });
  await t.test('filtra por termo que só aparece na sinopse', async () => {
    const result = await get('/filtro/filme?nome=astronauta');
    assert.equal(result.status, 200);
    assert.deepEqual(result.body.filmes.map((f) => f.id), [1]);
  });
  await t.test('consulta sem resultado e tentativa de SQL injection não listam filmes', async () => {
    for (const termo of ['xyznaoexistexyz', "' OR 1=1 --"]) {
      const result = await get(`/filtro/filme?nome=${encodeURIComponent(termo)}`);
      assert.equal(result.status, 200);
      assert.equal(result.body.quantidade, 0);
    }
  });
  await t.test('curingas SQL são tratados como texto literal', async () => {
    for (const termo of ['%', '_', '!']) {
      const result = await get(`/filtro/filme?nome=${encodeURIComponent(termo)}`);
      assert.equal(result.status, 200);
      assert.equal(result.body.quantidade, 0);
    }
  });
  await t.test('ID válido ausente retorna 404', async () => {
    assert.equal((await get('/filme/4294967295')).status, 404);
  });
  await t.test('ID inválido e filtro sem parâmetro retornam 400', async () => {
    assert.equal((await get('/filme/abc')).status, 400);
    assert.equal((await get('/filtro/filme')).status, 400);
  });
});
