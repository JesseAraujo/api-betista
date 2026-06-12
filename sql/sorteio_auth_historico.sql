-- Estrutura para autenticação e histórico de sorteios
-- Importe este arquivo no phpMyAdmin no banco configurado no .env

CREATE TABLE IF NOT EXISTS `login` (
  `id` INT NOT NULL AUTO_INCREMENT,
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
  `id` BIGINT NOT NULL AUTO_INCREMENT,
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
