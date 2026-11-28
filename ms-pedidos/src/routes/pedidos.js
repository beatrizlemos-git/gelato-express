const express = require("express");
const axios = require("axios");
const Pedido = require("../models/Pedido");

const router = express.Router();
const PRODUTOS_SERVICE_URL = process.env.PRODUTOS_SERVICE_URL || "http://localhost:3001";

// POST /pedidos - Cria um novo pedido validando produto e estoque via comunicação HTTP síncrona
router.post("/", async (req, res) => {
  try {
    const { produtoId, quantidade } = req.body;

    if (!produtoId || quantidade === undefined) {
      return res.status(400).json({ erro: "produtoId e quantidade são obrigatórios." });
    }

    const qtdNumerica = Number(quantidade);
    if (!Number.isInteger(qtdNumerica) || qtdNumerica <= 0) {
      return res.status(400).json({ erro: "A quantidade deve ser um número inteiro maior que zero." });
    }

    // 1. Comunicação Service-to-Service: GET /produtos/:id no MS Produtos
    let produto;
    try {
      const resposta = await axios.get(`${PRODUTOS_SERVICE_URL}/produtos/${produtoId}`, {
        timeout: 4000
      });
      produto = resposta.data;
    } catch (erroHttp) {
      if (erroHttp.response && erroHttp.response.status === 404) {
        return res.status(404).json({ erro: "Produto não encontrado no Microserviço de Produtos." });
      }
      return res.status(503).json({
        erro: "Não foi possível validar o produto: Microserviço de Produtos indisponível no momento."
      });
    }

    // 2. Validação de estoque disponível
    if (Number(produto.estoque) < qtdNumerica) {
      return res.status(400).json({
        erro: "Estoque insuficiente para atender ao pedido.",
        estoqueDisponivel: produto.estoque
      });
    }

    // 3. Abate estoque no Microserviço de Produtos
    try {
      await axios.patch(
        `${PRODUTOS_SERVICE_URL}/produtos/${produtoId}/estoque`,
        { quantidade: -qtdNumerica },
        { timeout: 4000 }
      );
    } catch (erroEstoque) {
      return res.status(502).json({
        erro: "Falha ao atualizar o estoque no Microserviço de Produtos."
      });
    }

    // 4. Snapshot Pattern: grava nome e preço atual do produto no momento do pedido
    const precoUnitario = Number(produto.preco);
    const valorTotal = Number((precoUnitario * qtdNumerica).toFixed(2));

    const pedido = await Pedido.create({
      produtoId: produto.id,
      nomeProduto: produto.nome,
      precoUnitario,
      quantidade: qtdNumerica,
      valorTotal,
      dataPedido: new Date(),
      status: "REALIZADO"
    });

    return res.status(201).json(pedido);
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: "Erro interno ao criar pedido." });
  }
});

// GET /pedidos - Lista todos os pedidos realizados
router.get("/", async (req, res) => {
  try {
    const pedidos = await Pedido.findAll({
      order: [["dataPedido", "DESC"]]
    });
    return res.status(200).json(pedidos);
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: "Erro interno ao listar pedidos." });
  }
});

// GET /pedidos/:id - Detalhes de um pedido específico
router.get("/:id", async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);
    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado." });
    }
    return res.status(200).json(pedido);
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: "Erro interno ao buscar pedido." });
  }
});

// PATCH /pedidos/:id/cancelar - Cancela um pedido e estorna estoque no MS Produtos
router.patch("/:id/cancelar", async (req, res) => {
  try {
    const pedido = await Pedido.findByPk(req.params.id);

    if (!pedido) {
      return res.status(404).json({ erro: "Pedido não encontrado." });
    }

    if (pedido.status === "CANCELADO") {
      return res.status(400).json({ erro: "Este pedido já está cancelado." });
    }

    try {
      await axios.patch(
        `${PRODUTOS_SERVICE_URL}/produtos/${pedido.produtoId}/estoque`,
        { quantidade: Number(pedido.quantidade) },
        { timeout: 4000 }
      );
    } catch {
      return res.status(503).json({
        erro: "Não foi possível estornar o estoque: Microserviço de Produtos indisponível."
      });
    }

    pedido.status = "CANCELADO";
    await pedido.save();

    return res.json(pedido);
  } catch (erro) {
    console.error(erro);
    return res.status(500).json({ erro: "Erro ao cancelar pedido." });
  }
});

module.exports = router;
