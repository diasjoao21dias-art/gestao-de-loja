import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function Vendas({ apiUrl, token, usuario, onNavigate, filtroInicial }) {
  const [vendas, setVendas] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarDetalhes, setMostrarDetalhes] = useState(false);
  const [mostrarModalNovoCliente, setMostrarModalNovoCliente] = useState(false);
  const [vendaSelecionada, setVendaSelecionada] = useState(null);
  const [clientes, setClientes] = useState([]);
  const [produtos, setProdutos] = useState([]);
  const [caixaAberto, setCaixaAberto] = useState(null);
  const [filtros, setFiltros] = useState({
    dataInicio: '',
    dataFim: '',
    clienteId: filtroInicial?.clienteId || '',
    busca: filtroInicial?.clienteNome || ''
  });
  const [totalizadores, setTotalizadores] = useState({
    totalDia: 0,
    totalMes: 0,
    quantidadeDia: 0,
    quantidadeMes: 0
  });
  const [novaVenda, setNovaVenda] = useState({
    clienteId: '',
    itens: [],
    pagamentos: [],
    desconto: 0,
    observacoes: ''
  });
  const [novoCliente, setNovoCliente] = useState({
    nome: '',
    cpf: '',
    telefone: '',
    email: ''
  });

  useEffect(() => {
    fetchVendas();
    fetchClientes();
    fetchProdutos();
    verificarCaixaAberto();
  }, []);

  useEffect(() => {
    if (filtroInicial) {
      setFiltros({
        dataInicio: '',
        dataFim: '',
        clienteId: filtroInicial.clienteId || '',
        busca: filtroInicial.clienteNome || ''
      });
    }
  }, [filtroInicial]);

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

  useEffect(() => {
    calcularTotalizadores();
  }, [vendas]);

  const fetchVendas = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/vendas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setVendas(data);
      }
    } catch (error) {
      console.error('Erro ao buscar vendas:', error);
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

  const salvarClienteRapido = async () => {
    if (!novoCliente.nome || !novoCliente.telefone) {
      alert('Preencha pelo menos Nome e Telefone');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/clientes`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(novoCliente),
      });

      if (response.ok) {
        const clienteCriado = await response.json();
        alert('✅ Cliente cadastrado com sucesso!');
        setMostrarModalNovoCliente(false);
        setNovoCliente({ nome: '', cpf: '', telefone: '', email: '' });
        await fetchClientes();
        setNovaVenda({ ...novaVenda, clienteId: clienteCriado.id });
      } else {
        const data = await response.json();
        alert(`Erro: ${data.error || 'Erro ao cadastrar cliente'}`);
      }
    } catch (error) {
      console.error('Erro ao cadastrar cliente:', error);
      alert('Erro ao cadastrar cliente');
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

  const calcularTotalizadores = () => {
    const hoje = new Date();
    hoje.setHours(0, 0, 0, 0);
    
    const inicioMes = new Date(hoje.getFullYear(), hoje.getMonth(), 1);
    
    let totalDia = 0;
    let quantidadeDia = 0;
    let totalMes = 0;
    let quantidadeMes = 0;

    vendas.forEach(venda => {
      const dataVenda = new Date(venda.criadoEm);
      dataVenda.setHours(0, 0, 0, 0);
      
      const valor = parseFloat(venda.valorFinal);
      
      if (dataVenda.getTime() === hoje.getTime()) {
        totalDia += valor;
        quantidadeDia++;
      }
      
      if (dataVenda >= inicioMes) {
        totalMes += valor;
        quantidadeMes++;
      }
    });

    setTotalizadores({ totalDia, totalMes, quantidadeDia, quantidadeMes });
  };

  const adicionarItem = () => {
    setNovaVenda({
      ...novaVenda,
      itens: [...novaVenda.itens, { produtoId: '', quantidade: 1, precoUnitario: 0, subtotal: 0 }]
    });
  };

  const removerItem = (index) => {
    const novosItens = novaVenda.itens.filter((_, i) => i !== index);
    setNovaVenda({ ...novaVenda, itens: novosItens });
  };

  const atualizarItem = (index, campo, valor) => {
    const novosItens = [...novaVenda.itens];
    novosItens[index][campo] = valor;

    if (campo === 'produtoId') {
      const produto = produtos.find(p => p.id === parseInt(valor));
      if (produto) {
        novosItens[index].precoUnitario = parseFloat(produto.preco);
        novosItens[index].subtotal = novosItens[index].quantidade * parseFloat(produto.preco);
      }
    }

    if (campo === 'quantidade' || campo === 'precoUnitario') {
      novosItens[index].subtotal = parseFloat(novosItens[index].quantidade) * parseFloat(novosItens[index].precoUnitario);
    }

    setNovaVenda({ ...novaVenda, itens: novosItens });
  };

  const adicionarPagamento = () => {
    const totalRestante = calcularTotalRestante();
    setNovaVenda({
      ...novaVenda,
      pagamentos: [...novaVenda.pagamentos, { formaPagamento: 'dinheiro', valor: totalRestante }]
    });
  };

  const removerPagamento = (index) => {
    const novosPagamentos = novaVenda.pagamentos.filter((_, i) => i !== index);
    setNovaVenda({ ...novaVenda, pagamentos: novosPagamentos });
  };

  const atualizarPagamento = (index, campo, valor) => {
    const novosPag = [...novaVenda.pagamentos];
    novosPag[index][campo] = valor;
    setNovaVenda({ ...novaVenda, pagamentos: novosPag });
  };

  const calcularSubtotal = () => {
    return novaVenda.itens.reduce((acc, item) => acc + (parseFloat(item.subtotal) || 0), 0);
  };

  const calcularTotal = () => {
    return calcularSubtotal() - (parseFloat(novaVenda.desconto) || 0);
  };

  const calcularTotalPago = () => {
    return novaVenda.pagamentos.reduce((acc, pag) => acc + (parseFloat(pag.valor) || 0), 0);
  };

  const calcularTotalRestante = () => {
    return Math.max(0, calcularTotal() - calcularTotalPago());
  };

  const calcularTroco = () => {
    return Math.max(0, calcularTotalPago() - calcularTotal());
  };

  const validarVenda = () => {
    if (!novaVenda.clienteId) {
      alert('Selecione um cliente');
      return false;
    }

    if (novaVenda.itens.length === 0) {
      alert('Adicione pelo menos um item à venda');
      return false;
    }

    for (let i = 0; i < novaVenda.itens.length; i++) {
      const item = novaVenda.itens[i];
      if (!item.produtoId) {
        alert(`Selecione um produto no item ${i + 1}`);
        return false;
      }
      if (item.quantidade <= 0) {
        alert(`Quantidade inválida no item ${i + 1}`);
        return false;
      }
      
      const produto = produtos.find(p => p.id === parseInt(item.produtoId));
      if (produto && produto.quantidade < item.quantidade) {
        alert(`Estoque insuficiente para ${produto.nome}. Disponível: ${produto.quantidade}`);
        return false;
      }
    }

    if (novaVenda.pagamentos.length === 0) {
      alert('Adicione pelo menos uma forma de pagamento');
      return false;
    }

    const totalPago = calcularTotalPago();
    const total = calcularTotal();

    if (totalPago < total) {
      alert(`Valor pago ({formatCurrency(totalPago)}) é menor que o total ({formatCurrency(total)})`);
      return false;
    }

    return true;
  };

  const salvarVenda = async () => {
    if (!validarVenda()) return;

    const troco = calcularTroco();
    if (troco > 0) {
      if (!confirm(`Troco de {formatCurrency(troco)}. Confirmar venda?`)) {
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
        body: JSON.stringify(novaVenda),
      });

      if (response.ok) {
        alert('Venda criada com sucesso!');
        setMostrarModal(false);
        setNovaVenda({
          clienteId: '',
          itens: [],
          pagamentos: [],
          desconto: 0,
          observacoes: ''
        });
        fetchVendas();
        fetchProdutos();
      } else {
        const data = await response.json();
        alert(`Erro: ${data.error || 'Erro ao criar venda'}`);
      }
    } catch (error) {
      console.error('Erro ao criar venda:', error);
      alert('Erro ao criar venda');
    }
  };

  const visualizarDetalhes = async (vendaId) => {
    try {
      const response = await fetch(`${apiUrl}/api/vendas/${vendaId}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setVendaSelecionada(data);
        setMostrarDetalhes(true);
      }
    } catch (error) {
      console.error('Erro ao buscar detalhes:', error);
    }
  };

  const emitirNFe = async (vendaId) => {
    if (!confirm('Deseja emitir NF-e para esta venda?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/notas-fiscais/emitir-nfe`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ vendaId }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`NF-e enviada para processamento! Status: ${data.focusResponse.status || 'processando'}`);
        fetchVendas();
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao emitir NF-e:', error);
      alert('Erro ao emitir NF-e');
    }
  };

  const vendasFiltradas = vendas.filter(venda => {
    if (filtros.clienteId && venda.clienteId !== parseInt(filtros.clienteId)) return false;
    if (filtros.dataInicio && new Date(venda.criadoEm) < new Date(filtros.dataInicio)) return false;
    if (filtros.dataFim && new Date(venda.criadoEm) > new Date(filtros.dataFim + 'T23:59:59')) return false;
    if (filtros.busca && !venda.clienteNome.toLowerCase().includes(filtros.busca.toLowerCase())) return false;
    return true;
  });

  const getEstoqueDisponivel = (produtoId) => {
    const produto = produtos.find(p => p.id === parseInt(produtoId));
    return produto ? produto.quantidade : 0;
  };

  const abrirModalNovaVenda = () => {
    if (!caixaAberto) {
      alert('⚠️ Você precisa abrir um caixa antes de realizar vendas. Acesse o módulo PDV para abrir um caixa.');
      return;
    }
    setMostrarModal(true);
  };

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '32px' }}>💰</span>
          Gestão de Vendas
        </h1>
        <button 
          className="btn btn-primary" 
          onClick={abrirModalNovaVenda}
          style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            padding: '12px 24px',
            fontSize: '15px',
            fontWeight: '600',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
          }}
        >
          ✨ + Nova Venda
        </button>
      </div>

      {!caixaAberto && (
        <div style={{ 
          padding: '15px', 
          marginBottom: '20px', 
          backgroundColor: '#fff3cd', 
          border: '1px solid #ffc107', 
          borderRadius: '8px',
          color: '#856404'
        }}>
          <strong>⚠️ Atenção:</strong> Você não possui um caixa aberto. Para realizar vendas, é necessário abrir um caixa no módulo PDV.
        </div>
      )}

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '15px', marginBottom: '20px' }}>
        <div className="card" style={{ 
          padding: '20px', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)',
          border: '2px solid #667eea40',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(102, 126, 234, 0.1)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>📊</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#667eea', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Vendas Hoje</h3>
          <p style={{ margin: '0', fontSize: '32px', fontWeight: 'bold', color: '#667eea' }}>
            {totalizadores.quantidadeDia}
          </p>
          <p style={{ margin: '8px 0 0 0', fontSize: '16px', color: '#2c3e50', fontWeight: '700' }}>
            {formatCurrency(totalizadores.totalDia)}
          </p>
        </div>
        <div className="card" style={{ 
          padding: '20px', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #4CAF5015 0%, #8BC34A15 100%)',
          border: '2px solid #4CAF5040',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(76, 175, 80, 0.1)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>💰</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#4CAF50', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Vendas do Mês</h3>
          <p style={{ margin: '0', fontSize: '32px', fontWeight: 'bold', color: '#4CAF50' }}>
            {totalizadores.quantidadeMes}
          </p>
          <p style={{ margin: '8px 0 0 0', fontSize: '16px', color: '#2c3e50', fontWeight: '700' }}>
            {formatCurrency(totalizadores.totalMes)}
          </p>
        </div>
        <div className="card" style={{ 
          padding: '20px', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #FF980015 0%, #FF572215 100%)',
          border: '2px solid #FF980040',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(255, 152, 0, 0.1)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>🎯</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#FF9800', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Ticket Médio Dia</h3>
          <p style={{ margin: '0', fontSize: '32px', fontWeight: 'bold', color: '#FF9800' }}>
            R$ {totalizadores.quantidadeDia > 0 ? (totalizadores.totalDia / totalizadores.quantidadeDia).toFixed(2) : '0.00'}
          </p>
        </div>
        <div className="card" style={{ 
          padding: '20px', 
          textAlign: 'center',
          background: 'linear-gradient(135deg, #9C27B015 0%, #E91E6315 100%)',
          border: '2px solid #9C27B040',
          borderRadius: '12px',
          boxShadow: '0 4px 15px rgba(156, 39, 176, 0.1)',
          transition: 'transform 0.2s',
          cursor: 'pointer'
        }}>
          <div style={{ fontSize: '28px', marginBottom: '8px' }}>🏆</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#9C27B0', fontWeight: '700', textTransform: 'uppercase', letterSpacing: '0.5px' }}>Total de Vendas</h3>
          <p style={{ margin: '0', fontSize: '32px', fontWeight: 'bold', color: '#9C27B0' }}>
            {vendas.length}
          </p>
        </div>
      </div>

      <div className="card" style={{ marginBottom: '20px', padding: '15px' }}>
        <h3 style={{ marginTop: '0' }}>🔍 Filtros</h3>
        <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '10px' }}>
          <div className="form-group">
            <label>Data Início</label>
            <input
              type="date"
              value={filtros.dataInicio}
              onChange={(e) => setFiltros({ ...filtros, dataInicio: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Data Fim</label>
            <input
              type="date"
              value={filtros.dataFim}
              onChange={(e) => setFiltros({ ...filtros, dataFim: e.target.value })}
            />
          </div>
          <div className="form-group">
            <label>Cliente</label>
            <select
              value={filtros.clienteId}
              onChange={(e) => setFiltros({ ...filtros, clienteId: e.target.value })}
            >
              <option value="">Todos</option>
              {clientes.map((cliente) => (
                <option key={cliente.id} value={cliente.id}>{cliente.nome}</option>
              ))}
            </select>
          </div>
          <div className="form-group">
            <label>Buscar Cliente</label>
            <input
              type="text"
              placeholder="Nome do cliente..."
              value={filtros.busca}
              onChange={(e) => setFiltros({ ...filtros, busca: e.target.value })}
            />
          </div>
        </div>
        <button 
          className="btn btn-secondary" 
          style={{ marginTop: '10px' }}
          onClick={() => setFiltros({ dataInicio: '', dataFim: '', clienteId: '', busca: '' })}
        >
          Limpar Filtros
        </button>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Vendedor</th>
              <th>Total</th>
              <th>Data</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {vendasFiltradas.length === 0 ? (
              <tr>
                <td colSpan="7" style={{ textAlign: 'center', padding: '20px' }}>
                  Nenhuma venda encontrada
                </td>
              </tr>
            ) : (
              vendasFiltradas.map((venda) => (
                <tr key={venda.id}>
                  <td>#{venda.id}</td>
                  <td>{venda.clienteNome}</td>
                  <td>{venda.usuarioNome}</td>
                  <td style={{ fontWeight: 'bold' }}>{formatCurrency(parseFloat(venda.valorFinal))}</td>
                  <td>{new Date(venda.criadoEm).toLocaleDateString('pt-BR')} {new Date(venda.criadoEm).toLocaleTimeString('pt-BR', { hour: '2-digit', minute: '2-digit' })}</td>
                  <td>
                    <span style={{
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px',
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '600',
                      color: '#4CAF50',
                      backgroundColor: '#E8F5E9',
                      border: '1px solid #4CAF5040'
                    }}>
                      ✅ {venda.status.toUpperCase()}
                    </span>
                  </td>
                  <td>
                    <button
                      onClick={() => visualizarDetalhes(venda.id)}
                      className="btn btn-sm btn-secondary"
                      style={{ padding: '5px 10px', fontSize: '14px', marginRight: '5px' }}
                    >
                      👁️ Ver
                    </button>
                    <button
                      onClick={() => emitirNFe(venda.id)}
                      className="btn btn-sm btn-primary"
                      style={{ padding: '5px 10px', fontSize: '14px' }}
                    >
                      📄 NF-e
                    </button>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '1100px', maxHeight: '90vh', overflowY: 'auto' }}>
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px', borderRadius: '8px 8px 0 0' }}>
              <h2 style={{ margin: 0, fontSize: '28px', fontWeight: '600' }}>🛒 Nova Venda</h2>
              <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: '14px' }}>Preencha os dados abaixo para registrar a venda</p>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ background: 'linear-gradient(135deg, #667eea15 0%, #764ba215 100%)', border: '2px solid #667eea40', borderRadius: '10px', padding: '20px', marginBottom: '25px' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '15px' }}>
                  <div style={{ fontSize: '32px', marginRight: '15px' }}>👤</div>
                  <div style={{ flex: 1 }}>
                    <label style={{ display: 'block', fontWeight: '600', fontSize: '16px', color: '#333', marginBottom: '8px' }}>
                      Cliente *
                    </label>
                    <div style={{ display: 'flex', gap: '10px' }}>
                      <select
                        value={novaVenda.clienteId}
                        onChange={(e) => setNovaVenda({ ...novaVenda, clienteId: e.target.value })}
                        style={{ flex: 1, padding: '12px', fontSize: '15px', border: '2px solid #ddd', borderRadius: '8px' }}
                      >
                        <option value="">Selecione um cliente</option>
                        {clientes.map((cliente) => (
                          <option key={cliente.id} value={cliente.id}>
                            {cliente.nome} {cliente.telefone && `- ${cliente.telefone}`}
                          </option>
                        ))}
                      </select>
                      <button
                        type="button"
                        onClick={() => setMostrarModalNovoCliente(true)}
                        style={{ 
                          padding: '12px 20px', 
                          fontSize: '14px', 
                          fontWeight: '600',
                          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                          color: 'white',
                          border: 'none',
                          borderRadius: '8px',
                          cursor: 'pointer',
                          whiteSpace: 'nowrap',
                          boxShadow: '0 2px 8px rgba(67, 233, 123, 0.3)'
                        }}
                      >
                        ➕ Novo Cliente
                      </button>
                    </div>
                  </div>
                </div>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #f093fb15 0%, #f5576c15 100%)', border: '2px solid #f093fb40', borderRadius: '12px', padding: '20px', marginBottom: '25px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ fontSize: '32px', marginRight: '12px' }}>📦</div>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#333' }}>Itens da Venda</h3>
                  </div>
                  {novaVenda.itens.length > 0 && (
                    <div style={{ background: '#f093fb', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: '600' }}>
                      {novaVenda.itens.length} {novaVenda.itens.length === 1 ? 'item' : 'itens'}
                    </div>
                  )}
                </div>
                
                {novaVenda.itens.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: '#34495e', fontWeight: '600', fontSize: '15px' }}>
                    Nenhum item adicionado. Clique no botão abaixo para adicionar produtos.
                  </div>
                ) : (
                  <div style={{ marginBottom: '15px' }}>
                    {novaVenda.itens.map((item, index) => (
                      <div key={index} style={{ background: 'white', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '15px', marginBottom: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Produto *</label>
                            <select
                              value={item.produtoId}
                              onChange={(e) => atualizarItem(index, 'produtoId', e.target.value)}
                              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px' }}
                            >
                              <option value="">Selecione</option>
                              {produtos.map((p) => (
                                <option key={p.id} value={p.id}>
                                  {p.nome} - {formatCurrency(parseFloat(p.preco))} (Est: {p.quantidade})
                                </option>
                              ))}
                            </select>
                            {item.produtoId && (
                              <small style={{ color: getEstoqueDisponivel(item.produtoId) > 5 ? '#4CAF50' : '#f44336', fontSize: '14px', fontWeight: '500', marginTop: '4px', display: 'block' }}>
                                ✓ Estoque: {getEstoqueDisponivel(item.produtoId)} unidades
                              </small>
                            )}
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Qtd *</label>
                            <input
                              type="number"
                              min="1"
                              value={item.quantidade}
                              onChange={(e) => atualizarItem(index, 'quantidade', parseInt(e.target.value) || 1)}
                              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px' }}
                            />
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Preço Unit.</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={item.precoUnitario}
                              onChange={(e) => atualizarItem(index, 'precoUnitario', parseFloat(e.target.value) || 0)}
                              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px' }}
                            />
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Subtotal</label>
                            <input
                              type="text"
                              value={`{formatCurrency((item.subtotal || 0)})}`}
                              disabled
                              style={{ width: '100%', padding: '10px', fontSize: '14px', backgroundColor: '#f0f7ff', fontWeight: '600', border: '1px solid #ddd', borderRadius: '6px', color: '#2196F3' }}
                            />
                          </div>
                          <button
                            onClick={() => removerItem(index)}
                            className="btn btn-danger"
                            style={{ padding: '10px 14px', borderRadius: '6px', fontSize: '16px' }}
                            title="Remover item"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <button className="btn btn-success" onClick={adicionarItem} style={{ width: '100%', padding: '14px', fontSize: '15px', fontWeight: '600', borderRadius: '8px', background: 'linear-gradient(135deg, #4CAF50 0%, #45a049 100%)' }}>
                  + Adicionar Item
                </button>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #4facfe15 0%, #00f2fe15 100%)', border: '2px solid #4facfe40', borderRadius: '12px', padding: '20px', marginBottom: '25px' }}>
                <div style={{ display: 'flex', alignItems: 'center', justifyContent: 'space-between', marginBottom: '15px' }}>
                  <div style={{ display: 'flex', alignItems: 'center' }}>
                    <div style={{ fontSize: '32px', marginRight: '12px' }}>💳</div>
                    <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#333' }}>Formas de Pagamento</h3>
                  </div>
                  {novaVenda.pagamentos.length > 0 && (
                    <div style={{ background: '#4facfe', color: 'white', padding: '6px 14px', borderRadius: '20px', fontSize: '14px', fontWeight: '600' }}>
                      {novaVenda.pagamentos.length} {novaVenda.pagamentos.length === 1 ? 'forma' : 'formas'}
                    </div>
                  )}
                </div>
                
                {novaVenda.pagamentos.length === 0 ? (
                  <div style={{ textAlign: 'center', padding: '30px', color: '#34495e', fontWeight: '600', fontSize: '15px' }}>
                    Nenhuma forma de pagamento adicionada. Adicione como o cliente irá pagar.
                  </div>
                ) : (
                  <div style={{ marginBottom: '15px' }}>
                    {novaVenda.pagamentos.map((pag, index) => (
                      <div key={index} style={{ background: 'white', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '15px', marginBottom: '12px', boxShadow: '0 2px 4px rgba(0,0,0,0.05)' }}>
                        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr auto', gap: '12px', alignItems: 'end' }}>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Forma de Pagamento *</label>
                            <select
                              value={pag.formaPagamento}
                              onChange={(e) => atualizarPagamento(index, 'formaPagamento', e.target.value)}
                              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px' }}
                            >
                              <option value="dinheiro">💵 Dinheiro</option>
                              <option value="pix">📱 PIX</option>
                              <option value="cartao_credito">💳 Cartão de Crédito</option>
                              <option value="cartao_debito">💳 Cartão de Débito</option>
                              <option value="boleto">📄 Boleto</option>
                              <option value="troca">🔄 Produto em Troca</option>
                            </select>
                          </div>
                          <div className="form-group" style={{ margin: 0 }}>
                            <label style={{ fontWeight: '600', fontSize: '13px', color: '#555' }}>Valor *</label>
                            <input
                              type="number"
                              step="0.01"
                              min="0"
                              value={pag.valor}
                              onChange={(e) => atualizarPagamento(index, 'valor', parseFloat(e.target.value) || 0)}
                              style={{ width: '100%', padding: '10px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px' }}
                            />
                          </div>
                          <button
                            onClick={() => removerPagamento(index)}
                            className="btn btn-danger"
                            style={{ padding: '10px 14px', borderRadius: '6px', fontSize: '16px' }}
                            title="Remover pagamento"
                          >
                            🗑️
                          </button>
                        </div>
                      </div>
                    ))}
                  </div>
                )}
                <button className="btn btn-success" onClick={adicionarPagamento} style={{ width: '100%', padding: '14px', fontSize: '15px', fontWeight: '600', borderRadius: '8px', background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)' }}>
                  + Adicionar Forma de Pagamento
                </button>
              </div>

              <div style={{ background: 'linear-gradient(135deg, #43e97b15 0%, #38f9d715 100%)', border: '2px solid #43e97b60', borderRadius: '12px', padding: '20px', marginBottom: '25px' }}>
                <div style={{ display: 'flex', alignItems: 'center', marginBottom: '20px' }}>
                  <div style={{ fontSize: '32px', marginRight: '12px' }}>💰</div>
                  <h3 style={{ margin: 0, fontSize: '20px', fontWeight: '600', color: '#333' }}>Resumo Financeiro</h3>
                </div>
                
                <div style={{ background: 'white', borderRadius: '8px', padding: '20px', marginBottom: '15px' }}>
                  <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '25px' }}>
                    <div>
                      <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f0f0f0' }}>
                        <span style={{ color: '#2c3e50', fontWeight: '700', fontSize: '14px' }}>Subtotal</span>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: '#333', marginTop: '5px' }}>
                          {formatCurrency(calcularSubtotal())}
                        </div>
                      </div>
                      <div style={{ marginBottom: '15px' }}>
                        <label style={{ display: 'block', color: '#2c3e50', fontWeight: '700', fontSize: '14px', marginBottom: '8px' }}>Desconto (R$)</label>
                        <input
                          type="number"
                          step="0.01"
                          min="0"
                          value={novaVenda.desconto}
                          onChange={(e) => setNovaVenda({ ...novaVenda, desconto: parseFloat(e.target.value) || 0 })}
                          style={{ width: '100%', padding: '12px', fontSize: '16px', border: '2px solid #ddd', borderRadius: '8px' }}
                        />
                      </div>
                    </div>
                    <div>
                      <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f0f0f0' }}>
                        <span style={{ color: '#2c3e50', fontWeight: '700', fontSize: '14px' }}>Total Pago</span>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: calcularTotalPago() >= calcularTotal() ? '#4CAF50' : '#f44336', marginTop: '5px' }}>
                          {formatCurrency(calcularTotalPago())}
                        </div>
                      </div>
                      <div style={{ marginBottom: '15px', paddingBottom: '15px', borderBottom: '1px solid #f0f0f0' }}>
                        <span style={{ color: '#2c3e50', fontWeight: '700', fontSize: '14px' }}>Restante</span>
                        <div style={{ fontSize: '24px', fontWeight: '700', color: calcularTotalRestante() > 0 ? '#f44336' : '#4CAF50', marginTop: '5px' }}>
                          {formatCurrency(calcularTotalRestante())}
                        </div>
                      </div>
                    </div>
                  </div>
                </div>

                <div style={{ display: 'flex', gap: '15px' }}>
                  <div style={{ flex: 1, padding: '20px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', borderRadius: '10px', textAlign: 'center', boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)' }}>
                    <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '500', marginBottom: '5px' }}>TOTAL DA VENDA</div>
                    <div style={{ fontSize: '32px', fontWeight: '700' }}>{formatCurrency(calcularTotal())}</div>
                  </div>
                  {calcularTroco() > 0 && (
                    <div style={{ flex: 1, padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white', borderRadius: '10px', textAlign: 'center', boxShadow: '0 4px 15px rgba(240, 147, 251, 0.4)' }}>
                      <div style={{ fontSize: '14px', opacity: 0.9, fontWeight: '500', marginBottom: '5px' }}>TROCO</div>
                      <div style={{ fontSize: '32px', fontWeight: '700' }}>{formatCurrency(calcularTroco())}</div>
                    </div>
                  )}
                </div>
              </div>

              <div style={{ background: '#fafafa', border: '1px solid #e0e0e0', borderRadius: '8px', padding: '15px', marginBottom: '20px' }}>
                <label style={{ display: 'block', fontWeight: '600', fontSize: '14px', color: '#555', marginBottom: '8px' }}>📝 Observações</label>
                <textarea
                  value={novaVenda.observacoes}
                  onChange={(e) => setNovaVenda({ ...novaVenda, observacoes: e.target.value })}
                  rows="3"
                  placeholder="Informações adicionais sobre a venda..."
                  style={{ width: '100%', padding: '12px', fontSize: '14px', border: '1px solid #ddd', borderRadius: '6px', resize: 'vertical' }}
                />
              </div>

              <div style={{ display: 'flex', gap: '15px', justifyContent: 'flex-end', paddingTop: '15px', borderTop: '2px solid #f0f0f0' }}>
                <button 
                  className="btn btn-danger" 
                  onClick={() => setMostrarModal(false)}
                  style={{ padding: '14px 30px', fontSize: '15px', fontWeight: '600', borderRadius: '8px', minWidth: '150px' }}
                >
                  ✖️ Cancelar
                </button>
                <button 
                  className="btn btn-success" 
                  onClick={salvarVenda}
                  disabled={calcularTotalRestante() > 0}
                  style={{ 
                    padding: '14px 30px', 
                    fontSize: '16px', 
                    fontWeight: '700', 
                    borderRadius: '8px',
                    minWidth: '200px',
                    background: calcularTotalRestante() > 0 ? '#ccc' : 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                    boxShadow: calcularTotalRestante() > 0 ? 'none' : '0 4px 15px rgba(67, 233, 123, 0.4)',
                    cursor: calcularTotalRestante() > 0 ? 'not-allowed' : 'pointer',
                    border: 'none'
                  }}
                >
                  {calcularTotalRestante() > 0 ? '⚠️ Pagamento Incompleto' : '✓ Finalizar Venda'}
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {mostrarDetalhes && vendaSelecionada && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '700px' }}>
            <div className="modal-header">
              <h2>Detalhes da Venda #{vendaSelecionada.id}</h2>
            </div>

            <div style={{ marginBottom: '20px' }}>
              <p><strong>Cliente:</strong> {vendaSelecionada.clienteNome}</p>
              <p><strong>Vendedor:</strong> {vendaSelecionada.usuarioNome}</p>
              <p><strong>Data:</strong> {new Date(vendaSelecionada.criadoEm).toLocaleString('pt-BR')}</p>
              <p><strong>Status:</strong> <span className="badge badge-success">{vendaSelecionada.status}</span></p>
            </div>

            <h3>Itens</h3>
            <table className="table" style={{ marginBottom: '20px' }}>
              <thead>
                <tr>
                  <th>Produto</th>
                  <th>Qtd</th>
                  <th>Preço Unit.</th>
                  <th>Subtotal</th>
                </tr>
              </thead>
              <tbody>
                {vendaSelecionada.itens && vendaSelecionada.itens.map((item, index) => (
                  <tr key={index}>
                    <td>{item.produtoNome}</td>
                    <td>{item.quantidade}</td>
                    <td>{formatCurrency(parseFloat(item.precoUnitario))}</td>
                    <td>{formatCurrency(parseFloat(item.subtotal))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <h3>Pagamentos</h3>
            <table className="table" style={{ marginBottom: '20px' }}>
              <thead>
                <tr>
                  <th>Forma de Pagamento</th>
                  <th>Valor</th>
                </tr>
              </thead>
              <tbody>
                {vendaSelecionada.pagamentos && vendaSelecionada.pagamentos.map((pag, index) => (
                  <tr key={index}>
                    <td style={{ textTransform: 'capitalize' }}>{pag.formaPagamento.replace('_', ' ')}</td>
                    <td>{formatCurrency(parseFloat(pag.valor))}</td>
                  </tr>
                ))}
              </tbody>
            </table>

            <div style={{ backgroundColor: '#f0f8ff', padding: '15px', borderRadius: '5px' }}>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Subtotal:</span>
                <strong>{formatCurrency(parseFloat(vendaSelecionada.total))}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', marginBottom: '5px' }}>
                <span>Desconto:</span>
                <strong>- {formatCurrency(parseFloat(vendaSelecionada.desconto || 0))}</strong>
              </div>
              <div style={{ display: 'flex', justifyContent: 'space-between', fontSize: '20px', paddingTop: '10px', borderTop: '2px solid #2196F3' }}>
                <span><strong>TOTAL:</strong></span>
                <strong style={{ color: '#4CAF50' }}>{formatCurrency(parseFloat(vendaSelecionada.valorFinal))}</strong>
              </div>
            </div>

            {vendaSelecionada.observacoes && (
              <div style={{ marginTop: '20px' }}>
                <strong>Observações:</strong>
                <p style={{ padding: '10px', backgroundColor: '#f9f9f9', borderRadius: '5px' }}>
                  {vendaSelecionada.observacoes}
                </p>
              </div>
            )}

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setMostrarDetalhes(false)}>
                Fechar
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalNovoCliente && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white', padding: '20px' }}>
              <h2 style={{ margin: 0 }}>➕ Cadastro Rápido de Cliente</h2>
              <p style={{ margin: '5px 0 0 0', opacity: 0.9, fontSize: '14px' }}>Preencha os dados básicos do cliente</p>
            </div>

            <div style={{ padding: '20px' }}>
              <div className="form-group">
                <label>Nome Completo *</label>
                <input
                  type="text"
                  placeholder="Digite o nome completo"
                  value={novoCliente.nome}
                  onChange={(e) => setNovoCliente({ ...novoCliente, nome: e.target.value })}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', border: '2px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div className="form-group">
                <label>Telefone *</label>
                <input
                  type="text"
                  placeholder="(00) 00000-0000"
                  value={novoCliente.telefone}
                  onChange={(e) => setNovoCliente({ ...novoCliente, telefone: e.target.value })}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', border: '2px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div className="form-group">
                <label>CPF</label>
                <input
                  type="text"
                  placeholder="000.000.000-00"
                  value={novoCliente.cpf}
                  onChange={(e) => setNovoCliente({ ...novoCliente, cpf: e.target.value })}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', border: '2px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div className="form-group">
                <label>E-mail</label>
                <input
                  type="email"
                  placeholder="cliente@email.com"
                  value={novoCliente.email}
                  onChange={(e) => setNovoCliente({ ...novoCliente, email: e.target.value })}
                  style={{ width: '100%', padding: '12px', fontSize: '15px', border: '2px solid #ddd', borderRadius: '8px' }}
                />
              </div>

              <div style={{ 
                background: 'linear-gradient(135deg, #FFF3E0 0%, #FFE0B2 100%)', 
                border: '2px solid #FF9800', 
                borderRadius: '8px', 
                padding: '15px',
                marginTop: '20px'
              }}>
                <p style={{ margin: 0, fontSize: '14px', color: '#E65100' }}>
                  <strong>💡 Dica:</strong> Após salvar, o cliente será selecionado automaticamente na venda.
                </p>
              </div>
            </div>

            <div className="modal-footer">
              <button 
                className="btn btn-secondary" 
                onClick={() => {
                  setMostrarModalNovoCliente(false);
                  setNovoCliente({ nome: '', cpf: '', telefone: '', email: '' });
                }}
              >
                Cancelar
              </button>
              <button 
                className="btn btn-success" 
                onClick={salvarClienteRapido}
                style={{ 
                  background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                  border: 'none',
                  boxShadow: '0 2px 8px rgba(67, 233, 123, 0.3)'
                }}
              >
                ✅ Salvar e Selecionar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
