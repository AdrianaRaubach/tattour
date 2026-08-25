# Projeto TCC

## Stack
- **Backend**: Node.js + TypeScript + Express + Prisma + PostgreSQL (via Docker)
- **Frontend**: React Native + Expo (SDK 54)

## Pré-requisitos
- Docker + Docker Compose
- Node.js (para rodar o frontend, que fica fora do Docker)

## Como rodar

### 1. Backend + banco de dados
Na raiz do projeto:
```bash
docker compose up -d
```
Sobe o Postgres e o backend. A API fica em `http://localhost:3000`.

Acompanhar logs:
```bash
docker compose logs -f backend
```

Parar:
```bash
docker compose down
```

Parar e apagar os dados do banco (reset completo):
```bash
docker compose down -v
```

### 2. Migrations do banco (Prisma)
Sempre que o `backend/prisma/schema.prisma` for alterado, gerar e aplicar uma nova migration:
```bash
docker compose exec backend npx prisma migrate dev --name nome_da_mudanca
```

### 3. Frontend
```bash
cd frontend
npx expo start
```
Escaneie o QR code com o app **Expo Go** (Android/iOS).

## Acessar o banco de dados

Via terminal (psql dentro do container):
```bash
docker compose exec postgres psql -U postgres -d projeto_tcc
```

Via cliente gráfico (DBeaver, TablePlus, etc.):
- Host: `localhost`
- Porta: `5433`
- Usuário / senha / banco: ver `.env`

## Variáveis de ambiente
Ver [.env.example](.env.example) na raiz — copiar para `.env` se ainda não existir.

---

**Nota (VS Code via Flatpak)**: se o terminal integrado do VS Code estiver rodando dentro do sandbox Flatpak, os comandos `docker` e `sudo` acima podem precisar do prefixo `flatpak-spawn --host`, ex: `flatpak-spawn --host docker compose up -d`.
