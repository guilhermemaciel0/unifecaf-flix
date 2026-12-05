import { listaDeFilmes, filmeEncontrado, erroDaApi } from '../views/filmeView.js';

export function createFilmeController(model) {
  return {
    async listar(req, res) {
      const filmes = await model.listarTodos();
      return res.status(200).json(listaDeFilmes(filmes));
    },

    async buscarPorId(req, res) {
      const { id } = req.params;
      // INT UNSIGNED do MySQL: 1 até 4.294.967.295. Rejeita 1abc, 1.5 e negativos.
      if (!/^[1-9]\d*$/.test(id) || Number(id) > 4294967295) {
        return res.status(400).json(erroDaApi('O ID deve ser um inteiro positivo válido.'));
      }
      const filme = await model.buscarPorId(Number(id));
      if (!filme) {
        return res.status(404).json(erroDaApi('Filme não encontrado.'));
      }
      return res.status(200).json(filmeEncontrado(filme));
    },

    async filtrar(req, res) {
      const { nome } = req.query;
      // O parâmetro se chama nome no enunciado, mas consulta nome OU sinopse.
      if (typeof nome !== 'string' || !nome.trim() || [...nome.trim()].length > 150) {
        return res.status(400).json(erroDaApi('Informe nome como um texto de 1 a 150 caracteres.'));
      }
      const filmes = await model.filtrarPorNomeOuSinopse(nome.trim());
      return res.status(200).json(listaDeFilmes(filmes));
    },
  };
}
