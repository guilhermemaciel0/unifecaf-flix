// View da API: define a representação JSON, sem gerar páginas HTML.
export function listaDeFilmes(filmes) {
  return { quantidade: filmes.length, filmes };
}

export function filmeEncontrado(filme) {
  return { filme };
}

export function erroDaApi(mensagem) {
  return { erro: mensagem };
}
