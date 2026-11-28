# 🍦 Gelato Express — Arquitetura de Microserviços (DSW 3)

Sistema distribuído composto por dois microsserviços independentes (**MS Produtos** e **MS Pedidos**), bancos de dados separados e aplicação **Frontend React (Vite + Axios)**, desenvolvido conforme a especificação da disciplina **Desenvolvimento Web 3**.

---

## 📁 Estrutura do Repositório

```text
/ms-produtos     -> Microserviço 1: Catálogo de produtos e estoque (Porta 3001)
/ms-pedidos      -> Microserviço 2: Gestão de pedidos com Snapshot Pattern (Porta 3002)
/frontend        -> Interface Web em React + Vite + Axios (Porta 5173)
/docs            -> Diagrama de arquitetura (arquitetura.md), schema SQL e coleção Postman
README.md        -> Instruções de instalação e execução
```

---

## 🏗️ Diagrama de Arquitetura

```mermaid
flowchart TB
    Cliente["🖥️ CLIENTE (React + Vite)<br/>http://localhost:5173"]
    MSProd["🍨 Microserviço Produtos<br/>http://localhost:3001"]
    MSPed["🧾 Microserviço Pedidos<br/>http://localhost:3002"]
    DBProd[("🗄️ MySQL: microservico_produtos")]
    DBPed[("🗄️ MySQL: microservico_pedidos")]

    Cliente -- "1. Consulta Produtos (GET /produtos)" --> MSProd
    Cliente -- "3. Criação Pedidos (POST /pedidos)" --> MSPed
    MSPed <-- "2. Validação & Snapshot Preço (GET /produtos/:id)" --> MSProd
    MSProd <--> DBProd
    MSPed <--> DBPed
```

---

## 🚀 Como Executar o Projeto Localmente

### 1. Criar os bancos de dados no MySQL
Execute o script `docs/schema.sql` no seu MySQL local:
```sql
CREATE DATABASE IF NOT EXISTS microservico_produtos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
CREATE DATABASE IF NOT EXISTS microservico_pedidos CHARACTER SET utf8mb4 COLLATE utf8mb4_unicode_ci;
```
*(Se necessário, ajuste usuário/senha nos arquivos `ms-produtos/.env` e `ms-pedidos/.env`).*

### 2. Instalar as dependências
Na raiz do projeto:
```bash
npm run install:all
```

### 3. Iniciar os serviços
Você pode iniciar tudo de uma vez pela raiz:
```bash
npm run dev
```
Ou abrir **3 terminais separados** (ideal para testar a queda individual de serviços na apresentação):
1. `cd ms-produtos && npm start` (Porta `3001`)
2. `cd ms-pedidos && npm start` (Porta `3002`)
3. `cd frontend && npm run dev` (Porta `5173`)

Acesse o sistema em: **http://localhost:5173**

---

## 🧪 Documentação de APIs (Postman / Insomnia)

Importe o arquivo **`docs/postman_collection.json`** no Postman ou Insomnia para testar todos os endpoints e cenários de erro:
- `POST /produtos`, `GET /produtos`, `GET /produtos/:id`
- `POST /pedidos` (sucesso, produto inexistente e estoque insuficiente), `GET /pedidos`, `GET /pedidos/:id`, `PATCH /pedidos/:id/cancelar`
