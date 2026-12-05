# UniFECAF Flix: API de filmes

**Autor:** Guilherme Santos Maciel  
**Instituição:** UniFECAF  
**Curso:** Análise e Desenvolvimento de Sistemas  
**Disciplina:** Web Programming for Back End  
**Data:** 5 de dezembro de 2026

## 1. Objetivo e escopo

O projeto implementa uma API de consulta ao catálogo de filmes da UniFECAF Flix. A aplicação disponibiliza três endpoints GET: listar o acervo, consultar um filme por ID e filtrar por parte do nome ou da sinopse. Os dados ficam persistidos no MySQL e as respostas usam JSON.

Como o material da disciplina não disponibiliza o script SQL mencionado no enunciado, o projeto inclui um script próprio de criação da tabela filme e inserção de seis filmes fictícios. Essa base é utilizada nas consultas, nos testes e na demonstração da API.

## 2. Arquitetura MVC e organização do código

O MVC separa o acesso aos dados, o controle das requisições e a apresentação das respostas. Nesta implementação, o Model executa o SQL; o Controller valida as entradas e decide o status HTTP; e a View monta os objetos que serão enviados em JSON. A View não precisa gerar HTML, pois a aplicação atende clientes de uma API.

| Componente | Arquivo principal | Responsabilidade |
| --- | --- | --- |
| Model | src/models/filmeModel.js | Consulta os filmes no MySQL usando parâmetros |
| Controller | src/controllers/filmeController.js | Valida ID e filtro e coordena as consultas |
| View | src/views/filmeView.js | Padroniza o JSON de filme, lista e erro |
| Rotas | src/routes/filmeRoutes.js | Relaciona método e caminho ao controller |
| Configuração | src/config/database.js | Gerencia o pool de conexões |
| Middleware | src/middlewares/errorHandler.js | Trata falhas internas sem expor detalhes |

No fluxo de uma consulta, o Express identifica a rota, o Controller valida a entrada e chama o Model. O Model consulta o MySQL e devolve o resultado. O Controller utiliza a View para responder ao cliente. O banco não conhece o protocolo HTTP, e as rotas não contêm SQL.

As pastas database, tests, postman e docs agrupam, respectivamente, o script SQL, os testes, a coleção do Postman e a documentação. O arquivo app.js configura a aplicação, enquanto server.js abre a porta somente depois de confirmar que o banco e a tabela estão disponíveis. Essa separação também permite testar o Express sem iniciar o servidor de produção.

## 3. Escolhas tecnológicas e padrão REST

O Node.js permite desenvolver o servidor em JavaScript e utilizar operações assíncronas durante o acesso ao banco. O Express organiza as rotas e os middlewares. Foi utilizada a versão 5, que encaminha rejeições das funções assíncronas das rotas para o tratamento de erros [1].

O MySQL atende à exigência de banco relacional e mantém os filmes armazenados entre reinicializações da API. A tabela de exemplo contém id, nome, sinopse, duracao, data_lancamento e classificacao. A chave primária identifica cada filme, e a duração é registrada em minutos.

O driver mysql2 oferece uma interface com Promises, pool de conexões e prepared statements [2]. A escolha pelo acesso SQL direto mantém as consultas visíveis e facilita explicar o funcionamento do projeto. O Prisma consta entre as fontes sugeridas no enunciado, mas não é uma dependência obrigatória da implementação.

As rotas seguem as convenções REST solicitadas: utilizam GET para leitura, identificam os recursos por URL e retornam status HTTP e JSON consistentes. O prefixo /v1 permite identificar esta versão da API. Cada requisição contém os dados necessários à consulta; o servidor não mantém uma sessão do usuário. Esse contrato facilita a integração com outros sistemas sem depender da organização interna do código.

## 4. Endpoints, parâmetros e respostas

A URL base local é http://127.0.0.1:3000. Os caminhos abaixo são acrescentados a ela.

| Método e caminho | Parâmetro | Comportamento |
| --- | --- | --- |
| GET /v1/controle-filmes/filme | Nenhum | Lista todos os filmes, ordenados por ID |
| GET /v1/controle-filmes/filme/:id | id na URL | Retorna um filme ou informa que ele não existe |
| GET /v1/controle-filmes/filtro/filme | nome na query string | Busca o texto no nome ou na sinopse |

Embora o parâmetro do filtro se chame nome, ele consulta os dois campos exigidos. Por exemplo, nome=Horizonte encontra um trecho do título, enquanto nome=astronauta encontra um termo presente apenas na sinopse. Na base de exemplo, a collation utf8mb4_0900_ai_ci permite comparar sem diferenciar maiúsculas ou acentos.

Uma listagem bem-sucedida retorna um objeto com quantidade e filmes. Uma busca por ID retorna um objeto com filme. Erros retornam um objeto com erro, contendo uma mensagem compreensível.

