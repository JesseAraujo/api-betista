-- Bootstrap completo com GUID para login e historico
-- Pode importar direto no phpMyAdmin

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS `login` (
  `id` CHAR(36) NOT NULL,
  `nome` VARCHAR(150) NOT NULL,
  `email` VARCHAR(150) NOT NULL,
  `login` VARCHAR(100) NOT NULL,
  `senha` VARCHAR(255) NOT NULL,
  `is_logged_in` TINYINT(1) NOT NULL DEFAULT 0,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  `updated_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP ON UPDATE CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  UNIQUE KEY `uk_login_email` (`email`),
  UNIQUE KEY `uk_login_login` (`login`)
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

CREATE TABLE IF NOT EXISTS `historico` (
  `id` CHAR(36) NOT NULL,
  `nome_sorteio` VARCHAR(150) NULL,
  `user_id` CHAR(36) NOT NULL,
  `data_sorteio` DATETIME NOT NULL,
  `numeros_sorteados` JSON NOT NULL,
  `created_at` TIMESTAMP NOT NULL DEFAULT CURRENT_TIMESTAMP,
  PRIMARY KEY (`id`),
  KEY `idx_historico_user_data` (`user_id`, `data_sorteio`),
  CONSTRAINT `fk_historico_login_user`
    FOREIGN KEY (`user_id`) REFERENCES `login` (`id`)
    ON DELETE CASCADE
    ON UPDATE CASCADE
) ENGINE=InnoDB DEFAULT CHARSET=utf8mb4 COLLATE=utf8mb4_unicode_ci;

-- Limpa dados anteriores para evitar conflito de chave unica (login)
DELETE FROM `historico`;
DELETE FROM `login`;

-- 3 usuarios com GUID fixo
INSERT INTO `login` (`id`, `nome`, `email`, `login`, `senha`, `is_logged_in`) VALUES
('6f7a2f07-9c85-4fa6-a69e-1a5df70ef001', 'Administrador', 'admin@vcd.local', 'admin',  '123456', 0),
('bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', 'Maria Silva',   'maria@vcd.local', 'maria',  'abc123', 1),
('c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', 'Joao Santos',   'joao@vcd.local',  'joao',   'senha@123', 0);

-- Historico de exemplo
INSERT INTO `historico` (`id`, `nome_sorteio`, `user_id`, `data_sorteio`, `numeros_sorteados`) VALUES
('22baf365-c164-4957-92b5-4ed2ed83d101', 'Sorteio da manha', '6f7a2f07-9c85-4fa6-a69e-1a5df70ef001', '2026-04-25 09:00:00', JSON_ARRAY(3, 12, 19, 27, 41, 58)),
('3d7bf3e4-7ed3-4a7e-b9f3-b84a8586a102', 'Sorteio geral', '6f7a2f07-9c85-4fa6-a69e-1a5df70ef001', '2026-04-26 09:00:00', JSON_ARRAY(1, 8, 22, 35, 44, 59)),
('4eec4955-c16c-4c39-9f15-aea39182f103', 'Sorteio equipe A', 'bd31c1a3-0a7e-45f0-9de3-2f0bc69e7002', '2026-04-26 11:30:00', JSON_ARRAY(5, 11, 18, 24, 37, 60)),
('56304ad7-4ca3-449d-9da0-dd20bd6a7104', 'Sorteio interno', 'c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', '2026-04-27 08:15:00', JSON_ARRAY(2, 7, 13, 21, 34, 55)),
('68c6bb8e-fd27-4f33-8a10-9af47e056105', 'Sorteio final', 'c8f9051a-f3be-4cd5-b5bb-f2cdaf96a003', '2026-04-27 10:00:00', JSON_ARRAY(4, 10, 16, 28, 42, 57));
