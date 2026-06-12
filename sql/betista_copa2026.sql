-- Schema completo: apostas Copa 2026 - Brasil
-- Importar no phpMyAdmin

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS `login` (
  `id` CHAR(36) NOT NULL,
  `nome` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `login` VARCHAR(100) NOT NULL,
  `senha` VARCHAR(255) NOT NULL,
  `imagem_perfil` VARCHAR(500) NULL,
  `pontuacao_total` INT NOT NULL DEFAULT 0,
  `is_admin` TINYINT(1) NOT NULL DEFAULT 0,
  `is_logged_in` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_login_email` (`email`),
  UNIQUE KEY `uk_login_login` (`login`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `partida` (
  `id` CHAR(36) NOT NULL,
  `team_um` VARCHAR(150) NOT NULL DEFAULT 'Brasil',
  `team_visitante` VARCHAR(150) NOT NULL,
  `placar_brasil` INT NULL,
  `placar_visitante` INT NULL,
  `brasil_venceu` TINYINT(1) NULL,
  `rodada` INT NOT NULL DEFAULT 1,
  `data_partida` DATETIME NOT NULL,
  `finalizada` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_partida_rodada_data` (`rodada`, `data_partida`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `aposta` (
  `id` CHAR(36) NOT NULL,
  `partida_id` CHAR(36) NOT NULL,
  `user_id` CHAR(36) NOT NULL,
  `nome_usuario` VARCHAR(150) NOT NULL,
  `placar_brasil` INT NOT NULL,
  `placar_visitante` INT NOT NULL,
  `brasil_vence` TINYINT(1) NOT NULL,
  `pontuacao` INT NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_aposta_partida_user` (`partida_id`, `user_id`),
  KEY `idx_aposta_partida` (`partida_id`),
  KEY `idx_aposta_user` (`user_id`),
  CONSTRAINT `fk_aposta_partida`
    FOREIGN KEY (`partida_id`) REFERENCES `partida` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE,
  CONSTRAINT `fk_aposta_login_user`
    FOREIGN KEY (`user_id`) REFERENCES `login` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Dados de exemplo
DELETE FROM `aposta`;
DELETE FROM `partida`;
DELETE FROM `login`;

INSERT INTO `login` (`id`, `nome`, `email`, `login`, `senha`, `is_admin`, `is_logged_in`) VALUES
('6f7a2f07-9c85-4fa6-a69e-1a5df70ef001', 'Administrador', 'admin@betista.local', 'admin', '123456', 1, 0),
('bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', 'Maria Silva', 'maria@betista.local', 'maria', 'abc123', 0, 0),
('c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', 'Joao Santos', 'joao@betista.local', 'joao', 'senha@123', 0, 0);

INSERT INTO `partida` (`id`, `team_um`, `team_visitante`, `placar_brasil`, `placar_visitante`, `brasil_venceu`, `rodada`, `data_partida`, `finalizada`) VALUES
('a1000001-0000-4000-8000-000000000001', 'Brasil', 'Servia',  2, 1, 1, 1, '2026-06-15 16:00:00', 1),
('a1000001-0000-4000-8000-000000000002', 'Brasil', 'Suica',  NULL, NULL, NULL, 1, '2026-06-20 19:00:00', 0),
('a1000001-0000-4000-8000-000000000003', 'Brasil', 'Canada', NULL, NULL, NULL, 2, '2026-06-25 13:00:00', 0);

-- Apostas de exemplo
-- brasil_vence: 1 quando placar_brasil > placar_visitante
INSERT INTO `aposta` (`id`, `partida_id`, `user_id`, `nome_usuario`, `placar_brasil`, `placar_visitante`, `brasil_vence`, `pontuacao`, `created_at`) VALUES
-- Rodada 1 | Brasil x Servia (finalizada 2x1 — Maria acertou placar e vitoria = 4 pts)
('b2000001-0000-4000-8000-000000000001', 'a1000001-0000-4000-8000-000000000001', 'bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', 'Maria Silva',  2, 1, 1, 4, '2026-06-14 10:00:00'),
('b2000001-0000-4000-8000-000000000002', 'a1000001-0000-4000-8000-000000000001', 'c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', 'Joao Santos',  1, 1, 0, 0, '2026-06-14 11:30:00'),
('b2000001-0000-4000-8000-000000000003', 'a1000001-0000-4000-8000-000000000001', '6f7a2f07-9c85-4fa6-a69e-1a5df70ef001', 'Administrador', 3, 0, 1, 1, '2026-06-14 09:00:00'),
-- Rodada 1 | Brasil x Suica (aberta)
('b2000001-0000-4000-8000-000000000004', 'a1000001-0000-4000-8000-000000000002', 'bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', 'Maria Silva',  3, 0, 1, 0, '2026-06-19 08:00:00'),
('b2000001-0000-4000-8000-000000000005', 'a1000001-0000-4000-8000-000000000002', 'c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', 'Joao Santos',  2, 1, 1, 0, '2026-06-19 14:20:00'),
-- Rodada 2 | Brasil x Canada (aberta)
('b2000001-0000-4000-8000-000000000006', 'a1000001-0000-4000-8000-000000000003', 'bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', 'Maria Silva',  2, 0, 1, 0, '2026-06-24 09:45:00'),
('b2000001-0000-4000-8000-000000000007', 'a1000001-0000-4000-8000-000000000003', 'c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', 'Joao Santos',  1, 0, 1, 0, '2026-06-24 16:10:00');

-- Pontuacao total reflete a partida ja finalizada (Brasil x Servia)
UPDATE `login` SET `pontuacao_total` = 4 WHERE `id` = 'bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002';
UPDATE `login` SET `pontuacao_total` = 1 WHERE `id` = '6f7a2f07-9c85-4fa6-a69e-1a5df70ef001';
