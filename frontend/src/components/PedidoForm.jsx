import React, { useState } from 'react';
import { pedidosApi } from '../services/api';

export default function PedidoForm({ produtos, onSuccess, onNotify }) {
  const [produtoId, setProdutoId] = useState('');
  const [quantidade, setQuantidade] = useState(1);
  const [loading, setLoading] = useState(false);

  const produtoSelecionado = produtos.find((p) => p.id === produtoId);
  const totalEstimado = produtoSelecionado
    ? (Number(produtoSelecionado.preco) * Number(quantidade || 0)).toFixed(2)
    : '0.00';

  async function handleSubmit(e) {
    e.preventDefault();
    if (!produtoId) {
      onNotify('error', 'Selecione um produto do catálogo.');
      return;
    }
    if (!Number.isInteger(Number(quantidade)) || Number(quantidade) <= 0) {
      onNotify('error', 'A quantidade deve ser maior que zero.');
      return;
    }

    setLoading(true);
    try {
      await pedidosApi.post('/pedidos', {
        produtoId,
        quantidade: Number(quantidade)
      });
      setQuantidade(1);
      onNotify('success', 'Pedido realizado com sucesso! Snapshot gravado e evento enviado.');
      onSuccess();
    } catch (err) {
      if (!err.response) {
        onNotify('error', 'Serviço de Pedidos (:3002) está offline no momento. Tente novamente em instantes.');
      } else {
        onNotify('error', err.response.data?.erro || 'Erro ao realizar pedido.');
      }
    } finally {
      setLoading(false);
    }
  }

  return (
    <form className="card" onSubmit={handleSubmit}>
      <h2>🛒 Realizar Pedido (MS Pedidos)</h2>
      <div className="form-group">
        <label>Escolha o Produto</label>
        <select value={produtoId} onChange={(e) => setProdutoId(e.target.value)} required>
          <option value="">-- Selecione um sabor --</option>
          {produtos.map((p) => {
            const qtd = Number(p.estoque);
            const sufixo =
              qtd <= 0
                ? ' — ESGOTADO'
                : qtd <= 5
                ? ` — ⚠️ Últimas ${qtd} un.!`
                : ` (Estoque: ${qtd})`;

            return (
              <option key={p.id} value={p.id} disabled={qtd <= 0}>
                {p.nome} — R$ {Number(p.preco).toFixed(2)}{sufixo}
              </option>
            );
          })}
        </select>
        {produtoSelecionado && Number(produtoSelecionado.estoque) > 0 && Number(produtoSelecionado.estoque) <= 5 && (
          <span className="low-stock-hint">
            ⚠️ Atenção: restam apenas {produtoSelecionado.estoque} unidade(s) deste sabor!
          </span>
        )}
      </div>
      <div className="row">
        <div className="form-group">
          <label>Quantidade</label>
          <input
            type="number"
            min="1"
            step="1"
            value={quantidade}
            onChange={(e) => setQuantidade(e.target.value)}
            required
          />
        </div>
        <div className="form-group">
          <label>Valor Total (Snapshot)</label>
          <input type="text" value={`R$ ${totalEstimado}`} readOnly className="readonly" />
        </div>
      </div>
      <button type="submit" className="btn accent" disabled={loading}>
        {loading ? 'Processando...' : 'Finalizar Pedido'}
      </button>
    </form>
  );
}
