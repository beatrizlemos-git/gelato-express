# Arquitetura do Sistema — Gelato Express (DSW 3)

## Diagrama de Arquitetura (Comunicação Síncrona + Snapshot Pattern)

```mermaid
flowchart TB
    Cliente["🖥️ CLIENTE (React + Vite)<br/>http://localhost:5173"]
    MSProd["🍨 Microserviço Produtos<br/>(Node.js + Express)<br/>http://localhost:3001"]
    MSPed["🧾 Microserviço Pedidos<br/>(Node.js + Express)<br/>http://localhost:3002"]
    DBProd[("🗄️ Banco de Dados<br/>(Catálogo - MySQL)<br/>microservico_produtos")]
    DBPed[("🗄️ Banco de Dados<br/>(Pedidos - MySQL)<br/>microservico_pedidos")]

    Cliente -- "1. Consulta / Cadastra Produtos<br/>(GET / POST /produtos)" --> MSProd
    Cliente -- "3. Criação / Histórico Pedidos<br/>(POST / GET /pedidos)" --> MSPed
    MSPed <-- "2. Validação, Estoque & Snapshot Preço<br/>(GET /produtos/:id | PATCH /produtos/:id/estoque)" --> MSProd
    MSProd <--> DBProd
    MSPed <--> DBPed
```

## Descrição dos Componentes

1. **Microserviço 1 — Produtos (`/ms-produtos`, porta `3001`):**
   - Gerencia o catálogo de produtos e o saldo oficial de estoque em banco MySQL próprio (`microservico_produtos`).
   - Endpoints: `POST /produtos`, `GET /produtos`, `GET /produtos/:id`, `PUT /produtos/:id`, `PATCH /produtos/:id/estoque`, `DELETE /produtos/:id`.
2. **Microserviço 2 — Pedidos (`/ms-pedidos`, porta `3002`):**
   - Gerencia o ciclo de vida dos pedidos em banco MySQL próprio (`microservico_pedidos`).
   - Ao receber `POST /pedidos`, realiza comunicação HTTP síncrona (`GET /produtos/:id`) para validar existência e estoque, grava o **Snapshot** (`nomeProduto` e `precoUnitario`) e abate o estoque no serviço de Produtos.
   - Endpoints: `POST /pedidos`, `GET /pedidos`, `GET /pedidos/:id`, `PATCH /pedidos/:id/cancelar`.
3. **Frontend (`/frontend`, porta `5173`):**
   - Aplicação React (Vite) conectada via Axios a ambos os microsserviços, com painel resumo, alerta visual de estoque baixo e tratamento gracioso de indisponibilidade.
