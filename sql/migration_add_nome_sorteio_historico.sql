-- Executar em bancos ja existentes para suportar o campo nome do sorteio.
ALTER TABLE `historico`
  ADD COLUMN `nome_sorteio` VARCHAR(150) NULL AFTER `id`;
