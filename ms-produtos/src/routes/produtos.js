const express = require("express");
const Produto = require("../models/Produtos");

const router = express.Router();

// POST /produtos - Cadastra um novo produto
router.post("/", async (req, res) => {
  try {
    const { nome, preco, descricao, estoque } = req.body;

    if (!nome || preco === undefined || !descricao || estoque === undefined) {
      return res.status(400).json({ erro: "Todos os campos são obrigatórios (nome, preco, descricao, estoque)." });
    }

    if (Number(preco) <= 0) {
      return res.status(400).json({ erro: "O preço deve ser maior que zero." });
    }

    if (!Number.isInteger(Number(estoque)) || Number(estoque) < 0) {
      return res.status(400).json({ erro: "O estoque deve ser um número inteiro maior ou igual a zero." });
    }

    const produto = await Produto.create({
      nome,
      preco: Number(preco),
      descricao,
      estoque: Number(estoque)
    });

    return res.status(201).json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao cadastrar produto." });
  }
});

// GET /produtos - Lista todos os produtos cadastrados
router.get("/", async (req, res) => {
  try {
    const produtos = await Produto.findAll({
      order: [["createdAt", "DESC"]]
    });
    return res.json(produtos);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao listar produtos." });
  }
});

// GET /produtos/:id - Busca detalhes de um produto específico
router.get("/:id", async (req, res) => {
  try {
    const produto = await Produto.findByPk(req.params.id);
    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }
    return res.json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao buscar produto." });
  }
});

// PUT /produtos/:id - Atualiza um produto
router.put("/:id", async (req, res) => {
  try {
    const { nome, preco, descricao, estoque } = req.body;
    const produto = await Produto.findByPk(req.params.id);

    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    if (!nome || preco === undefined || !descricao || estoque === undefined) {
      return res.status(400).json({ erro: "Todos os campos são obrigatórios." });
    }

    if (Number(preco) <= 0) {
      return res.status(400).json({ erro: "O preço deve ser maior que zero." });
    }

    if (!Number.isInteger(Number(estoque)) || Number(estoque) < 0) {
      return res.status(400).json({ erro: "O estoque deve ser um número inteiro maior ou igual a zero." });
    }

    await produto.update({
      nome,
      preco: Number(preco),
      descricao,
      estoque: Number(estoque)
    });

    return res.json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao atualizar produto." });
  }
});

// PATCH /produtos/:id/estoque - Atualiza saldo de estoque (comunicação service-to-service)
router.patch("/:id/estoque", async (req, res) => {
  try {
    const { quantidade } = req.body;
    const produto = await Produto.findByPk(req.params.id);

    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    const novoEstoque = Number(produto.estoque) + Number(quantidade);
    if (novoEstoque < 0) {
      return res.status(400).json({
        erro: "Estoque insuficiente para realizar a operação.",
        estoqueDisponivel: produto.estoque
      });
    }

    produto.estoque = novoEstoque;
    await produto.save();

    return res.json(produto);
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao atualizar estoque do produto." });
  }
});

// DELETE /produtos/:id - Exclui um produto
router.delete("/:id", async (req, res) => {
  try {
    const produto = await Produto.findByPk(req.params.id);

    if (!produto) {
      return res.status(404).json({ erro: "Produto não encontrado." });
    }

    await produto.destroy();
    return res.json({ mensagem: "Produto excluído com sucesso." });
  } catch (error) {
    console.error(error);
    return res.status(500).json({ erro: "Erro ao excluir produto." });
  }
});

module.exports = router;
