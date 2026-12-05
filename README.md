# UniFECAF Flix — API de filmes

Trabalho de Web Programming for Back End. Autor: **Guilherme Santos Maciel**.

API REST em JavaScript com Node.js, Express e MySQL, organizada em MVC. Consulta dados persistidos no banco; não usa uma lista em memória no servidor de produção.

**Base utilizada:** como o material da disciplina não disponibiliza o SQL mencionado no enunciado, o projeto inclui um script próprio: `database/01-filmes-exemplo.sql`. Ele cria a tabela e insere seis filmes fictícios usados na API, nos testes e na demonstração.

## Começar no Linux Mint

Pré-requisitos: Node.js 24 (ou Node.js 22.9+), npm e Docker com o comando `docker compose` funcionando. A API roda no Node do computador; o Docker executa apenas o MySQL.

1. Extraia o ZIP. Abra um terminal **dentro da pasta `unifecaf-flix`** que contém `package.json`.
2. Execute:

```bash
cp .env.example .env
npm ci
docker compose up -d --wait mysql
npm start
```

O primeiro comando do Docker baixa a imagem MySQL 8.4, cria o banco, importa o SQL de exemplo e aguarda a tabela ficar disponível. A API deve informar:

```text
UniFECAF Flix em http://127.0.0.1:3000/v1/controle-filmes/filme
```

3. Com esse terminal aberto, acesse a URL no navegador ou use o Postman.
4. Para editar com reinício automático, encerre `npm start` com Ctrl+C e execute `npm run dev`.

O `.env.example` contém credenciais públicas de desenvolvimento. O `.env` e `node_modules` ficam fora do ZIP. O MySQL usa a porta **3307** do computador, e a API usa **3000**; isso permite manter outro MySQL na porta 3306.

A conexão padrão é local. Para autenticar no MySQL 8, a obtenção da chave pública do servidor é habilitada apenas quando `DB_HOST` é um endereço de loopback. Para um banco remoto, configure TLS com um certificado confiável em `src/config/database.js`.

## Rotas obrigatórias

Todas usam GET e retornam JSON.

| Endpoint | Finalidade | Exemplo |
| --- | --- | --- |
| `/v1/controle-filmes/filme` | Lista todos os filmes | `/v1/controle-filmes/filme` |
| `/v1/controle-filmes/filme/:id` | Busca um filme pelo ID | `/v1/controle-filmes/filme/1` |
| `/v1/controle-filmes/filtro/filme?nome=xxx` | Pesquisa no nome **ou na sinopse** | `/v1/controle-filmes/filtro/filme?nome=astronauta` |

O filtro aceita um texto de 1 a 150 caracteres, ignora espaços nas extremidades e faz busca por parte do texto. A collation da base de exemplo permite pesquisar sem diferenciar maiúsculas ou acentos. `%`, `_` e `!` enviados pelo usuário são pesquisados literalmente.

| Situação | Status | Resposta |
| --- | --- | --- |
| Consulta válida | 200 | Filme ou lista de filmes |
| Busca sem correspondência | 200 | `{"quantidade":0,"filmes":[]}` |
| ID inválido ou filtro ausente/vazio | 400 | `{"erro":"..."}` |
| ID válido inexistente ou rota desconhecida | 404 | `{"erro":"..."}` |
| Falha interna durante a consulta | 500 | Mensagem genérica em JSON |

Uma lista sem resultados é uma consulta válida. Já um ID inexistente representa um recurso que não foi encontrado.

## Testar no Postman

1. Importe `postman/UniFECAF-Flix.postman_collection.json`.
2. A variável de coleção `baseUrl` já aponta para `http://127.0.0.1:3000`.
3. Execute as requisições com a API ligada. A coleção inclui verificações automáticas em **Scripts / Post-response** e pode ser executada no Collection Runner.
4. Siga `docs/GUIA_POSTMAN.md` para salvar os prints exigidos. A coleção usa os dados da base de exemplo.

## Testes automatizados

