# Roteiro do vídeo pitch

Meta: aproximadamente 3 minutos e 30 segundos, com limite de 4 minutos. Leia o código, execute as consultas e adapte a fala ao que você conseguir demonstrar. As sugestões de aprendizados e desafios devem refletir sua experiência após estudar o projeto.

## 0:00 a 0:25 — Apresentação

Na tela: pasta do projeto e título da documentação.

“Olá, meu nome é Guilherme Santos Maciel. Este é o projeto UniFECAF Flix, uma API em Node.js que consulta um catálogo de filmes no MySQL. Ela permite listar todos os filmes, buscar um filme por ID e filtrar por uma parte do nome ou da sinopse.”

Ao mostrar o banco, explique: “O script SQL incluído cria a tabela de filmes e insere seis registros fictícios utilizados nesta demonstração.”

## 0:25 a 1:05 — Arquitetura e tecnologias

Na tela: abra routes, controllers, models e views no VS Code.

“Organizei o projeto em MVC. O Model contém as consultas ao MySQL. O Controller valida as entradas e decide a resposta HTTP. A View padroniza os objetos JSON. As rotas associam cada endereço à função responsável. Usei Express para organizar as requisições e mysql2 para acessar o banco com consultas parametrizadas.”

## 1:05 a 2:20 — Demonstração no Postman

Execute uma requisição por vez e mostre o status e o JSON.

1. Listar filmes: “Esta rota retorna o catálogo persistido no MySQL, com status 200.”
2. Buscar ID 1: “Aqui a API retorna apenas o filme solicitado.”
3. Filtrar por Horizonte: “O filtro encontra uma parte do título.”
4. Filtrar por astronauta: “O parâmetro se chama nome, mas também pesquisa a sinopse. Esse termo não aparece no título.”
5. Buscar ID abc: “Um ID inválido retorna 400 antes de consultar o banco.”
6. Buscar ID 4294967295: “Quando o ID é válido, mas o filme não existe, a API retorna 404.”

## 2:20 a 3:00 — Código e segurança

Na tela: abra a consulta buscarPorId no Model e o middleware de erros.

“O valor recebido é enviado separadamente da instrução SQL, pelo placeholder. Isso evita que ele seja interpretado como parte do comando. As credenciais ficam nas variáveis de ambiente. As falhas internas são tratadas em um middleware, que devolve uma mensagem genérica ao cliente.”

## 3:00 a 3:35 — Aprendizados e desafios

Sugestão para adaptar depois de estudar e executar:

“Este projeto me ajudou a entender o caminho entre uma requisição HTTP, a consulta ao banco e a resposta JSON. Um ponto que precisei conferir foi a diferença entre um filtro sem resultados, que retorna uma lista vazia com 200, e um ID inexistente, que retorna 404. Também verifiquei a pesquisa pela sinopse e o tratamento de entradas inválidas.”

Finalize apresentando um desafio que você realmente encontrou ao executar o projeto e como resolveu. Evite declarar experiências que não ocorreram.

## Publicação e entrega

Grave a tela com sua explicação, confira o áudio e mantenha o vídeo em até 4 minutos. Publique no YouTube como **não listado**, copie o link e teste a abertura em uma janela anônima. Preencha `docs/LINK_VIDEO.md` com o endereço. Um vídeo privado exige permissões de acesso para quem vai avaliar.
