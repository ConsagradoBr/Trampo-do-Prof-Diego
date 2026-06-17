# Factory Project — frontend-pamii / 2tri

## Identificação

- Nome escolar: **Quero Café Bar**
- Repositório: https://github.com/dlpires/frontend-pamii/tree/2tri
- Branch usada: `2tri`
- Categoria Fábrica: `ProjetosEscolares`
- Acompanhamento: professor da disciplina PAM II

## Stack detectada

- Frontend: Vite + Ionic Core + JavaScript vanilla + Capacitor
- Backend: NestJS 11 + TypeScript + TypeORM + MySQL/MariaDB
- Banco esperado: `quero_cafe_bar`

## Comandos

### Frontend

```bash
cd frontend
npm install
npm run dev
```

### Backend

```bash
cd backend
npm install
npm run migrate
npm run start:dev
```

## Observação de configuração

O frontend aponta para `http://localhost:3001` em `frontend/src/shared/api.js`, então o backend local foi configurado para rodar em `PORT=3001`.

## Ambiente local configurado

- Banco: container Docker `pamii-mysql-2tri`
- Porta MySQL: `localhost:3306`
- Schema: `quero_cafe_bar`
- Backend: `http://localhost:3001`
- Frontend: `http://localhost:5173/login`

## Credenciais locais

```txt
Usuário: admin
Senha: 123
```

Validação realizada com sucesso via `/auth/login` e pelo frontend.

## Pendências iniciais detectadas

- MySQL/MariaDB local configurado via Docker.
- Schema `quero_cafe_bar` criado e migrations executadas.
- Há vulnerabilidades reportadas por `npm install`; revisar com cuidado antes de atualizar dependências, pois `npm audit fix --force` pode quebrar versões usadas em aula.
