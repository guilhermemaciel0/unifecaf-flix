-- BASE DO PROJETO: script próprio, pois o material não disponibiliza o SQL citado no enunciado.
-- Os títulos e as sinopses abaixo são fictícios e servem para testar a API.
-- Execute dentro do banco escolhido (padrão: unifecaf_flix).
-- Não apaga tabelas nem altera filmes já existentes com o mesmo ID.
SET NAMES utf8mb4;

CREATE TABLE IF NOT EXISTS filme (
    id INT UNSIGNED NOT NULL AUTO_INCREMENT,
    nome VARCHAR(150) NOT NULL,
    sinopse TEXT NOT NULL,
    duracao SMALLINT UNSIGNED NOT NULL COMMENT 'Duração em minutos',
    data_lancamento DATE NOT NULL,
    classificacao VARCHAR(5) NOT NULL,
    PRIMARY KEY (id),
    CONSTRAINT chk_filme_duracao CHECK (duracao > 0)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_0900_ai_ci;

INSERT INTO filme (id, nome, sinopse, duracao, data_lancamento, classificacao) VALUES
(1, 'Além do Horizonte', 'Uma astronauta recebe um sinal misterioso e precisa decidir entre voltar para casa ou explorar um planeta desconhecido.', 118, '2024-02-15', '12'),
(2, 'Noite em São Paulo', 'Um motorista e uma estudante cruzam a cidade durante uma noite que transforma seus planos e revela novas amizades.', 101, '2023-08-10', '14'),
(3, 'Circuito do Amanhã', 'Uma programadora descobre uma falha em um sistema de inteligência artificial e reúne sua equipe para proteger a cidade.', 112, '2025-03-20', '12'),
(4, 'O Último Trem', 'Dois irmãos embarcam em uma viagem de trem para reencontrar o pai e resolver um segredo de família.', 95, '2022-06-09', '10'),
(5, 'Receita de Família', 'Uma jovem cozinheira tenta salvar o restaurante da avó enquanto redescobre as histórias que aproximam sua família.', 104, '2024-11-07', 'L'),
(6, 'Marés de Coragem', 'Uma professora organiza um projeto de preservação do oceano e inspira seus alunos a transformar a comunidade.', 98, '2023-05-18', 'L')
ON DUPLICATE KEY UPDATE id = filme.id;
