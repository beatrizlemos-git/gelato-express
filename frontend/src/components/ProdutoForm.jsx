import React, { useState } from 'react';
import { produtosApi } from '../services/api';

export default function ProdutoForm({ onSuccess, onNotify }) {
  const [nome, setNome] = useState('');
  const [preco, setPreco] = useState('');
  const [descricao, setDescricao] = useState('');
  const [estoque, setEstoque] = useState('');
  const [loading, setLoading] = useState(false);

  async function handleSubmit(e) {
    e.preventDefault();
    if (!nome.trim() || !descricao.trim() || Number(preco) <= 0 || Number(estoque) < 0) {
      onNotify('error', 'Preencha todos os campos corretamente (preço > 0 e estoque >= 0).');
      return;
    }

    setLoading(true);
    try {
      await produtosApi.post('/produtos', {
        nome: nome.trim(),
        preco: Number(preco),
        descricao: descricao.trim(),
        estoque: Number(estoque)
      });
      setNome('');
      setPreco('');
      setDescricao('');
      setEstoque('');
      onNotify('success', 'Sorvete cadastrado com sucesso e publicado no Event Bus!');
      onSuccess();
    } catch (err) {
      if (!err.response) {
        onNotify('error', 'Serviço de Produtos (:3001) está offline no momento. Não é possível cadastrar novos sabores, mas você ainda pode realizar pedidos!');
      } else {
        onNotify('error', err.response.data?.erro || 'Erro ao cadastrar produto.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>🍨 Novo Produto (MS Produtos)</h2>
      <div className="form-group">
        <label>Sabor / Nome</label>
        <input
          type="text"
          placeholder="Ex: Gelato de Pistache"
          value={nome}
          onChange={(e) => setNome(e.target.value)}
          required
        />
      </div>
      <div className="row">
        <div className="form-group">
          <label>Preço (R$)</label>
          <input
            type="number"
            step="0.01"
            min="0.01"
            placeholder="14.50"
            value={preco}
            onChange={(e) => setPreco(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Estoque Inicial</label>
          <input
            type="number"
            min="0"
            step="1"
            placeholder="20"
            value={estoque}
            onChange={(e) => setEstoque(e.target.value)}
            required
          />
        </div>
      </div>
      <div className="form-group">
        <label>Descrição</label>
        <input
          type="text"
          placeholder="Ex: Artesanal com pistache siciliano"
          value={descricao}
          onChange={(e) => setDescricao(e.target.value)}
          required
        />
      </div>
      <button type="submit" className="btn primary" disabled={loading}>
        {loading ? 'Salvando...' : 'Cadastrar Produto'}
      </button>
    </form>
  );
}