| Status | Aplicação no projeto |
| --- | --- |
| 200 OK | Consulta válida, inclusive quando uma lista está vazia |
| 400 Bad Request | ID inválido ou parâmetro de filtro inválido |
| 404 Not Found | Filme com ID válido inexistente ou rota desconhecida |
| 500 Internal Server Error | Falha inesperada durante a consulta |

O código 404 se aplica a um recurso individual ausente. No filtro, nenhum resultado é representado por quantidade igual a zero e um array vazio, com status 200. Não é utilizado 201, pois os endpoints não criam recursos. Os significados dos status seguem a semântica HTTP [3].

## 5. Validação, consultas e segurança

O ID deve conter apenas algarismos, começar entre 1 e 9 e respeitar o limite de INT UNSIGNED do MySQL. Entradas como abc, 0, -1 e 1.5 são rejeitadas antes do acesso ao banco. O filtro deve ser um único texto de 1 a 150 caracteres depois da remoção dos espaços das extremidades. Valores ausentes, vazios ou repetidos retornam 400.

As consultas utilizam placeholders. O texto SQL permanece separado dos valores recebidos do cliente, evitando que uma entrada altere a estrutura do comando. No Model, a busca por ID é realizada desta forma:

```javascript
const [filmes] = await database.execute(
  `SELECT ${columns} FROM filme WHERE id = ?`,
  [id],
);
return filmes[0] ?? null;
```

A variável columns é uma constante definida no código; ela não recebe entrada do usuário. O valor de id é enviado separadamente. Na busca textual, o mesmo princípio é aplicado aos dois campos:

```sql
WHERE nome LIKE ? ESCAPE '!'
   OR sinopse LIKE ? ESCAPE '!'
```

O padrão contém o termo entre sinais de porcentagem para buscar uma parte do texto [4]. Os caracteres %, _ e ! da entrada são escapados para que sejam pesquisados literalmente. Isso evita que um usuário envie um curinga para ampliar a consulta. O limite do filtro controla o tamanho da entrada, mas não substitui as consultas parametrizadas.

As credenciais são lidas de variáveis de ambiente. O arquivo .env não integra o pacote de entrega. O middleware de erros retorna uma mensagem genérica ao cliente e registra somente um código técnico no terminal, sem enviar senha, SQL ou stack trace na resposta. As conexões do pool são encerradas quando a aplicação recebe um sinal de desligamento.

## 6. Verificação do funcionamento

Os testes HTTP isolados verificam os contratos das rotas com um Model simulado. Os testes de integração acessam o MySQL real e conferem listagem, consulta por ID, pesquisa por título e sinopse, ausência de resultados e tratamento literal dos curingas. O executor de testes utilizado faz parte do Node.js [5].

A coleção fornecida para o Postman reúne requisições válidas e inválidas com asserções de status e conteúdo. Ela foi preparada para a base de exemplo. Os resultados executados neste ambiente estão registrados separadamente no relatório de testes. As capturas exigidas pela disciplina deverão ser obtidas na interface do Postman pelo aluno, seguindo o guia incluído no projeto.

## 7. Escalabilidade e melhorias futuras

O pool reutiliza conexões e estabelece limites de conexões e de fila. A separação MVC permite alterar o banco ou a representação das respostas sem misturar essas responsabilidades. Para um catálogo maior, uma próxima versão poderia acrescentar paginação e limites de requisição, mantendo o contrato exigido para este trabalho.

A pesquisa com LIKE e porcentagem inicial pode exigir a leitura de muitos registros; um índice comum no nome não resolve essa busca por qualquer trecho. Dependendo do volume e da regra de pesquisa, seria necessário avaliar FULLTEXT ou um mecanismo de busca específico. Também caberiam cache das consultas mais frequentes e métricas de tempo de resposta.

Em uma implantação pública, seriam necessários HTTPS, gestão de segredos, revisão de dependências, backups e um usuário do banco com privilégio de leitura. Autenticação e autorização dependeriam da necessidade de restringir o catálogo. Essas medidas são propostas de evolução e não são apresentadas como funcionalidades já implementadas.

## Referências

[1] Express. Error handling. https://expressjs.com/en/guide/error-handling/

[2] MySQL2. Quickstart. https://sidorares.github.io/node-mysql2/docs

[3] IETF. RFC 9110: HTTP Semantics, seção 15. https://www.rfc-editor.org/rfc/rfc9110.html#section-15

[4] MySQL. Reference Manual 8.4: Pattern Matching. https://dev.mysql.com/doc/refman/8.4/en/pattern-matching.html

[5] Node.js. Test runner. https://nodejs.org/docs/latest-v24.x/api/test.html

Fontes consultadas em 5 de dezembro de 2026.
