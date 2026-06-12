-- Bootstrap completo com ID numerico de 4 digitos para login e historico
-- Pode importar direto no phpMyAdmin

SET NAMES utf8mb4;
SET time_zone = '+00:00';

CREATE TABLE IF NOT EXISTS `login` (
  `id` INT NOT NULL,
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
  `id` INT NOT NULL,
  `nome_sorteio` VARCHAR(150) NULL,
  `user_id` INT NOT NULL,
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

-- 3 usuarios com ID numerico de 4 digitos
INSERT INTO `login` (`id`, `nome`, `email`, `login`, `senha`, `is_logged_in`) VALUES
(1001, 'Administrador', 'admin@vcd.local', 'admin',  '123456', 0),
(1002, 'Maria Silva',   'maria@vcd.local', 'maria',  'abc123', 1),
(1003, 'Joao Santos',   'joao@vcd.local',  'joao',   'senha@123', 0);

-- Historico de exemplo com IDs de 4 digitos
INSERT INTO `historico` (`id`, `nome_sorteio`, `user_id`, `data_sorteio`, `numeros_sorteados`) VALUES
(2001, 'Sorteio da manha', 1001, '2026-04-25 09:00:00', JSON_ARRAY(3, 12, 19, 27, 41, 58)),
(2002, 'Sorteio geral', 1001, '2026-04-26 09:00:00', JSON_ARRAY(1, 8, 22, 35, 44, 59)),
(2003, 'Sorteio equipe A', 1002, '2026-04-26 11:30:00', JSON_ARRAY(5, 11, 18, 24, 37, 60)),
(2004, 'Sorteio interno', 1003, '2026-04-27 08:15:00', JSON_ARRAY(2, 7, 13, 21, 34, 55)),
(2005, 'Sorteio final', 1003, '2026-04-27 10:00:00', JSON_ARRAY(4, 10, 16, 28, 42, 57));
