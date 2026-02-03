import { useState, useEffect, useRef } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function PDVRapido({ apiUrl, token, usuario }) {
  const [produtos, setProdutos] = useState([]);
  const [clientes, setClientes] = useState([]);
  const [produtosFiltrados, setProdutosFiltrados] = useState([]);
  const [carrinho, setCarrinho] = useState([]);
  const [clienteSelecionado, setClienteSelecionado] = useState(null);
  const [busca, setBusca] = useState('');
  const [pagamentos, setPagamentos] = useState([]);
  const [desconto, setDesconto] = useState(0);
  const [mostrarBuscaCliente, setMostrarBuscaCliente] = useState(false);
  const [mostrarDesconto, setMostrarDesconto] = useState(false);
  const [buscaCliente, setBuscaCliente] = useState('');
  const [valorDesconto, setValorDesconto] = useState('');
  const [valorPagamento, setValorPagamento] = useState('');
  const [formaPagamentoSelecionada, setFormaPagamentoSelecionada] = useState('');
  const [mostrarPagamento, setMostrarPagamento] = useState(false);
  const [caixaAberto, setCaixaAberto] = useState(null);
  
  const buscaRef = useRef(null);
  const buscaClienteRef = useRef(null);
  const descontoRef = useRef(null);
  const pagamentoRef = useRef(null);

  useEffect(() => {
    fetchProdutos();
    fetchClientes();
    verificarCaixaAberto();
    
    if (buscaRef.current) {
      buscaRef.current.focus();
    }
  }, []);

  useEffect(() => {
    const handleKeyDown = (e) => {
      if (e.key === 'F1') {
        e.preventDefault();
        buscaRef.current?.focus();
      } else if (e.key === 'F2') {
        e.preventDefault();
        abrirBuscaCliente();
      } else if (e.key === 'F3') {
        e.preventDefault();
        pagarDinheiro();
      } else if (e.key === 'F4') {
        e.preventDefault();
        pagarDebito();
      } else if (e.key === 'F5') {
        e.preventDefault();
        pagarCredito();
      } else if (e.key === 'F6') {
        e.preventDefault();
        pagarPix();
      } else if (e.key === 'F9') {
        e.preventDefault();
        abrirDesconto();
      } else if (e.key === 'F12') {
        e.preventDefault();
        finalizarVenda();
      } else if (e.key === 'Escape') {
        e.preventDefault();
        cancelarOperacao();
      }
    };

    window.addEventListener('keydown', handleKeyDown);
    return () => window.removeEventListener('keydown', handleKeyDown);
  }, [carrinho, clienteSelecionado, pagamentos, desconto]);

  const verificarCaixaAberto = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/pdv/caixa-aberto`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCaixaAberto(data.caixaAberto);
      }
    } catch (error) {
      console.error('Erro ao verificar caixa:', error);
    }
  };

  const fetchProdutos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/produtos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProdutos(data.filter(p => p.ativo));
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
  };

  const fetchClientes = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/clientes`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setClientes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar clientes:', error);
    }
  };

  useEffect(() => {
    if (busca.trim() === '') {
      setProdutosFiltrados([]);
      return;
    }

    const termo = busca.toLowerCase();
    const filtrados = produtos.filter(p => 
      p.nome.toLowerCase().includes(termo) ||
      (p.codigo && String(p.codigo).toLowerCase().includes(termo)) ||
      (p.codigoBarras && String(p.codigoBarras).toLowerCase().includes(termo))
    ).slice(0, 8);
    
    setProdutosFiltrados(filtrados);
  }, [busca, produtos]);

  const adicionarProduto = (produto) => {
    const itemExistente = carrinho.find(item => item.produtoId === produto.id);
    
    if (itemExistente) {
      setCarrinho(carrinho.map(item =>
        item.produtoId === produto.id
          ? { ...item, quantidade: item.quantidade + 1, subtotal: (item.quantidade + 1) * item.precoUnitario }
          : item
      ));
    } else {
      setCarrinho([...carrinho, {
        produtoId: produto.id,
        nome: produto.nome,
        quantidade: 1,
        precoUnitario: parseFloat(produto.preco),
        subtotal: parseFloat(produto.preco),
        estoqueDisponivel: produto.quantidade
      }]);
    }
    
    setBusca('');
    setProdutosFiltrados([]);
    buscaRef.current?.focus();
  };

  const alterarQuantidade = (produtoId, novaQuantidade) => {
    if (novaQuantidade <= 0) {
      removerItem(produtoId);
      return;
    }
    
    setCarrinho(carrinho.map(item =>
      item.produtoId === produtoId
        ? { ...item, quantidade: novaQuantidade, subtotal: novaQuantidade * item.precoUnitario }
        : item
    ));
  };

  const removerItem = (produtoId) => {
    setCarrinho(carrinho.filter(item => item.produtoId !== produtoId));
  };

  const calcularSubtotal = () => {
    return carrinho.reduce((acc, item) => acc + item.subtotal, 0);
  };

  const calcularTotal = () => {
    return calcularSubtotal() - desconto;
  };

  const calcularTotalPago = () => {
    return pagamentos.reduce((acc, pag) => acc + pag.valor, 0);
  };

  const calcularRestante = () => {
    return Math.max(0, calcularTotal() - calcularTotalPago());
  };

  const calcularTroco = () => {
    return Math.max(0, calcularTotalPago() - calcularTotal());
  };

  const abrirBuscaCliente = () => {
    setMostrarBuscaCliente(true);
    setBuscaCliente('');
    setTimeout(() => buscaClienteRef.current?.focus(), 100);
  };

  const selecionarCliente = (cliente) => {
    setClienteSelecionado(cliente);
    setMostrarBuscaCliente(false);
    setBuscaCliente('');
    buscaRef.current?.focus();
  };

  const abrirDesconto = () => {
    setMostrarDesconto(true);
    setValorDesconto(desconto.toString());
    setTimeout(() => descontoRef.current?.focus(), 100);
  };

  const aplicarDesconto = () => {
    const valor = parseFloat(valorDesconto) || 0;
    if (valor < 0 || valor > calcularSubtotal()) {
      alert('Desconto inválido');
      return;
    }
    setDesconto(valor);
    setMostrarDesconto(false);
    buscaRef.current?.focus();
  };

  const abrirPagamento = (forma) => {
    const restante = calcularRestante();
    setFormaPagamentoSelecionada(forma);
    setValorPagamento(restante.toFixed(2));
    setMostrarPagamento(true);
    setTimeout(() => pagamentoRef.current?.select(), 100);
  };

  const adicionarPagamento = () => {
    const valor = parseFloat(valorPagamento);
    if (!valor || valor <= 0) {
      alert('Valor inválido');
      return;
    }
    
    setPagamentos([...pagamentos, {
      formaPagamento: formaPagamentoSelecionada,
      valor: valor
    }]);
    
    setMostrarPagamento(false);
    setValorPagamento('');
    buscaRef.current?.focus();
  };

  const pagarDinheiro = () => abrirPagamento('dinheiro');
  const pagarDebito = () => abrirPagamento('debito');
  const pagarCredito = () => abrirPagamento('credito');
  const pagarPix = () => abrirPagamento('pix');

  const pagarTotalEmDinheiro = () => {
    const total = calcularTotal();
    setPagamentos([{ formaPagamento: 'dinheiro', valor: total }]);
  };

  const removerPagamento = (index) => {
    setPagamentos(pagamentos.filter((_, i) => i !== index));
  };

  const validarVenda = () => {
    if (!caixaAberto) {
      alert('⚠️ Nenhum caixa aberto. Abra um caixa no módulo PDV antes de realizar vendas.');
      return false;
    }
    
    if (!clienteSelecionado) {
      alert('⚠️ Selecione um cliente (F2)');
      return false;
    }
    
    if (carrinho.length === 0) {
      alert('⚠️ Adicione produtos ao carrinho');
      return false;
    }
    
    for (const item of carrinho) {
      if (item.quantidade > item.estoqueDisponivel) {
        alert(`⚠️ Estoque insuficiente para ${item.nome}. Disponível: ${item.estoqueDisponivel}`);
        return false;
      }
    }
    
    if (pagamentos.length === 0) {
      alert('⚠️ Adicione forma de pagamento (F3, F4, F5 ou F6)');
      return false;
    }
    
    const totalPago = calcularTotalPago();
    const total = calcularTotal();
    
    if (totalPago < total) {
      alert(`⚠️ Falta pagar {formatCurrency((total - totalPago)})}`);
      return false;
    }
    
    return true;
  };

  const finalizarVenda = async () => {
    if (!validarVenda()) return;
    
    const troco = calcularTroco();
    if (troco > 0) {
      if (!confirm(`💰 TROCO: {formatCurrency(troco)}\n\n✅ Confirmar venda?`)) {
        return;
      }
    }
    
    try {
      const response = await fetch(`${apiUrl}/api/vendas`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          clienteId: clienteSelecionado.id,
          itens: carrinho.map(item => ({
            produtoId: item.produtoId,
            quantidade: item.quantidade,
            precoUnitario: item.precoUnitario,
            subtotal: item.subtotal
          })),
          pagamentos: pagamentos,
          desconto: desconto,
          observacoes: ''
        }),
      });

      if (response.ok) {
        alert(`✅ VENDA CONCLUÍDA!\n\n${troco > 0 ? `💰 TROCO: {formatCurrency(troco)}` : ''}`);
        limparVenda();
        fetchProdutos();
      } else {
        const data = await response.json();
        alert(`❌ Erro: ${data.error || 'Erro ao criar venda'}`);
      }
    } catch (error) {
      console.error('Erro ao criar venda:', error);
      alert('❌ Erro ao criar venda');
    }
  };

  const limparVenda = () => {
    setCarrinho([]);
    setClienteSelecionado(null);
    setPagamentos([]);
    setDesconto(0);
    setBusca('');
    setProdutosFiltrados([]);
    buscaRef.current?.focus();
  };

  const cancelarOperacao = () => {
    if (mostrarBuscaCliente) {
      setMostrarBuscaCliente(false);
      buscaRef.current?.focus();
    } else if (mostrarDesconto) {
      setMostrarDesconto(false);
      buscaRef.current?.focus();
    } else if (mostrarPagamento) {
      setMostrarPagamento(false);
      buscaRef.current?.focus();
    } else if (carrinho.length > 0 || pagamentos.length > 0) {
      if (confirm('🗑️ Cancelar venda atual?')) {
        limparVenda();
      }
    }
  };

  const clientesFiltrados = clientes.filter(c =>
    c.nome.toLowerCase().includes(buscaCliente.toLowerCase()) ||
    (c.cpf && String(c.cpf).includes(buscaCliente)) ||
    (c.telefone && String(c.telefone).includes(buscaCliente))
  ).slice(0, 8);

  return (
    <div style={{ height: '100vh', display: 'flex', flexDirection: 'column', background: '#f5f7fa' }}>
      {/* Header */}
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '15px 25px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.1)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: 0, fontSize: '26px', fontWeight: '700' }}>
            ⚡ PDV RÁPIDO
          </h1>
          <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: '13px' }}>
            Operador: {usuario.nome} | Caixa: {caixaAberto ? `#${caixaAberto.id}` : 'Fechado'}
          </p>
        </div>
        <div style={{ textAlign: 'right' }}>
          <div style={{ fontSize: '32px', fontWeight: '700', marginBottom: '5px' }}>
            {formatCurrency(calcularTotal())}
          </div>
          <div style={{ fontSize: '13px', opacity: 0.9 }}>
            {carrinho.length} {carrinho.length === 1 ? 'item' : 'itens'}
          </div>
        </div>
      </div>

      {!caixaAberto && (
        <div style={{
          padding: '15px 25px',
          backgroundColor: '#fff3cd',
          borderBottom: '2px solid #ffc107',
          color: '#856404',
          fontWeight: '600'
        }}>
          ⚠️ ATENÇÃO: Nenhum caixa aberto. Abra um caixa no módulo PDV para realizar vendas.
        </div>
      )}

      <div style={{ flex: 1, display: 'flex', overflow: 'hidden' }}>
        {/* Coluna Esquerda - Busca e Produtos */}
        <div style={{ flex: 2, padding: '25px', overflow: 'auto' }}>
          {/* Campo de Busca */}
          <div style={{ marginBottom: '20px' }}>
            <label style={{ display: 'block', fontWeight: '700', fontSize: '14px', marginBottom: '8px', color: '#333' }}>
              🔍 BUSCAR PRODUTO (F1) - Digite código ou nome
            </label>
            <input
              ref={buscaRef}
              type="text"
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter' && produtosFiltrados.length === 1) {
                  adicionarProduto(produtosFiltrados[0]);
                }
              }}
              placeholder="Digite o código de barras ou nome do produto..."
              style={{
                width: '100%',
                padding: '18px',
                fontSize: '18px',
                border: '3px solid #667eea',
                borderRadius: '12px',
                outline: 'none',
                boxShadow: '0 4px 15px rgba(102, 126, 234, 0.2)'
              }}
              autoFocus
            />
          </div>

          {/* Sugestões de Produtos */}
          {produtosFiltrados.length > 0 && (
            <div style={{
              background: 'white',
              border: '2px solid #667eea',
              borderRadius: '12px',
              marginBottom: '20px',
              maxHeight: '300px',
              overflow: 'auto',
              boxShadow: '0 8px 20px rgba(0,0,0,0.1)'
            }}>
              {produtosFiltrados.map(produto => (
                <div
                  key={produto.id}
                  onClick={() => adicionarProduto(produto)}
                  style={{
                    padding: '15px 20px',
                    borderBottom: '1px solid #eee',
                    cursor: 'pointer',
                    transition: 'all 0.2s',
                    display: 'flex',
                    justifyContent: 'space-between',
                    alignItems: 'center'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f0f4ff'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                >
                  <div>
                    <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '5px' }}>
                      {produto.nome}
                    </div>
                    <div style={{ fontSize: '13px', color: '#666' }}>
                      Cód: {produto.codigo || produto.codigoBarras || 'N/A'} | Estoque: {produto.quantidade}
                    </div>
                  </div>
                  <div style={{ fontSize: '20px', fontWeight: '700', color: '#667eea' }}>
                    {formatCurrency(parseFloat(produto.preco))}
                  </div>
                </div>
              ))}
            </div>
          )}

          {/* Carrinho */}
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '20px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.1)'
          }}>
            <h3 style={{ margin: '0 0 15px 0', fontSize: '18px', fontWeight: '700', color: '#333' }}>
              🛒 CARRINHO
            </h3>
            {carrinho.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px', color: '#999' }}>
                Nenhum produto adicionado
              </div>
            ) : (
              <div style={{ maxHeight: '400px', overflow: 'auto' }}>
                {carrinho.map(item => (
                  <div
                    key={item.produtoId}
                    style={{
                      padding: '15px',
                      borderBottom: '1px solid #eee',
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center'
                    }}
                  >
                    <div style={{ flex: 1 }}>
                      <div style={{ fontWeight: '700', fontSize: '15px', marginBottom: '5px' }}>
                        {item.nome}
                      </div>
                      <div style={{ fontSize: '13px', color: '#666' }}>
                        {formatCurrency(item.precoUnitario)} cada
                      </div>
                    </div>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <button
                        onClick={() => alterarQuantidade(item.produtoId, item.quantidade - 1)}
                        style={{
                          width: '35px',
                          height: '35px',
                          borderRadius: '8px',
                          border: '2px solid #ddd',
                          background: 'white',
                          fontSize: '18px',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        -
                      </button>
                      <input
                        type="number"
                        value={item.quantidade}
                        onChange={(e) => alterarQuantidade(item.produtoId, parseInt(e.target.value) || 1)}
                        style={{
                          width: '60px',
                          padding: '8px',
                          textAlign: 'center',
                          fontSize: '16px',
                          fontWeight: '700',
                          border: '2px solid #667eea',
                          borderRadius: '8px'
                        }}
                      />
                      <button
                        onClick={() => alterarQuantidade(item.produtoId, item.quantidade + 1)}
                        style={{
                          width: '35px',
                          height: '35px',
                          borderRadius: '8px',
                          border: '2px solid #667eea',
                          background: '#667eea',
                          color: 'white',
                          fontSize: '18px',
                          fontWeight: '700',
                          cursor: 'pointer'
                        }}
                      >
                        +
                      </button>
                      <div style={{ width: '100px', textAlign: 'right', fontSize: '18px', fontWeight: '700', color: '#667eea' }}>
                        {formatCurrency(item.subtotal)}
                      </div>
                      <button
                        onClick={() => removerItem(item.produtoId)}
                        style={{
                          width: '35px',
                          height: '35px',
                          borderRadius: '8px',
                          border: '2px solid #dc3545',
                          background: '#dc3545',
                          color: 'white',
                          fontSize: '18px',
                          cursor: 'pointer'
                        }}
                      >
                        🗑️
                      </button>
                    </div>
                  </div>
                ))}
              </div>
            )}
          </div>
        </div>

        {/* Coluna Direita - Cliente, Totais e Pagamento */}
        <div style={{
          width: '450px',
          background: 'white',
          borderLeft: '3px solid #e0e0e0',
          padding: '25px',
          display: 'flex',
          flexDirection: 'column',
          overflow: 'auto'
        }}>
          {/* Cliente */}
          <div style={{
            padding: '20px',
            background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
            borderRadius: '12px',
            marginBottom: '20px',
            border: '2px solid #667eea40'
          }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#333' }}>
              👤 CLIENTE (F2)
            </h4>
            {clienteSelecionado ? (
              <div>
                <div style={{ fontSize: '18px', fontWeight: '700', marginBottom: '5px' }}>
                  {clienteSelecionado.nome}
                </div>
                <div style={{ fontSize: '13px', color: '#666', marginBottom: '10px' }}>
                  {clienteSelecionado.telefone || clienteSelecionado.cpf || 'Sem informações'}
                </div>
                <button
                  onClick={() => setClienteSelecionado(null)}
                  style={{
                    padding: '8px 16px',
                    background: '#6c757d',
                    color: 'white',
                    border: 'none',
                    borderRadius: '6px',
                    cursor: 'pointer',
                    fontSize: '13px',
                    fontWeight: '600'
                  }}
                >
                  Trocar Cliente
                </button>
              </div>
            ) : (
              <button
                onClick={abrirBuscaCliente}
                style={{
                  width: '100%',
                  padding: '15px',
                  background: '#667eea',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '16px',
                  fontWeight: '700',
                  boxShadow: '0 4px 10px rgba(102, 126, 234, 0.3)'
                }}
              >
                + Selecionar Cliente
              </button>
            )}
          </div>

          {/* Totais */}
          <div style={{
            padding: '20px',
            background: '#f8f9fa',
            borderRadius: '12px',
            marginBottom: '20px'
          }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px' }}>
              <span>Subtotal:</span>
              <span style={{ fontWeight: '700' }}>{formatCurrency(calcularSubtotal())}</span>
            </div>
            <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '12px', fontSize: '15px' }}>
              <span>Desconto (F9):</span>
              <span style={{ fontWeight: '700', color: '#dc3545' }}>- {formatCurrency(desconto)}</span>
            </div>
            <div style={{
              borderTop: '2px solid #dee2e6',
              paddingTop: '12px',
              display: 'flex',
              justifyContent: 'space-between',
              fontSize: '20px',
              fontWeight: '700',
              color: '#667eea'
            }}>
              <span>TOTAL:</span>
              <span>{formatCurrency(calcularTotal())}</span>
            </div>
          </div>

          {/* Botão Desconto */}
          <button
            onClick={abrirDesconto}
            style={{
              width: '100%',
              padding: '12px',
              background: '#ffc107',
              color: '#000',
              border: 'none',
              borderRadius: '8px',
              cursor: 'pointer',
              fontSize: '14px',
              fontWeight: '700',
              marginBottom: '20px'
            }}
          >
            🏷️ Aplicar Desconto (F9)
          </button>

          {/* Pagamentos */}
          <div style={{ marginBottom: '20px' }}>
            <h4 style={{ margin: '0 0 10px 0', fontSize: '14px', fontWeight: '700', color: '#333' }}>
              💳 FORMAS DE PAGAMENTO
            </h4>
            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '10px', marginBottom: '15px' }}>
              <button
                onClick={pagarDinheiro}
                style={{
                  padding: '15px',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700',
                  boxShadow: '0 4px 10px rgba(40, 167, 69, 0.3)'
                }}
              >
                💵 Dinheiro (F3)
              </button>
              <button
                onClick={pagarDebito}
                style={{
                  padding: '15px',
                  background: '#17a2b8',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700',
                  boxShadow: '0 4px 10px rgba(23, 162, 184, 0.3)'
                }}
              >
                💳 Débito (F4)
              </button>
              <button
                onClick={pagarCredito}
                style={{
                  padding: '15px',
                  background: '#fd7e14',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700',
                  boxShadow: '0 4px 10px rgba(253, 126, 20, 0.3)'
                }}
              >
                💳 Crédito (F5)
              </button>
              <button
                onClick={pagarPix}
                style={{
                  padding: '15px',
                  background: '#6f42c1',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700',
                  boxShadow: '0 4px 10px rgba(111, 66, 193, 0.3)'
                }}
              >
                📱 PIX (F6)
              </button>
            </div>

            {pagamentos.length > 0 && (
              <div style={{ background: '#f8f9fa', borderRadius: '8px', padding: '15px' }}>
                {pagamentos.map((pag, index) => (
                  <div
                    key={index}
                    style={{
                      display: 'flex',
                      justifyContent: 'space-between',
                      alignItems: 'center',
                      marginBottom: '8px',
                      padding: '8px',
                      background: 'white',
                      borderRadius: '6px'
                    }}
                  >
                    <span style={{ fontSize: '14px', fontWeight: '600' }}>
                      {pag.formaPagamento.toUpperCase()}
                    </span>
                    <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
                      <span style={{ fontSize: '16px', fontWeight: '700' }}>
                        {formatCurrency(pag.valor)}
                      </span>
                      <button
                        onClick={() => removerPagamento(index)}
                        style={{
                          padding: '4px 8px',
                          background: '#dc3545',
                          color: 'white',
                          border: 'none',
                          borderRadius: '4px',
                          cursor: 'pointer',
                          fontSize: '12px'
                        }}
                      >
                        ✕
                      </button>
                    </div>
                  </div>
                ))}
                <div style={{
                  borderTop: '2px solid #dee2e6',
                  paddingTop: '10px',
                  marginTop: '10px'
                }}>
                  <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                    <span style={{ fontSize: '14px' }}>Total Pago:</span>
                    <span style={{ fontSize: '16px', fontWeight: '700', color: '#28a745' }}>
                      {formatCurrency(calcularTotalPago())}
                    </span>
                  </div>
                  {calcularRestante() > 0 && (
                    <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '8px' }}>
                      <span style={{ fontSize: '14px', color: '#dc3545' }}>Falta Pagar:</span>
                      <span style={{ fontSize: '16px', fontWeight: '700', color: '#dc3545' }}>
                        {formatCurrency(calcularRestante())}
                      </span>
                    </div>
                  )}
                  {calcularTroco() > 0 && (
                    <div style={{
                      background: '#d4edda',
                      border: '2px solid #28a745',
                      borderRadius: '8px',
                      padding: '12px',
                      textAlign: 'center'
                    }}>
                      <div style={{ fontSize: '12px', color: '#155724', marginBottom: '4px' }}>
                        TROCO
                      </div>
                      <div style={{ fontSize: '24px', fontWeight: '700', color: '#28a745' }}>
                        {formatCurrency(calcularTroco())}
                      </div>
                    </div>
                  )}
                </div>
              </div>
            )}
          </div>

          {/* Botões de Ação */}
          <div style={{ marginTop: 'auto' }}>
            <button
              onClick={finalizarVenda}
              disabled={!caixaAberto}
              style={{
                width: '100%',
                padding: '20px',
                background: caixaAberto ? 'linear-gradient(135deg, #28a745 0%, #20c997 100%)' : '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '12px',
                cursor: caixaAberto ? 'pointer' : 'not-allowed',
                fontSize: '18px',
                fontWeight: '700',
                marginBottom: '10px',
                boxShadow: caixaAberto ? '0 6px 20px rgba(40, 167, 69, 0.4)' : 'none'
              }}
            >
              ✅ FINALIZAR VENDA (F12)
            </button>
            <button
              onClick={cancelarOperacao}
              style={{
                width: '100%',
                padding: '12px',
                background: '#dc3545',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '700'
              }}
            >
              ❌ Cancelar (ESC)
            </button>
          </div>
        </div>
      </div>

      {/* Modal Busca Cliente */}
      {mostrarBuscaCliente && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            width: '600px',
            maxHeight: '80vh',
            overflow: 'auto'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '22px', fontWeight: '700' }}>
              👤 Selecionar Cliente
            </h3>
            <input
              ref={buscaClienteRef}
              type="text"
              value={buscaCliente}
              onChange={(e) => setBuscaCliente(e.target.value)}
              placeholder="Digite nome, CPF ou telefone..."
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '16px',
                border: '2px solid #667eea',
                borderRadius: '8px',
                marginBottom: '20px'
              }}
            />
            <div style={{ maxHeight: '400px', overflow: 'auto' }}>
              {clientesFiltrados.map(cliente => (
                <div
                  key={cliente.id}
                  onClick={() => selecionarCliente(cliente)}
                  style={{
                    padding: '15px',
                    borderBottom: '1px solid #eee',
                    cursor: 'pointer',
                    transition: 'background 0.2s'
                  }}
                  onMouseEnter={(e) => e.currentTarget.style.background = '#f0f4ff'}
                  onMouseLeave={(e) => e.currentTarget.style.background = 'white'}
                >
                  <div style={{ fontWeight: '700', fontSize: '16px', marginBottom: '5px' }}>
                    {cliente.nome}
                  </div>
                  <div style={{ fontSize: '13px', color: '#666' }}>
                    {cliente.telefone || cliente.cpf || 'Sem informações'}
                  </div>
                </div>
              ))}
            </div>
            <button
              onClick={() => {
                setMostrarBuscaCliente(false);
                buscaRef.current?.focus();
              }}
              style={{
                width: '100%',
                marginTop: '20px',
                padding: '12px',
                background: '#6c757d',
                color: 'white',
                border: 'none',
                borderRadius: '8px',
                cursor: 'pointer',
                fontSize: '14px',
                fontWeight: '600'
              }}
            >
              Fechar (ESC)
            </button>
          </div>
        </div>
      )}

      {/* Modal Desconto */}
      {mostrarDesconto && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            width: '400px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '22px', fontWeight: '700' }}>
              🏷️ Aplicar Desconto
            </h3>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Valor do Desconto (R$)
            </label>
            <input
              ref={descontoRef}
              type="number"
              value={valorDesconto}
              onChange={(e) => setValorDesconto(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  aplicarDesconto();
                }
              }}
              step="0.01"
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                border: '2px solid #ffc107',
                borderRadius: '8px',
                marginBottom: '20px'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={aplicarDesconto}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700'
                }}
              >
                ✓ Aplicar
              </button>
              <button
                onClick={() => {
                  setMostrarDesconto(false);
                  buscaRef.current?.focus();
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700'
                }}
              >
                ✕ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}

      {/* Modal Pagamento */}
      {mostrarPagamento && (
        <div style={{
          position: 'fixed',
          top: 0,
          left: 0,
          right: 0,
          bottom: 0,
          background: 'rgba(0,0,0,0.7)',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'center',
          zIndex: 1000
        }}>
          <div style={{
            background: 'white',
            borderRadius: '12px',
            padding: '30px',
            width: '400px'
          }}>
            <h3 style={{ margin: '0 0 20px 0', fontSize: '22px', fontWeight: '700' }}>
              💳 {formaPagamentoSelecionada?.toUpperCase()}
            </h3>
            <div style={{ marginBottom: '20px', padding: '15px', background: '#f8f9fa', borderRadius: '8px' }}>
              <div style={{ fontSize: '14px', color: '#666', marginBottom: '5px' }}>
                Falta Pagar:
              </div>
              <div style={{ fontSize: '24px', fontWeight: '700', color: '#667eea' }}>
                {formatCurrency(calcularRestante())}
              </div>
            </div>
            <label style={{ display: 'block', marginBottom: '8px', fontWeight: '600' }}>
              Valor a Pagar (R$)
            </label>
            <input
              ref={pagamentoRef}
              type="number"
              value={valorPagamento}
              onChange={(e) => setValorPagamento(e.target.value)}
              onKeyDown={(e) => {
                if (e.key === 'Enter') {
                  adicionarPagamento();
                }
              }}
              step="0.01"
              style={{
                width: '100%',
                padding: '15px',
                fontSize: '18px',
                border: '2px solid #667eea',
                borderRadius: '8px',
                marginBottom: '20px'
              }}
            />
            <div style={{ display: 'flex', gap: '10px' }}>
              <button
                onClick={adicionarPagamento}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#28a745',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700'
                }}
              >
                ✓ Adicionar
              </button>
              <button
                onClick={() => {
                  setMostrarPagamento(false);
                  buscaRef.current?.focus();
                }}
                style={{
                  flex: 1,
                  padding: '12px',
                  background: '#6c757d',
                  color: 'white',
                  border: 'none',
                  borderRadius: '8px',
                  cursor: 'pointer',
                  fontSize: '14px',
                  fontWeight: '700'
                }}
              >
                ✕ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
