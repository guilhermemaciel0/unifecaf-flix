# Relatório de verificação

Data: 5 de dezembro de 2026. Escopo: versão de desenvolvimento com os seis filmes fictícios do SQL de exemplo.

## Ambiente utilizado

- Node.js 24.22.3 e npm 11.19.1.
- Express 5.3.0 e mysql2 3.26.1.
- MySQL Community Server 8.4.7, com armazenamento em disco.
- Usuário da aplicação com permissão SELECT no banco utilizado nos testes.
- Coleção Postman executada pelo Newman, em linha de comando.

O MySQL foi executado diretamente neste ambiente. O caminho de instalação por Docker Compose foi preparado para o computador do aluno, mas não foi executado aqui, pois não há Docker instalado. As verificações utilizaram as mesmas consultas SQL e a mesma API do pacote.

## Resultados observados

| Verificação | Resultado |
| --- | --- |
| Importação do script de exemplo no MySQL | Seis registros disponíveis |
| Testes HTTP com Model simulado | 9 testes aprovados, nenhuma falha |
| Integração HTTP com MySQL real | 8 cenários aprovados; o executor contabiliza também o teste pai, totalizando 9 |
| Coleção do Postman pelo Newman | 12 requisições e 36 asserções aprovadas, nenhuma falha |
| Reinicialização da API | Os seis filmes permaneceram disponíveis, com conteúdo idêntico |
| Verificação das dependências da API | npm audit sem vulnerabilidades reportadas na execução |

## Casos conferidos

Foram verificados os três endpoints obrigatórios, pesquisa por parte do nome, pesquisa exclusivamente pela sinopse, comparação sem diferenciação de caixa e acentos na base de exemplo, busca sem correspondência, ID inválido e ID válido inexistente. Também foram verificadas entradas parecidas com SQL, curingas tratados como texto literal e falha simulada no Model retornando 500 sem expor detalhes ao cliente.

As saídas das execuções estão em `docs/evidencias/00-banco-real.txt`, `01-testes-http.txt`, `02-testes-mysql.txt`, `03-colecao-newman.txt` e `04-reinicio-api.txt`. As portas 33307 e 33000 presentes nesses registros foram utilizadas somente no ambiente de verificação; as portas locais sugeridas no README são 3307 e 3000.

Durante o teste HTTP de falha simulada, a linha “Falha interna da API: Error” é esperada e confirma o acionamento do middleware. A mensagem “.env not found. Continuing without it.” aparece na integração porque as variáveis foram fornecidas diretamente ao processo, sem criar um arquivo de credenciais no pacote.

## Limites e pendências

Os resultados se aplicam à base própria incluída no projeto, com seis filmes fictícios. Não foi executado teste de carga. Os resultados do Newman não são capturas da interface gráfica do Postman e não substituem os prints exigidos. O vídeo pessoal e seu link ainda devem ser acrescentados pelo aluno.
