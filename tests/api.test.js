import { test } from 'node:test';
import assert from 'node:assert/strict';
import { once } from 'node:events';
import { createApp } from '../src/app.js';

const filme = { id: 1, nome: 'Filme de teste', sinopse: 'Uma viagem.', duracao: 90,
  data_lancamento: '2024-01-01', classificacao: 'L' };

async function start(t, overrides = {}) {
  const model = {
    listarTodos: async () => [filme],
    buscarPorId: async (id) => id === 1 ? filme : null,
    filtrarPorNomeOuSinopse: async (termo) => termo === 'viagem' ? [filme] : [],
    ...overrides,
  };
  const server = createApp(model).listen(0, '127.0.0.1');
  await once(server, 'listening');
  t.after(() => new Promise((resolve) => {
    server.close(resolve);
    server.closeAllConnections();
  }));
  const base = `http://127.0.0.1:${server.address().port}/v1/controle-filmes`;
  return async (path) => {
    const response = await fetch(base + path);
    return { status: response.status, body: await response.json(), headers: response.headers };
  };
}

test('GET /filme retorna lista e quantidade em JSON', async (t) => {
  const get = await start(t);
  const result = await get('/filme');
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { quantidade: 1, filmes: [filme] });
  assert.match(result.headers.get('content-type'), /application\/json/);
});

test('GET /filme/1 retorna o recurso solicitado', async (t) => {
  const get = await start(t);
  const result = await get('/filme/1');
  assert.equal(result.status, 200);
  assert.equal(result.body.filme.id, 1);
});

test('ID inexistente retorna 404', async (t) => {
  const get = await start(t);
  assert.equal((await get('/filme/9999')).status, 404);
});

test('IDs inválidos retornam 400 antes de consultar o Model', async (t) => {
  const get = await start(t, { buscarPorId: () => assert.fail('Não deveria consultar o banco') });
  for (const id of ['abc', '0', '-1', '1.5', '1abc', '4294967296', '99999999999999999999']) {
    assert.equal((await get(`/filme/${id}`)).status, 400, id);
  }
});

test('filtro remove espaços e repassa o termo ao Model', async (t) => {
  const get = await start(t);
  const result = await get('/filtro/filme?nome=%20viagem%20');
  assert.equal(result.status, 200);
  assert.equal(result.body.quantidade, 1);
});

test('busca sem correspondência é uma lista vazia com 200', async (t) => {
  const get = await start(t);
  const result = await get('/filtro/filme?nome=inexistente');
  assert.equal(result.status, 200);
  assert.deepEqual(result.body, { quantidade: 0, filmes: [] });
});

test('filtros ausentes, vazios, repetidos ou longos retornam 400', async (t) => {
  const get = await start(t, {
    filtrarPorNomeOuSinopse: () => assert.fail('Não deveria consultar o banco'),
  });
  for (const query of ['', '?nome=', '?nome=%20%20', '?nome=a&nome=b',
    '?nome[]=a', `?nome=${'a'.repeat(151)}`]) {
    assert.equal((await get(`/filtro/filme${query}`)).status, 400, query);
  }
});

test('falha no banco retorna 500 sem expor SQL ou senha ao cliente', async (t) => {
  const get = await start(t, {
    listarTodos: async () => { throw new Error('SQL SELECT segredo senha=123'); },
  });
  const result = await get('/filme');
  assert.equal(result.status, 500);
  assert.deepEqual(result.body, {
    erro: 'Não foi possível concluir a consulta. Tente novamente mais tarde.',
  });
  assert.doesNotMatch(JSON.stringify(result.body), /SELECT|senha|stack/);
});

test('rota desconhecida retorna 404 em JSON', async (t) => {
  const get = await start(t);
  assert.equal((await get('/nao-existe')).status, 404);
});
