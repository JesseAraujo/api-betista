-- Executar em bancos ja existentes para suportar o campo nome no cadastro.
ALTER TABLE `login`
  ADD COLUMN `nome` VARCHAR(150) NOT NULL AFTER `id`;
