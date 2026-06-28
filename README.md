# Quero Café Bar — PAM II / 2º Trimestre

Sistema acadêmico desenvolvido para a disciplina **PAM II** da Etec Pedro Ferreira Alves.

O projeto implementa um sistema web/mobile para gerenciamento de atendimento de uma cafeteria/bar, com controle de login, mesas, produtos, comandas e acompanhamento dos pedidos pela cozinha.

## Repositório

- Repositório de entrega: <https://github.com/ConsagradoBr/Trampo-do-Prof-Diego>
- Projeto baseado no repositório fornecido pelo professor para fork e desenvolvimento da versão própria.

## O que o sistema faz

O **Quero Café Bar** permite:

- realizar login de usuário;
- cadastrar, listar, editar e remover usuários;
- cadastrar, listar, editar e remover produtos do cardápio;
- cadastrar, listar, editar e remover mesas;
- abrir comandas para mesas disponíveis;
- adicionar produtos às comandas;
- calcular o total da comanda;
- fechar comanda e liberar mesa;
- acompanhar pedidos em um painel da cozinha por status:
  - `A_PREPARAR`;
  - `EM_PREPARO`;
  - `ENTREGUE`.

## Estrutura do projeto

```txt
frontend-pamii-2tri/
├── backend/    # API NestJS + TypeORM + MySQL/MariaDB
├── frontend/   # Interface Ionic Core + Vite + JavaScript
├── plans/      # Planejamento de melhorias e funcionalidades
├── STEPS.md    # Guia original de configuração
└── README.md   # Documentação principal do projeto
```

## Tecnologias usadas

### Frontend

- Vite;
- Ionic Core;
- JavaScript vanilla;
- Capacitor;
- Web Components/custom elements.

### Backend

- NestJS;
- TypeScript;
- TypeORM;
- MySQL/MariaDB;
- JWT para autenticação.

## Rotas principais do frontend

| Rota | Tela |
|---|---|
| `/login` | Login |
| `/home` | Painel da cozinha |
| `/comandas` | Controle de comandas |
| `/mesa/list` | Listagem de mesas |
| `/mesa/create` | Cadastro de mesa |
| `/mesa/edit` | Edição de mesa |
| `/produto/list` | Listagem de produtos |
| `/produto/create` | Cadastro de produto |
| `/produto/edit` | Edição de produto |
| `/usuario/list` | Listagem de usuários |
| `/usuario/create` | Cadastro de usuário |
| `/usuario/edit` | Edição de usuário |

## Endpoints principais do backend

| Método/Rota | Função |
|---|---|
| `POST /auth/login` | Login com usuário e senha |
| `GET /usuario` | Lista usuários |
| `POST /usuario` | Cadastra usuário |
| `PATCH /usuario/:id` | Edita usuário |
| `DELETE /usuario/:id` | Remove usuário |
| `GET /produto` | Lista produtos |
| `POST /produto` | Cadastra produto |
| `PATCH /produto/:id` | Edita produto |
| `DELETE /produto/:id` | Remove produto |
| `GET /mesa` | Lista mesas |
| `POST /mesa` | Cadastra mesa |
| `PATCH /mesa/:id` | Edita mesa |
| `DELETE /mesa/:id` | Remove mesa |
| `GET /comanda` | Lista comandas |
| `POST /comanda` | Abre comanda |
| `GET /comanda/mesa/:id_mesa` | Busca comanda por mesa |
| `PATCH /comanda/:id` | Atualiza status/observação da comanda |
| `DELETE /comanda/:id` | Remove comanda |
| `GET /comanda-item/:id_comanda` | Lista itens de uma comanda |
| `POST /comanda-item` | Adiciona item à comanda |
| `PATCH /comanda-item/:id_comanda/:id_produto` | Atualiza item/status de preparo |
| `DELETE /comanda-item/:id_comanda/:id_produto` | Remove item da comanda |

## Requisitos para rodar em outro computador

Antes de executar o projeto, instale:

- **Node.js**;
- **npm**;
- **MySQL ou MariaDB**;
- opcionalmente **XAMPP**, caso queira usar MySQL local com phpMyAdmin;
- opcionalmente **Android Studio**, caso vá abrir o projeto mobile via Capacitor.

## Como rodar o projeto em outro computador

### 1. Baixar o projeto

Clone o repositório:

```bash
git clone https://github.com/ConsagradoBr/Trampo-do-Prof-Diego.git
cd Trampo-do-Prof-Diego
```

Se estiver usando uma cópia local, apenas entre na pasta do projeto:

```bash
cd frontend-pamii-2tri
```

### 2. Configurar o banco de dados

Inicie o MySQL/MariaDB e crie o banco:

```sql
CREATE DATABASE quero_cafe_bar;
```

### 3. Configurar o backend

Entre na pasta do backend:

```bash
cd backend
```

Instale as dependências:

```bash
npm install
```

Crie um arquivo `.env` dentro da pasta `backend/`:

```env
PORT=3001
ENCRYPTION_KEY=sua_chave_de_criptografia_aqui_1

DB_HOST=localhost
DB_PORT=3306
DB_USERNAME=root
DB_PASSWORD=
DB_DATABASE=quero_cafe_bar
```

> Observação: o frontend deste projeto aponta para `http://localhost:3001` em `frontend/src/shared/api.js`, por isso o backend deve rodar na porta `3001` ou a URL do frontend deve ser alterada.

Execute as migrations:

```bash
npm run migrate
```

Inicie o backend:

```bash
npm run start:dev
```

Backend esperado:

```txt
http://localhost:3001
```

### 4. Configurar o frontend

Abra outro terminal e entre na pasta do frontend:

```bash
cd frontend
```

Instale as dependências:

```bash
npm install
```

Inicie o frontend:

```bash
npm run dev
```

Frontend esperado:

```txt
http://localhost:5173/login
```

### 5. Login

O ambiente local registrado na Fábrica foi validado com:

```txt
Usuário: admin
Senha: 123
```

Caso esse usuário não exista no banco do outro computador, cadastre um usuário pela API ou pela tela de cadastro de usuários após ter acesso ao sistema.

## Scripts úteis

### Backend

```bash
npm run start:dev   # inicia o backend em modo desenvolvimento
npm run build       # gera build do NestJS
npm run start:prod  # roda a versão compilada
npm run migrate     # executa migrations do TypeORM
npm test            # executa testes configurados
```

### Frontend

```bash
npm run dev      # inicia o Vite
npm run build    # gera build web em dist/
npm run preview  # pré-visualiza a build
```

## Rodando no Android com Capacitor

Dentro da pasta `frontend/`:

```bash
npm run build
npx cap copy
npx cap open android
```

Depois, execute o app pelo Android Studio.

## Observações importantes

- O backend depende do arquivo `.env` dentro de `backend/`.
- O banco precisa existir antes de rodar as migrations.
- O frontend está configurado para consumir a API em `http://localhost:3001`.
- As migrations incluem carga inicial de produtos e dados para fluxo de restaurante.
- O projeto usa Ionic com JavaScript vanilla, não React/Vue.

## Status

Projeto em desenvolvimento acadêmico para PAM II.
