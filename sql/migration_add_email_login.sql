-- Executar em bancos ja existentes para suportar o campo email no cadastro.
ALTER TABLE `login`
  ADD COLUMN `email` VARCHAR(150) NULL AFTER `nome`,
  ADD UNIQUE KEY `uk_login_email` (`email`);
