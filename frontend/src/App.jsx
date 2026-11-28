import React, { useEffect, useState, useCallback } from 'react';
import { produtosApi, pedidosApi } from './services/api';
import StatusBar from './components/StatusBar';
import ProdutoForm from './components/ProdutoForm';
import PedidoForm from './components/PedidoForm';

export default function App() {
  const [produtos, setProdutos] = useState([]);
  const [pedidos, setPedidos] = useState([]);
  const [loading, setLoading] = useState(true);
  const [toast, setToast] = useState(null);
  const [status, setStatus] = useState({
    produtos: false,
    pedidos: false
  });

  const notify = useCallback((type, message) => {
    setToast({ type, message });
    setTimeout(() => setToast(null), 5500);
  }, []);

  const verificarSaudeServicos = useCallback(async () => {
    const check = async (api) => {
      try {
        await api.get('/');
        return true;
      } catch {
        return false;
      }
    };

    const [prod, ped] = await Promise.all([
      check(produtosApi),
      check(pedidosApi)
    ]);

    setStatus({ produtos: prod, pedidos: ped });
  }, []);

  const carregarDados = useCallback(async () => {
    setLoading(true);
    await verificarSaudeServicos();

    // Busca catálogo diretamente do Microserviço de Produtos (:3001)
    try {
      const resProd = await produtosApi.get('/produtos');
      setProdutos(resProd.data);
    } catch {
      notify('error', 'Não foi possível carregar o catálogo: MS Produtos (:3001) está offline.');
    }

    // Busca histórico diretamente do Microserviço de Pedidos (:3002)
    try {
      const resPed = await pedidosApi.get('/pedidos');
      setPedidos(resPed.data);
    } catch {
      notify('error', 'Não foi possível carregar os pedidos: MS Pedidos (:3002) está offline.');
    }

    setLoading(false);
  }, [verificarSaudeServicos, notify]);

  useEffect(() => {
    carregarDados();
    const interval = setInterval(verificarSaudeServicos, 5000);
    return () => clearInterval(interval);
  }, [carregarDados, verificarSaudeServicos]);

  const totalProdutos = produtos.length;
  const estoqueTotal = produtos.reduce((soma, p) => soma + Number(p.estoque || 0), 0);
  const pedidosRealizados = pedidos.filter((p) => p.status === 'REALIZADO');
  const totalVendido = pedidosRealizados.reduce((soma, p) => soma + Number(p.valorTotal || 0), 0);

  async function handleCancelarPedido(id) {
    try {
      await pedidosApi.patch(`/pedidos/${id}/cancelar`);
      notify('success', 'Pedido cancelado e estoque estornado no MS Produtos!');
      carregarDados();
    } catch (err) {
      if (!err.response) {
        notify('error', 'Serviço de Pedidos (:3002) está offline.');
      } else {
        notify('error', err.response.data?.erro || 'Erro ao cancelar pedido.');
      }
    }
  }

  return (
    <div className="container">
      <header className="header">
        <div>
          <h1>🍦 Gelato Express</h1>
          <p className="subtitle">
            Arquitetura de Microserviços (DSW 3) • MS Produtos (:3001) &amp; MS Pedidos (:3002)
          </p>
        </div>
        <button className="btn secondary" onClick={carregarDados}>
          ↻ Atualizar Dados
        </button>
      </header>

      <StatusBar status={status} />

      <section className="painel-resumo">
        <div className="painel-card">
          <span className="painel-titulo">🍨 Produtos Cadastrados</span>
          <strong className="painel-valor">{totalProdutos}</strong>
          <span className="painel-detalhe">{estoqueTotal} unidades em estoque</span>
        </div>
        <div className="painel-card">
          <span className="painel-titulo">🧾 Pedidos Realizados</span>
          <strong className="painel-valor">{pedidosRealizados.length}</strong>
          <span className="painel-detalhe">de {pedidos.length} pedido(s) no total</span>
        </div>
        <div className="painel-card">
          <span className="painel-titulo">💰 Total em Vendas</span>
          <strong className="painel-valor destaque">R$ {totalVendido.toFixed(2)}</strong>
          <span className="painel-detalhe">somente pedidos ativos</span>
        </div>
      </section>

      {toast && (
        <div className={`toast ${toast.type}`}>
          <span>{toast.message}</span>
          <button onClick={() => setToast(null)}>✕</button>
        </div>
      )}

      <div className="grid-forms">
        <ProdutoForm onSuccess={carregarDados} onNotify={notify} />
        <PedidoForm produtos={produtos} onSuccess={carregarDados} onNotify={notify} />
      </div>

      <section className="card">
        <h2>📋 Catálogo de Produtos ({produtos.length})</h2>
        {loading ? (
          <p className="muted">Carregando catálogo...</p>
        ) : produtos.length === 0 ? (
          <p className="muted">Nenhum produto cadastrado ainda.</p>
        ) : (
          <div className="catalog-grid">
            {produtos.map((p) => {
              const qtdEstoque = Number(p.estoque);
              const isEsgotado = qtdEstoque === 0;
              const isEstoqueBaixo = qtdEstoque > 0 && qtdEstoque <= 5;

              return (
                <div
                  key={p.id}
                  className={`product-item ${isEsgotado ? 'out-of-stock' : isEstoqueBaixo ? 'low-stock' : ''}`}
                >
                  <div className="product-header">
                    <strong>{p.nome}</strong>
                    <span className="price">R$ {Number(p.preco).toFixed(2)}</span>
                  </div>
                  <p className="desc">{p.descricao}</p>
                  <div className="product-footer">
                    <div className="stock-group">
                      <span className={`stock ${isEsgotado ? 'empty' : isEstoqueBaixo ? 'low' : ''}`}>
                        Estoque: {p.estoque} un.
                      </span>
                      {isEsgotado && <span className="stock-badge empty">Esgotado</span>}
                      {isEstoqueBaixo && <span className="stock-badge low">⚠️ Últimas unidades!</span>}
                    </div>
                    <span className="id-tag" title={p.id}>
                      ID: {p.id.slice(0, 8)}...
                    </span>
                  </div>
                </div>
              );
            })}
          </div>
        )}
      </section>

      <section className="card">
        <h2>🧾 Histórico de Pedidos ({pedidos.length})</h2>
        {pedidos.length === 0 ? (
          <p className="muted">Nenhum pedido realizado ainda.</p>
        ) : (
          <div className="table-wrapper">
            <table>
              <thead>
                <tr>
                  <th>ID Pedido</th>
                  <th>Produto (Snapshot)</th>
                  <th>Preço Unit.</th>
                  <th>Qtd.</th>
                  <th>Valor Total</th>
                  <th>Data</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {pedidos.map((ped) => (
                  <tr key={ped.id}>
                    <td title={ped.id}>{ped.id.slice(0, 8)}...</td>
                    <td><strong>{ped.nomeProduto}</strong></td>
                    <td>R$ {Number(ped.precoUnitario).toFixed(2)}</td>
                    <td>{ped.quantidade}</td>
                    <td><strong>R$ {Number(ped.valorTotal).toFixed(2)}</strong></td>
                    <td>{new Date(ped.dataPedido).toLocaleString('pt-BR')}</td>
                    <td>
                      <span className={`status-pill ${ped.status.toLowerCase()}`}>
                        {ped.status}
                      </span>
                    </td>
                    <td>
                      {ped.status === 'REALIZADO' && (
                        <button
                          className="btn danger-sm"
                          onClick={() => handleCancelarPedido(ped.id)}
                        >
                          Cancelar
                        </button>
                      )}
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </section>
    </div>
  );
}
