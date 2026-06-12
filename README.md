# API Betista - Copa 2026 (Brasil)

API Node.js com Express para autenticacao, apostas em partidas do Brasil na Copa de 2026, pontuacao automatica e ranking.

## 1) Configurar variaveis de ambiente

Preencha o `.env` com os dados reais do banco.

```env
PORT=3000
DB_HOST=localhost
DB_PORT=3306
DB_USER=seu_usuario
DB_PASSWORD=SUA_SENHA
DB_NAME=betista_copa2026

AUTH_TOKEN_SECRET=troque-por-um-segredo-forte
AUTH_TOKEN_TTL_SECONDS=604800

# Recuperacao de senha por e-mail (SMTP) - opcional
MAIL_HOST=smtp.seudominio.com
MAIL_PORT=587
MAIL_SECURE=false
MAIL_USER=nao-responda@seudominio.com
MAIL_PASSWORD=SENHA_SMTP
MAIL_FROM=nao-responda@seudominio.com
PASSWORD_RECOVERY_FRONT_URL=http://localhost:4200
PASSWORD_RECOVERY_SECRET=troque-por-um-segredo-forte
PASSWORD_RECOVERY_EXPIRES_MINUTES=60
```

## 2) Importar SQL no phpMyAdmin

Importe o arquivo:

- `sql/betista_copa2026.sql`

O script cria as tabelas `login`, `partida` e `aposta`, com usuario admin de exemplo (`admin` / `123456`).

## 3) Rodar projeto

```bash
npm install
npm run dev
```

## 4) Endpoints

### Saude

- `GET /health`
- `GET /health/db`

### Autenticacao

- `POST /api/auth/register` — cadastro com upload opcional de imagem (`multipart/form-data`, campo `imagem`)
- `POST /api/auth/login` — retorna usuario, token e apostas do usuario
- `POST /api/auth/logout` — requer `x-auth-token`
- `POST /api/auth/recuperar-senha`
- `POST /api/auth/redefinir-senha`

### Partidas

- `GET /api/partidas` — lista partidas com array de apostas
- `GET /api/partidas/:id` — detalhe da partida
- `POST /api/partidas` — admin cria partida
- `PATCH /api/partidas/:id/placar` — admin informa placar final e calcula pontuacao
- `POST /api/partidas/:partidaId/apostas` — usuario registra/atualiza aposta

### Apostas e ranking

- `GET /api/apostas/ultimas?rodada=1&limit=20` — ultimas apostas da rodada
- `GET /api/apostas/minhas` — apostas do usuario logado
- `GET /api/ranking?limit=50` — ranking por pontuacao

## 5) Regras de negocio

### Cadastro

- ID do usuario e GUID (UUID v4).
- Imagem de perfil opcional no cadastro (`imagem` no form-data).

### Aposta

Ao salvar, `brasilVence` e calculado automaticamente: `placarBrasil > placarVisitante`.

Cada usuario pode ter uma aposta por partida (nova aposta atualiza a anterior).

### Pontuacao (admin finaliza partida)

Quando o admin envia o placar final via `PATCH /api/partidas/:id/placar`:

- **1 ponto** — acertou se o Brasil venceu
- **3 pontos** — acertou o placar exato
- Maximo **4 pontos** por partida (vitoria + placar)

## 6) Exemplos de payload

### Cadastro (multipart/form-data)

```
nome: Joao Silva
email: joao@email.com
login: joao
senha: 123456
confirmaSenha: 123456
imagem: [arquivo opcional]
```

### Criar partida (admin)

```json
{
  "teamUm": "Brasil",
  "teamVisitante": "Servia",
  "rodada": 1,
  "dataPartida": "2026-06-15 16:00:00"
}
```

### Registrar aposta

```json
{
  "placarBrasil": 2,
  "placarVisitante": 1
}
```

### Finalizar placar (admin)

```json
{
  "placarBrasil": 2,
  "placarVisitante": 1
}
```

## 7) Autenticacao

O `authToken` retornado no login deve ser enviado no header `x-auth-token` nas rotas protegidas.

Usuarios com `is_admin = 1` podem criar partidas e informar placares finais.

## 8) Collection Insomnia

Importe no Insomnia:

- `collections/insomnia_betista_copa2026.json`

Variaveis do ambiente **Base Environment**:

| Variavel | Valor padrao |
|----------|----------------|
| `base_url` | `http://localhost:3000` |
| `auth_token` | preencher apos login |
| `partida_id_aberta` | Brasil x Suica (seed) |

Fluxo sugerido: login (`maria` ou `admin`) → copiar `authToken` → testar endpoints protegidos.