Em outro terminal, dentro da pasta do projeto:

```bash
npm test
npm run test:integration
```

`npm test` verifica rotas, validação e tratamento de erros usando um Model simulado. `npm run test:integration` consulta um **MySQL real** usando a configuração do `.env` e os filmes do SQL de exemplo. Esse segundo comando exige o banco ativo e não insere nem apaga registros. O relatório da verificação deste pacote está em `docs/RELATORIO_TESTES.md`.

## Organização MVC

| Pasta/arquivo | Responsabilidade |
| --- | --- |
| `src/config/` | Variáveis de ambiente e pool MySQL |
| `src/models/` | Consultas SQL com parâmetros |
| `src/controllers/` | Valida entradas e define o resultado HTTP |
| `src/views/` | Monta as representações JSON |
| `src/routes/` | Associa URLs aos controllers |
| `src/middlewares/` | Centraliza o tratamento de erros |
| `src/app.js` | Configura o Express sem abrir a porta |
| `src/server.js` | Confirma o banco e inicia o servidor |
| `database/` | SQL de criação e dados de exemplo |
| `tests/` | Testes HTTP e de integração |
| `postman/` | Coleção importável no Postman |
| `docs/` | Parte teórica, roteiro e orientações de entrega |

Na API, a View é a representação JSON enviada ao cliente. O Model não conhece Express nem os status HTTP; o controller não escreve SQL.

## Se já tiver MySQL instalado

Você pode usar seu MySQL 8.0+ existente, sem subir o container. Abra o cliente MySQL como administrador (`mysql -u root -p`, ou `sudo mysql` quando sua instalação usa autenticação do sistema) e execute:

```sql
CREATE DATABASE IF NOT EXISTS unifecaf_flix
  CHARACTER SET utf8mb4 COLLATE utf8mb4_0900_ai_ci;
USE unifecaf_flix;
SOURCE /caminho/absoluto/unifecaf-flix/database/01-filmes-exemplo.sql;
CREATE USER IF NOT EXISTS 'flix_app'@'localhost'
  IDENTIFIED BY 'flix_local_2026';
GRANT SELECT ON unifecaf_flix.* TO 'flix_app'@'localhost';
```

Substitua o caminho do `SOURCE` pelo caminho real. No `.env`, ajuste `DB_PORT=3306` ou a porta da sua instalação. Use `DB_HOST=127.0.0.1` e as credenciais criadas. Se o usuário já existia, utilize a senha dele ou ajuste-a como administrador. MariaDB não é usado como substituto do MySQL neste projeto.

## Problemas comuns

- **Falha ao iniciar a API:** confira se o banco está ativo, se o `.env` foi criado e se a tabela `filme` existe. Use `docker compose ps` e `docker compose logs mysql`.
- **Porta ocupada:** altere `PORT` ou `DB_PORT` no `.env`. Se mudar `DB_PORT`, aplique a nova configuração com `docker compose up -d --wait mysql`. Se mudar `PORT`, ajuste `baseUrl` no Postman.
- **Tabela ou dados não mudaram após editar o SQL:** o MySQL importa o arquivo de inicialização somente na primeira criação do volume. Em um banco existente, importe o novo SQL manualmente e confira a estrutura. O script de exemplo não atualiza registros que já têm os mesmos IDs.
- **Banco indisponível durante uma requisição:** o cliente recebe 500 sem detalhes internos; o terminal informa o código técnico do erro. Se o banco estiver indisponível antes da inicialização, o servidor encerra sem abrir a porta.

Para encerrar a API, pressione Ctrl+C. Para parar o banco preservando os dados, execute `docker compose stop mysql`. Para ligá-lo novamente, execute `docker compose up -d --wait mysql`.

## O que ainda falta para a entrega acadêmica

Consulte `docs/CHECKLIST_ENTREGA.md`. O pacote contém a API e os materiais de apoio. Os prints reais do Postman, o vídeo apresentado por você e seu link precisam ser acrescentados. O script SQL próprio já acompanha o projeto.
