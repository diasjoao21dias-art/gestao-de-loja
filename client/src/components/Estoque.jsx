import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function Estoque({ apiUrl, token, filtroInicial, onNavigate }) {
  const [abaAtiva, setAbaAtiva] = useState('produtos');
  const [produtos, setProdutos] = useState([]);
  const [categorias, setCategorias] = useState([]);
  const [marcas, setMarcas] = useState([]);
  const [camposPersonalizados, setCamposPersonalizados] = useState([]);
  const [valoresCamposPersonalizados, setValoresCamposPersonalizados] = useState({});
  const [movimentacoes, setMovimentacoes] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [mostrarModalEditar, setMostrarModalEditar] = useState(false);
  const [produtoEditando, setProdutoEditando] = useState(null);
  const [filtroEstoque, setFiltroEstoque] = useState(filtroInicial || 'todos');
  const [novoProduto, setNovoProduto] = useState({
    nome: '',
    codigo: '',
    categoriaId: '',
    marcaId: '',
    modelo: '',
    cor: '',
    armazenamento: '',
    imei: '',
    preco: 0,
    quantidade: 0,
    descricao: '',
    garantiaMeses: 3,
    garantiaCondicoes: ''
  });

  const [entradaManual, setEntradaManual] = useState({
    produtoId: '',
    quantidade: 0,
    tipoMovimentacao: 'entrada_manual',
    observacao: ''
  });

  const [filtroHistorico, setFiltroHistorico] = useState({
    produtoId: '',
    tipoMovimentacao: '',
    dataInicio: '',
    dataFim: ''
  });

  useEffect(() => {
    fetchProdutos();
    fetchCategorias();
    fetchMarcas();
    fetchCamposPersonalizados();
  }, []);

  useEffect(() => {
    if (abaAtiva === 'historico') {
      fetchMovimentacoes();
    }
  }, [abaAtiva]);

  useEffect(() => {
    if (filtroInicial) {
      setFiltroEstoque(filtroInicial);
    }
  }, [filtroInicial]);

  const fetchProdutos = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/produtos`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setProdutos(data);
      }
    } catch (error) {
      console.error('Erro ao buscar produtos:', error);
    }
  };

  const fetchCategorias = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/categorias`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCategorias(data);
      }
    } catch (error) {
      console.error('Erro ao buscar categorias:', error);
    }
  };

  const fetchMarcas = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/marcas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMarcas(data);
      }
    } catch (error) {
      console.error('Erro ao buscar marcas:', error);
    }
  };

  const fetchCamposPersonalizados = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/campos-personalizados`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCamposPersonalizados(data.filter(campo => campo.ativo));
      }
    } catch (error) {
      console.error('Erro ao buscar campos personalizados:', error);
    }
  };

  const fetchMovimentacoes = async () => {
    try {
      const params = new URLSearchParams();
      if (filtroHistorico.produtoId) params.append('produtoId', filtroHistorico.produtoId);
      if (filtroHistorico.tipoMovimentacao) params.append('tipoMovimentacao', filtroHistorico.tipoMovimentacao);
      if (filtroHistorico.dataInicio) params.append('dataInicio', filtroHistorico.dataInicio);
      if (filtroHistorico.dataFim) params.append('dataFim', filtroHistorico.dataFim);

      const response = await fetch(`${apiUrl}/api/movimentacoes-estoque?${params}`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setMovimentacoes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar movimentações:', error);
    }
  };

  const salvarProduto = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/produtos`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...novoProduto,
          camposPersonalizados: valoresCamposPersonalizados
        }),
      });

      if (response.ok) {
        alert('Produto criado com sucesso!');
        setMostrarModal(false);
        setNovoProduto({
          nome: '',
          codigo: '',
          categoriaId: '',
          marcaId: '',
          modelo: '',
          cor: '',
          armazenamento: '',
          imei: '',
          preco: 0,
          quantidade: 0,
          descricao: '',
          garantiaMeses: 3,
          garantiaCondicoes: ''
        });
        setValoresCamposPersonalizados({});
        fetchProdutos();
      }
    } catch (error) {
      console.error('Erro ao criar produto:', error);
      alert('Erro ao criar produto');
    }
  };

  const abrirModalEditar = async (produto) => {
    setProdutoEditando({
      ...produto,
      categoriaId: produto.categoriaId || '',
      marcaId: produto.marcaId || ''
    });
    
    try {
      const response = await fetch(`${apiUrl}/api/produtos/${produto.id}/campos-personalizados`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const valores = await response.json();
        const valoresObj = {};
        valores.forEach(v => {
          valoresObj[v.campoId] = v.valor;
        });
        setValoresCamposPersonalizados(valoresObj);
      }
    } catch (error) {
      console.error('Erro ao buscar valores de campos personalizados:', error);
      setValoresCamposPersonalizados({});
    }
    
    setMostrarModalEditar(true);
  };

  const salvarEdicaoProduto = async () => {
    try {
      const dadosParaAtualizar = { ...produtoEditando };
      delete dadosParaAtualizar.quantidade;
      delete dadosParaAtualizar.id;
      delete dadosParaAtualizar.criadoEm;
      delete dadosParaAtualizar.categoriaNome;
      delete dadosParaAtualizar.marcaNome;

      const response = await fetch(`${apiUrl}/api/produtos/${produtoEditando.id}`, {
        method: 'PUT',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({
          ...dadosParaAtualizar,
          camposPersonalizados: valoresCamposPersonalizados
        }),
      });

      if (response.ok) {
        alert('Produto atualizado com sucesso!');
        setMostrarModalEditar(false);
        setProdutoEditando(null);
        setValoresCamposPersonalizados({});
        fetchProdutos();
      }
    } catch (error) {
      console.error('Erro ao atualizar produto:', error);
      alert('Erro ao atualizar produto');
    }
  };

  const registrarEntradaManual = async () => {
    try {
      if (!entradaManual.produtoId || !entradaManual.quantidade) {
        alert('Preencha todos os campos obrigatórios!');
        return;
      }

      const response = await fetch(`${apiUrl}/api/movimentacoes-estoque/manual`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(entradaManual),
      });

      if (response.ok) {
        const data = await response.json();
        alert(`Movimentação registrada com sucesso!\nQuantidade anterior: ${data.quantidadeAnterior}\nQuantidade nova: ${data.quantidadeNova}`);
        setEntradaManual({
          produtoId: '',
          quantidade: 0,
          tipoMovimentacao: 'entrada_manual',
          observacao: ''
        });
        fetchProdutos();
      } else {
        const error = await response.json();
        alert(`Erro: ${error.error || 'Erro ao registrar movimentação'}`);
      }
    } catch (error) {
      console.error('Erro ao registrar entrada manual:', error);
      alert('Erro ao registrar entrada manual');
    }
  };

  const produtosFiltrados = produtos.filter(produto => {
    if (filtroEstoque === 'zerado') {
      return produto.quantidade === 0;
    } else if (filtroEstoque === 'baixo') {
      return produto.quantidade > 0 && produto.quantidade <= 5;
    }
    return true;
  });

  const tiposMovimentacao = [
    { value: 'entrada_manual', label: '➕ Entrada Manual', tipo: 'entrada' },
    { value: 'inventario_inicial', label: '📦 Inventário Inicial', tipo: 'entrada' },
    { value: 'devolucao_cliente', label: '↩️ Devolução de Cliente', tipo: 'entrada' },
    { value: 'producao_propria', label: '🏭 Produção Própria', tipo: 'entrada' },
    { value: 'ajuste_inventario', label: '📊 Ajuste de Inventário', tipo: 'ambos' },
    { value: 'saida_manual', label: '➖ Saída Manual', tipo: 'saida' },
    { value: 'perda', label: '❌ Perda/Quebra', tipo: 'saida' },
    { value: 'uso_interno', label: '🏢 Uso Interno', tipo: 'saida' }
  ];

  const todosOsTiposMovimentacao = [
    ...tiposMovimentacao,
    { value: 'venda', label: '🛒 Venda', tipo: 'saida' },
    { value: 'entrada_nfe', label: '📄 Entrada NF-e', tipo: 'entrada' }
  ];

  const getTipoMovimentacaoLabel = (tipo) => {
    const mov = todosOsTiposMovimentacao.find(t => t.value === tipo);
    return mov ? mov.label : tipo;
  };

  const renderAbaProdutos = () => (
    <div>
      {filtroEstoque !== 'todos' && (
        <div className="alert-banner" style={{
          padding: '12px 20px',
          backgroundColor: filtroEstoque === 'zerado' ? '#fee' : '#fff3cd',
          border: `1px solid ${filtroEstoque === 'zerado' ? '#dc3545' : '#ffc107'}`,
          borderRadius: '8px',
          marginBottom: '20px',
          display: 'flex',
          justifyContent: 'space-between',
          alignItems: 'center'
        }}>
          <span>
            <strong>Filtro ativo:</strong> {filtroEstoque === 'zerado' ? '🔴 Produtos com estoque zerado' : '⚠️ Produtos com estoque baixo'}
          </span>
          <button 
            onClick={() => setFiltroEstoque('todos')}
            style={{
              padding: '6px 12px',
              backgroundColor: '#fff',
              border: '1px solid #ddd',
              borderRadius: '4px',
              cursor: 'pointer'
            }}
          >
            ✕ Limpar filtro
          </button>
        </div>
      )}

      <div style={{ marginBottom: '15px', display: 'flex', gap: '10px', alignItems: 'center' }}>
        <label style={{ fontWeight: 'bold' }}>Filtrar por estoque:</label>
        <select 
          value={filtroEstoque} 
          onChange={(e) => setFiltroEstoque(e.target.value)}
          style={{
            padding: '8px',
            borderRadius: '4px',
            border: '1px solid #ddd'
          }}
        >
          <option value="todos">Todos os produtos</option>
          <option value="baixo">Estoque baixo (≤ 5)</option>
          <option value="zerado">Estoque zerado (0)</option>
        </select>
        <span style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px' }}>
          {produtosFiltrados.length} produto(s) encontrado(s)
        </span>
      </div>

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Nome</th>
              <th>Marca</th>
              <th>Modelo</th>
              <th>Preço</th>
              <th>Quantidade</th>
              <th>Status</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {produtosFiltrados.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#34495e', fontWeight: '600' }}>
                  {filtroEstoque === 'todos' ? 
                    '📦 Nenhum produto cadastrado' : 
                    '✅ Nenhum produto encontrado com este filtro'}
                </td>
              </tr>
            ) : (
              produtosFiltrados.map((produto) => (
                <tr key={produto.id} style={{
                  backgroundColor: produto.quantidade === 0 ? '#ffebee' : 
                                   produto.quantidade <= 5 ? '#fff9e6' : 'transparent'
                }}>
                  <td>#{produto.id}</td>
                  <td>{produto.nome}</td>
                  <td>{produto.marcaNome}</td>
                  <td>{produto.modelo}</td>
                  <td>{formatCurrency(parseFloat(produto.preco))}</td>
                  <td>
                    <strong style={{ 
                      color: produto.quantidade === 0 ? '#d32f2f' : 
                             produto.quantidade <= 5 ? '#f57c00' : '#388e3c'
                    }}>
                      {produto.quantidade}
                    </strong>
                  </td>
                  <td>
                    {produto.quantidade === 0 ? (
                      <span className="badge badge-danger">⛔ Zerado</span>
                    ) : produto.quantidade <= 5 ? (
                      <span className="badge badge-warning">⚠️ Baixo</span>
                    ) : (
                      <span className="badge badge-success">✅ OK</span>
                    )}
                  </td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <button 
                        className="btn btn-sm btn-primary"
                        onClick={() => abrirModalEditar(produto)}
                        style={{ padding: '4px 8px', fontSize: '13px' }}
                      >
                        ✏️ Editar
                      </button>
                      {onNavigate && (
                        <button 
                          className="btn btn-sm btn-secondary"
                          onClick={() => {
                            if (confirm(`Criar ordem de serviço para ${produto.nome}?`)) {
                              onNavigate('ordens');
                            }
                          }}
                          style={{ 
                            padding: '4px 8px', 
                            fontSize: '13px',
                            background: '#764ba2',
                            color: 'white',
                            border: 'none'
                          }}
                        >
                          🔧 Criar OS
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  const renderAbaEntradaManual = () => (
    <div>
      <div className="card" style={{ maxWidth: '800px', margin: '0 auto' }}>
        <h3 style={{ marginBottom: '20px', color: '#2c3e50' }}>📥 Registro de Movimentação Manual</h3>
        
        <div className="alert" style={{
          padding: '15px',
          background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
          border: '2px solid #3B82F6',
          borderRadius: '8px',
          marginBottom: '20px',
          color: '#1E3A8A',
          fontWeight: '600'
        }}>
          <strong>ℹ️ Importante:</strong> Use este formulário para registrar movimentações de estoque que não envolvem vendas ou notas fiscais, como inventário inicial, devoluções de clientes, perdas, etc.
        </div>

        <div className="form-group">
          <label>Produto *</label>
          <select
            value={entradaManual.produtoId}
            onChange={(e) => setEntradaManual({ ...entradaManual, produtoId: e.target.value })}
            style={{ padding: '10px', width: '100%' }}
          >
            <option value="">Selecione um produto</option>
            {produtos.map((produto) => (
              <option key={produto.id} value={produto.id}>
                #{produto.id} - {produto.nome} (Estoque atual: {produto.quantidade})
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Tipo de Movimentação *</label>
          <select
            value={entradaManual.tipoMovimentacao}
            onChange={(e) => setEntradaManual({ ...entradaManual, tipoMovimentacao: e.target.value })}
            style={{ padding: '10px', width: '100%' }}
          >
            {tiposMovimentacao.map((tipo) => (
              <option key={tipo.value} value={tipo.value}>
                {tipo.label}
              </option>
            ))}
          </select>
        </div>

        <div className="form-group">
          <label>Quantidade *</label>
          <input
            type="number"
            value={entradaManual.quantidade}
            onChange={(e) => setEntradaManual({ ...entradaManual, quantidade: parseInt(e.target.value) || 0 })}
            placeholder="Digite a quantidade (positiva para entrada, negativa para saída)"
            style={{ padding: '10px', width: '100%' }}
          />
          <small style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px', display: 'block', marginTop: '5px' }}>
            Use valores positivos (+) para entradas e valores negativos (-) para saídas
          </small>
        </div>

        <div className="form-group">
          <label>Observação</label>
          <textarea
            value={entradaManual.observacao}
            onChange={(e) => setEntradaManual({ ...entradaManual, observacao: e.target.value })}
            placeholder="Digite uma observação sobre esta movimentação (opcional)"
            rows="3"
            style={{ padding: '10px', width: '100%' }}
          />
        </div>

        <div style={{ display: 'flex', gap: '10px', justifyContent: 'flex-end', marginTop: '20px' }}>
          <button 
            className="btn btn-secondary"
            onClick={() => setEntradaManual({
              produtoId: '',
              quantidade: 0,
              tipoMovimentacao: 'entrada_manual',
              observacao: ''
            })}
          >
            🔄 Limpar
          </button>
          <button 
            className="btn btn-success"
            onClick={registrarEntradaManual}
          >
            ✅ Registrar Movimentação
          </button>
        </div>
      </div>
    </div>
  );

  const renderAbaHistorico = () => (
    <div>
      <div className="card" style={{ marginBottom: '20px', padding: '15px' }}>
        <h3 style={{ marginBottom: '15px' }}>🔍 Filtros</h3>
        <div className="grid-2">
          <div className="form-group">
            <label>Produto</label>
            <select
              value={filtroHistorico.produtoId}
              onChange={(e) => setFiltroHistorico({ ...filtroHistorico, produtoId: e.target.value })}
            >
              <option value="">Todos os produtos</option>
              {produtos.map((produto) => (
                <option key={produto.id} value={produto.id}>
                  #{produto.id} - {produto.nome}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Tipo de Movimentação</label>
            <select
              value={filtroHistorico.tipoMovimentacao}
              onChange={(e) => setFiltroHistorico({ ...filtroHistorico, tipoMovimentacao: e.target.value })}
            >
              <option value="">Todos os tipos</option>
              {todosOsTiposMovimentacao.map((tipo) => (
                <option key={tipo.value} value={tipo.value}>
                  {tipo.label}
                </option>
              ))}
            </select>
          </div>

          <div className="form-group">
            <label>Data Início</label>
            <input
              type="date"
              value={filtroHistorico.dataInicio}
              onChange={(e) => setFiltroHistorico({ ...filtroHistorico, dataInicio: e.target.value })}
            />
          </div>

          <div className="form-group">
            <label>Data Fim</label>
            <input
              type="date"
              value={filtroHistorico.dataFim}
              onChange={(e) => setFiltroHistorico({ ...filtroHistorico, dataFim: e.target.value })}
            />
          </div>
        </div>

        <div style={{ display: 'flex', gap: '10px', marginTop: '15px' }}>
          <button className="btn btn-primary" onClick={fetchMovimentacoes}>
            🔍 Filtrar
          </button>
          <button 
            className="btn btn-secondary" 
            onClick={() => {
              setFiltroHistorico({ produtoId: '', tipoMovimentacao: '', dataInicio: '', dataFim: '' });
              setTimeout(fetchMovimentacoes, 100);
            }}
          >
            🔄 Limpar Filtros
          </button>
        </div>
      </div>

      <div className="card">
        <h3 style={{ marginBottom: '15px' }}>📋 Histórico de Movimentações</h3>
        <table className="table">
          <thead>
            <tr>
              <th>Data/Hora</th>
              <th>Produto</th>
              <th>Tipo</th>
              <th>Qtd Anterior</th>
              <th>Movimentação</th>
              <th>Qtd Nova</th>
              <th>Usuário</th>
              <th>Observação</th>
            </tr>
          </thead>
          <tbody>
            {movimentacoes.length === 0 ? (
              <tr>
                <td colSpan="8" style={{ textAlign: 'center', padding: '40px', color: '#34495e', fontWeight: '600' }}>
                  📭 Nenhuma movimentação encontrada
                </td>
              </tr>
            ) : (
              movimentacoes.map((mov) => (
                <tr key={mov.id}>
                  <td>{new Date(mov.criadoEm).toLocaleString('pt-BR')}</td>
                  <td>
                    <strong>#{mov.produtoId}</strong><br />
                    {mov.produtoNome}
                  </td>
                  <td>{getTipoMovimentacaoLabel(mov.tipoMovimentacao)}</td>
                  <td>{mov.quantidadeAnterior}</td>
                  <td>
                    <strong style={{ 
                      color: mov.quantidade > 0 ? '#4caf50' : '#f44336',
                      fontSize: '16px'
                    }}>
                      {mov.quantidade > 0 ? '+' : ''}{mov.quantidade}
                    </strong>
                  </td>
                  <td>{mov.quantidadeNova}</td>
                  <td>{mov.usuarioNome}</td>
                  <td>{mov.observacao || '-'}</td>
                </tr>
              ))
            )}
          </tbody>
        </table>
      </div>
    </div>
  );

  return (
    <div>
      <div className="page-header">
        <h1>Gestão de Estoque</h1>
        <button className="btn btn-primary" onClick={() => setMostrarModal(true)}>
          + Novo Produto
        </button>
      </div>

      <div className="tabs" style={{ 
        display: 'flex', 
        gap: '10px', 
        marginBottom: '20px',
        borderBottom: '2px solid #e0e0e0',
        paddingBottom: '10px'
      }}>
        <button
          onClick={() => setAbaAtiva('produtos')}
          style={{
            padding: '10px 20px',
            backgroundColor: abaAtiva === 'produtos' ? '#3498db' : '#ecf0f1',
            color: abaAtiva === 'produtos' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px 8px 0 0',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s'
          }}
        >
          📦 Produtos
        </button>
        <button
          onClick={() => setAbaAtiva('entrada')}
          style={{
            padding: '10px 20px',
            backgroundColor: abaAtiva === 'entrada' ? '#3498db' : '#ecf0f1',
            color: abaAtiva === 'entrada' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px 8px 0 0',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s'
          }}
        >
          📥 Entrada Manual
        </button>
        <button
          onClick={() => setAbaAtiva('historico')}
          style={{
            padding: '10px 20px',
            backgroundColor: abaAtiva === 'historico' ? '#3498db' : '#ecf0f1',
            color: abaAtiva === 'historico' ? 'white' : '#2c3e50',
            border: 'none',
            borderRadius: '8px 8px 0 0',
            cursor: 'pointer',
            fontWeight: 'bold',
            transition: 'all 0.3s'
          }}
        >
          📊 Histórico
        </button>
      </div>

      {abaAtiva === 'produtos' && renderAbaProdutos()}
      {abaAtiva === 'entrada' && renderAbaEntradaManual()}
      {abaAtiva === 'historico' && renderAbaHistorico()}

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Novo Produto</h2>
            </div>

            <div className="form-group">
              <label>Nome</label>
              <input
                type="text"
                value={novoProduto.nome}
                onChange={(e) => setNovoProduto({ ...novoProduto, nome: e.target.value })}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Código do Produto</label>
                <input
                  type="text"
                  value={novoProduto.codigo}
                  onChange={(e) => setNovoProduto({ ...novoProduto, codigo: e.target.value })}
                  placeholder="Ex: 000001"
                />
              </div>

              <div className="form-group">
                <label>Código de Barras</label>
                <input
                  type="text"
                  value={novoProduto.codigoBarras}
                  onChange={(e) => setNovoProduto({ ...novoProduto, codigoBarras: e.target.value })}
                  placeholder="Ex: 7891234567890"
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Categoria</label>
                <select
                  value={novoProduto.categoriaId}
                  onChange={(e) => setNovoProduto({ ...novoProduto, categoriaId: e.target.value })}
                >
                  <option value="">Selecione</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Marca</label>
                <select
                  value={novoProduto.marcaId}
                  onChange={(e) => setNovoProduto({ ...novoProduto, marcaId: e.target.value })}
                >
                  <option value="">Selecione</option>
                  {marcas.map((marca) => (
                    <option key={marca.id} value={marca.id}>
                      {marca.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Modelo</label>
                <input
                  type="text"
                  value={novoProduto.modelo}
                  onChange={(e) => setNovoProduto({ ...novoProduto, modelo: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Cor</label>
                <input
                  type="text"
                  value={novoProduto.cor}
                  onChange={(e) => setNovoProduto({ ...novoProduto, cor: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Armazenamento</label>
                <input
                  type="text"
                  value={novoProduto.armazenamento}
                  onChange={(e) => setNovoProduto({ ...novoProduto, armazenamento: e.target.value })}
                  placeholder="Ex: 128GB"
                />
              </div>

              <div className="form-group">
                <label>IMEI</label>
                <input
                  type="text"
                  value={novoProduto.imei}
                  onChange={(e) => setNovoProduto({ ...novoProduto, imei: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Preço</label>
                <input
                  type="number"
                  step="0.01"
                  value={novoProduto.preco}
                  onChange={(e) => setNovoProduto({ ...novoProduto, preco: parseFloat(e.target.value) })}
                />
              </div>

              <div className="form-group">
                <label>Quantidade Inicial</label>
                <input
                  type="number"
                  value={novoProduto.quantidade}
                  onChange={(e) => setNovoProduto({ ...novoProduto, quantidade: parseInt(e.target.value) })}
                />
              </div>
            </div>

            {camposPersonalizados.length > 0 && (
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Campos Personalizados</h4>
                <div className="grid-2">
                  {camposPersonalizados.map((campo) => (
                    <div key={campo.id} className="form-group">
                      <label>
                        {campo.nome}
                        {campo.obrigatorio && <span style={{ color: 'red' }}> *</span>}
                      </label>
                      {campo.tipo === 'texto' && (
                        <input
                          type="text"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'numero' && (
                        <input
                          type="number"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'lista' && (
                        <select
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        >
                          <option value="">Selecione</option>
                          {campo.opcoes && campo.opcoes.map((opcao, idx) => (
                            <option key={idx} value={opcao}>{opcao}</option>
                          ))}
                        </select>
                      )}
                      {campo.tipo === 'data' && (
                        <input
                          type="date"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'sim_nao' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                          <input
                            type="checkbox"
                            checked={valoresCamposPersonalizados[campo.id] === 'true' || valoresCamposPersonalizados[campo.id] === true}
                            onChange={(e) => setValoresCamposPersonalizados({
                              ...valoresCamposPersonalizados,
                              [campo.id]: e.target.checked ? 'true' : 'false'
                            })}
                            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                          />
                          <span style={{ color: '#666' }}>
                            {valoresCamposPersonalizados[campo.id] === 'true' || valoresCamposPersonalizados[campo.id] === true ? 'Sim' : 'Não'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarProduto}>
                Salvar Produto
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalEditar && produtoEditando && (
        <div className="modal">
          <div className="modal-content">
            <div className="modal-header">
              <h2>Editar Produto #{produtoEditando.id}</h2>
              <p style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px', marginTop: '5px' }}>
                ⚠️ A quantidade não pode ser alterada aqui. Use a aba "Entrada Manual" para movimentações de estoque.
              </p>
            </div>

            <div className="form-group">
              <label>Nome</label>
              <input
                type="text"
                value={produtoEditando.nome}
                onChange={(e) => setProdutoEditando({ ...produtoEditando, nome: e.target.value })}
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Código do Produto</label>
                <input
                  type="text"
                  value={produtoEditando.codigo || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, codigo: e.target.value })}
                  placeholder="Ex: 000001"
                />
              </div>

              <div className="form-group">
                <label>Código de Barras</label>
                <input
                  type="text"
                  value={produtoEditando.codigoBarras || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, codigoBarras: e.target.value })}
                  placeholder="Ex: 7891234567890"
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Categoria</label>
                <select
                  value={produtoEditando.categoriaId}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, categoriaId: e.target.value })}
                >
                  <option value="">Selecione</option>
                  {categorias.map((cat) => (
                    <option key={cat.id} value={cat.id}>
                      {cat.nome}
                    </option>
                  ))}
                </select>
              </div>

              <div className="form-group">
                <label>Marca</label>
                <select
                  value={produtoEditando.marcaId}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, marcaId: e.target.value })}
                >
                  <option value="">Selecione</option>
                  {marcas.map((marca) => (
                    <option key={marca.id} value={marca.id}>
                      {marca.nome}
                    </option>
                  ))}
                </select>
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Modelo</label>
                <input
                  type="text"
                  value={produtoEditando.modelo || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, modelo: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>Cor</label>
                <input
                  type="text"
                  value={produtoEditando.cor || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, cor: e.target.value })}
                />
              </div>
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Armazenamento</label>
                <input
                  type="text"
                  value={produtoEditando.armazenamento || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, armazenamento: e.target.value })}
                />
              </div>

              <div className="form-group">
                <label>IMEI</label>
                <input
                  type="text"
                  value={produtoEditando.imei || ''}
                  onChange={(e) => setProdutoEditando({ ...produtoEditando, imei: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Preço</label>
              <input
                type="number"
                step="0.01"
                value={produtoEditando.preco}
                onChange={(e) => setProdutoEditando({ ...produtoEditando, preco: parseFloat(e.target.value) })}
              />
            </div>

            <div className="form-group" style={{ 
              backgroundColor: '#f5f5f5', 
              padding: '15px', 
              borderRadius: '8px',
              border: '2px dashed #ddd'
            }}>
              <label>Quantidade Atual (Somente Leitura)</label>
              <input
                type="number"
                value={produtoEditando.quantidade}
                disabled
                style={{ 
                  backgroundColor: '#e0e0e0',
                  cursor: 'not-allowed',
                  fontWeight: 'bold'
                }}
              />
              <small style={{ color: '#2c3e50', fontWeight: '600', fontSize: '14px', display: 'block', marginTop: '5px' }}>
                Para alterar a quantidade, use a aba "Entrada Manual"
              </small>
            </div>

            {camposPersonalizados.length > 0 && (
              <div style={{ marginTop: '20px', padding: '15px', backgroundColor: '#f8f9fa', borderRadius: '8px' }}>
                <h4 style={{ marginBottom: '15px', color: '#2c3e50' }}>Campos Personalizados</h4>
                <div className="grid-2">
                  {camposPersonalizados.map((campo) => (
                    <div key={campo.id} className="form-group">
                      <label>
                        {campo.nome}
                        {campo.obrigatorio && <span style={{ color: 'red' }}> *</span>}
                      </label>
                      {campo.tipo === 'texto' && (
                        <input
                          type="text"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'numero' && (
                        <input
                          type="number"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'lista' && (
                        <select
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        >
                          <option value="">Selecione</option>
                          {campo.opcoes && campo.opcoes.map((opcao, idx) => (
                            <option key={idx} value={opcao}>{opcao}</option>
                          ))}
                        </select>
                      )}
                      {campo.tipo === 'data' && (
                        <input
                          type="date"
                          value={valoresCamposPersonalizados[campo.id] || ''}
                          onChange={(e) => setValoresCamposPersonalizados({
                            ...valoresCamposPersonalizados,
                            [campo.id]: e.target.value
                          })}
                          required={campo.obrigatorio}
                        />
                      )}
                      {campo.tipo === 'sim_nao' && (
                        <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginTop: '8px' }}>
                          <input
                            type="checkbox"
                            checked={valoresCamposPersonalizados[campo.id] === 'true' || valoresCamposPersonalizados[campo.id] === true}
                            onChange={(e) => setValoresCamposPersonalizados({
                              ...valoresCamposPersonalizados,
                              [campo.id]: e.target.checked ? 'true' : 'false'
                            })}
                            style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                          />
                          <span style={{ color: '#666' }}>
                            {valoresCamposPersonalizados[campo.id] === 'true' || valoresCamposPersonalizados[campo.id] === true ? 'Sim' : 'Não'}
                          </span>
                        </div>
                      )}
                    </div>
                  ))}
                </div>
              </div>
            )}

            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => {
                setMostrarModalEditar(false);
                setProdutoEditando(null);
              }}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarEdicaoProduto}>
                Salvar Alterações
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
