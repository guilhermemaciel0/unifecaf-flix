const columns = 'id, nome, sinopse, duracao, data_lancamento, classificacao';

// LIKE usa % e _ como curingas. Aqui a entrada é tratada como texto literal.
function escapeLike(value) {
  return value.replace(/[!%_]/g, '!$&');
}

export function createFilmeModel(database) {
  return {
    async listarTodos() {
      const [filmes] = await database.execute(`SELECT ${columns} FROM filme ORDER BY id`);
      return filmes;
    },

    async buscarPorId(id) {
      const [filmes] = await database.execute(
        `SELECT ${columns} FROM filme WHERE id = ?`,
        [id],
      );
      return filmes[0] ?? null;
    },

    async filtrarPorNomeOuSinopse(termo) {
      const pattern = `%${escapeLike(termo)}%`;
      // Os valores são separados do SQL pelos placeholders, inclusive no filtro.
      const [filmes] = await database.execute(
        `SELECT ${columns} FROM filme
         WHERE nome LIKE ? ESCAPE '!' OR sinopse LIKE ? ESCAPE '!'
         ORDER BY id`,
        [pattern, pattern],
      );
      return filmes;
    },
  };
}
