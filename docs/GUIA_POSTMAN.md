# Capturas de tela no Postman

O enunciado exige prints reais dos testes. Nenhuma imagem de Postman foi criada artificialmente para este pacote. Faça as capturas depois de executar a API no seu computador.

## Preparação

1. Inicie o MySQL e a API conforme o README.
2. Importe `postman/UniFECAF-Flix.postman_collection.json`.
3. Abra uma requisição e clique em **Send**.
4. Confira a resposta e os testes em **Test Results**. Dependendo da versão do Postman, os scripts ficam em **Scripts > Post-response**.
5. Na captura, deixe visíveis o método GET, a URL completa, o status HTTP e o corpo JSON. Use **Pretty / JSON** para facilitar a leitura.

## Prints a produzir

| Nome sugerido | Requisição | Resultado a mostrar |
| --- | --- | --- |
| 01-listagem.png | GET /v1/controle-filmes/filme | 200 e lista com seis filmes |
| 02-busca-id.png | GET /v1/controle-filmes/filme/1 | 200 e filme de ID 1 |
| 03-filtro-nome.png | GET /v1/controle-filmes/filtro/filme?nome=Horizonte | 200 e Além do Horizonte |
| 04-filtro-sinopse.png | GET /v1/controle-filmes/filtro/filme?nome=astronauta | 200 e o mesmo filme, encontrado pela sinopse |
| 05-sem-resultados.png | GET /v1/controle-filmes/filtro/filme?nome=xyznaoexistexyz | 200 e lista vazia |
| 06-id-inexistente.png | GET /v1/controle-filmes/filme/4294967295 | 404 e mensagem de erro |
| 07-id-invalido.png | GET /v1/controle-filmes/filme/abc | 400 e mensagem de erro |
| 08-filtro-ausente.png | GET /v1/controle-filmes/filtro/filme | 400 e mensagem de erro |

Salve os arquivos em `docs/evidencias/`. Inclua também uma captura do Collection Runner concluído, se possível. Para o vídeo, priorize os quatro primeiros exemplos e um caso de validação.

Se você alterar os filmes da base, atualize os termos de pesquisa e os resultados esperados da coleção antes de produzir as evidências. Não substitua os prints do Postman apenas por capturas do navegador ou do terminal.
