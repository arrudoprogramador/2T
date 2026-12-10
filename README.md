# Loja Virtual — Base Evoluída (VPS Leve)

Projeto evoluído a partir da engenharia reversa de `falatumara.netlify.app`, preparado para **baixo consumo em VPS** (Node 24 + Fastify + SQLite nativo + React/Vite estático).

## Desenvolvimento local

Terminal 1 (API + SQLite):
```bash
cd backend
npm run dev
```

Terminal 2 (Frontend Vite):
```bash
cd frontend
npm run dev
```

- Vitrine: `http://localhost:5173`
- Painel da cliente: `http://localhost:5173/admin` (senha padrão de dev: `atelier2026`, configurável via `ADMIN_PASSWORD`)

## Deploy leve na VPS (Docker + Caddy)

```bash
cd deploy
ADMIN_PASSWORD="sua-senha-forte" docker compose up -d --build
```
