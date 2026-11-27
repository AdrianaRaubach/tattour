# Tattour

Aplicativo que conecta tatuadores a estúdios para *guest spots*: busca de estúdios no mapa, agendamento por dias, contrato em PDF, chat, notificações em tempo real, avaliações e verificação de identidade.

Trabalho de Conclusão de Curso — IFRS.

## Stack
- **Backend**: Node.js 20 + TypeScript + Express + Prisma + PostgreSQL 16 (via Docker)
- **Frontend**: React Native + Expo (SDK 57) + Expo Router

## Pré-requisitos
- Docker + Docker Compose
- Node.js (para rodar o frontend, que fica fora do Docker)
- App **Expo Go** no celular (Android/iOS)

## Variáveis de ambiente

**Raiz do projeto** — copie [.env.example](.env.example) para `.env`. Ele define usuário, senha e nome do banco usados pelo Docker Compose.

**Frontend** — copie [frontend/.env.example](frontend/.env.example) para `frontend/.env` e informe o IP do computador na rede local (o celular acessa a API por ele):
```
EXPO_PUBLIC_API_URL=http://192.168.0.10:3000
```

## Como rodar

### 1. Backend + banco de dados
Na raiz do projeto:
```bash
docker compose up -d
```
Sobe o Postgres e o backend. A API fica em `http://localhost:3000` e a documentação das rotas (Swagger) em `http://localhost:3000/docs`.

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

### 2. Frontend
```bash
cd frontend
npm install
npx expo start
```
Escaneie o QR code com o app **Expo Go**. O celular precisa estar na mesma rede Wi-Fi do computador.

## Depois de atualizar o código (git pull)
Se vieram pacotes novos ou mudanças no `schema.prisma`, atualize o container e reinicie o backend:
```bash
docker compose exec backend sh -c "npm ci && npx prisma migrate deploy && npx prisma generate"
docker compose restart backend
```

No frontend:
```bash
cd frontend
npm install
```

## Migrations do banco (Prisma)
Sempre que o `backend/prisma/schema.prisma` for alterado, gere e aplique uma nova migration:
```bash
docker compose exec backend npx prisma migrate dev --name nome_da_mudanca
```

## Verificação de identidade (base simulada)
A verificação consulta uma base governamental **simulada** (schema `gov_mock`, criado pelas migrations). Para que alguém consiga se verificar, cadastre a pessoa com uma foto do rosto em JPEG, de frente e bem iluminada:

1. Coloque a foto em `backend/scripts/gov-mock-photos/` (pasta ignorada pelo Git).
2. Rode:
```bash
docker compose exec backend npm run gov-mock:enroll -- --cpf 52998224725 --name "Nome Completo" --birth 1990-05-21 --photo scripts/gov-mock-photos/foto.jpeg
```

O CPF precisa ser válido. Rodar de novo com o mesmo CPF atualiza o cadastro. A opção `--situation` (`REGULAR`, `PENDENTE`, `SUSPENSA`, `CANCELADA` ou `NULA`) permite testar CPFs irregulares.

Os limites da verificação podem ser ajustados por variáveis de ambiente do backend, como `IDENTITY_FACE_MATCH_THRESHOLD`, `IDENTITY_SAME_FACE_THRESHOLD` e `IDENTITY_MAX_FAILED_ATTEMPTS`.

## Acessar o banco de dados

Via terminal (psql dentro do container):
```bash
docker compose exec postgres psql -U postgres -d projeto_tcc
```

Via cliente gráfico (DBeaver, TablePlus etc.):
- Host: `localhost`
- Porta: `5433`
- Usuário / senha / banco: ver `.env`
