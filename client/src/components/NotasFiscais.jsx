import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function NotasFiscais({ apiUrl, token, usuario }) {
  const [abaAtiva, setAbaAtiva] = useState('entrada');
  const [fornecedores, setFornecedores] = useState([]);
  const [notasEntrada, setNotasEntrada] = useState([]);
  const [notasEmitidas, setNotasEmitidas] = useState([]);
  const [produtos, setProdutos] = useState([]);
  
  const [mostrarModalFornecedor, setMostrarModalFornecedor] = useState(false);
  const [mostrarModalEntrada, setMostrarModalEntrada] = useState(false);
  const [fornecedorSelecionado, setFornecedorSelecionado] = useState(null);
  
  const [formularioFornecedor, setFormularioFornecedor] = useState({
    nome: '',
    razaoSocial: '',
    cnpj: '',
    inscricaoEstadual: '',
    telefone: '',
    email: '',
    endereco: '',
    observacoes: ''
  });

  const [formularioEntrada, setFormularioEntrada] = useState({
    fornecedorId: '',
    numero: '',
    serie: '',
    chaveAcesso: '',
    dataEmissao: '',
    valorTotal: '',
    valorProdutos: '',
    valorFrete: '0',
    valorSeguro: '0',
    valorDesconto: '0',
    valorOutrasDespesas: '0',
    observacoes: '',
    itens: []
  });

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const headers = { Authorization: `Bearer ${token}` };
      const [fornRes, notasEntRes, notasEmitRes, prodRes] = await Promise.all([
        fetch(`${apiUrl}/api/fornecedores`, { headers }),
        fetch(`${apiUrl}/api/notas-fiscais-entrada`, { headers }),
        fetch(`${apiUrl}/api/notas-fiscais-emitidas`, { headers }),
        fetch(`${apiUrl}/api/produtos`, { headers })
      ]);

      if (fornRes.ok) setFornecedores(await fornRes.json());
      if (notasEntRes.ok) setNotasEntrada(await notasEntRes.json());
      if (notasEmitRes.ok) setNotasEmitidas(await notasEmitRes.json());
      if (prodRes.ok) setProdutos(await prodRes.json());
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
    }
  };

  const salvarFornecedor = async () => {
    if (!formularioFornecedor.nome) {
      alert('Nome do fornecedor é obrigatório');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/fornecedores`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formularioFornecedor),
      });

      if (response.ok) {
        alert('Fornecedor cadastrado!');
        setMostrarModalFornecedor(false);
        setFormularioFornecedor({
          nome: '',
          razaoSocial: '',
          cnpj: '',
          inscricaoEstadual: '',
          telefone: '',
          email: '',
          endereco: '',
          observacoes: ''
        });
        carregarDados();
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao cadastrar fornecedor');
    }
  };

  const adicionarItem = () => {
    setFormularioEntrada({
      ...formularioEntrada,
      itens: [...formularioEntrada.itens, {
        produtoId: '',
        descricao: '',
        quantidade: '',
        valorUnitario: '',
        valorTotal: '',
        ncm: '',
        cfop: '',
        unidade: 'UN'
      }]
    });
  };

  const atualizarItem = (index, campo, valor) => {
    const novosItens = [...formularioEntrada.itens];
    novosItens[index][campo] = valor;

    if (campo === 'produtoId' && valor) {
      const produto = produtos.find(p => p.id === parseInt(valor));
      if (produto) {
        novosItens[index].descricao = produto.nome;
        novosItens[index].unidade = 'UN';
      }
    }

    if (campo === 'quantidade' || campo === 'valorUnitario') {
      const qtd = parseFloat(novosItens[index].quantidade) || 0;
      const vlr = parseFloat(novosItens[index].valorUnitario) || 0;
      novosItens[index].valorTotal = (qtd * vlr).toFixed(2);
    }

    setFormularioEntrada({ ...formularioEntrada, itens: novosItens });
  };

  const removerItem = (index) => {
    const novosItens = formularioEntrada.itens.filter((_, i) => i !== index);
    setFormularioEntrada({ ...formularioEntrada, itens: novosItens });
  };

  const salvarNotaEntrada = async () => {
    if (!formularioEntrada.fornecedorId || !formularioEntrada.numero || !formularioEntrada.dataEmissao) {
      alert('Preencha fornecedor, número e data de emissão');
      return;
    }

    if (formularioEntrada.itens.length === 0) {
      alert('Adicione pelo menos um item');
      return;
    }

    try {
      const response = await fetch(`${apiUrl}/api/notas-fiscais-entrada`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formularioEntrada),
      });

      if (response.ok) {
        alert('Nota fiscal de entrada lançada! Estoque atualizado.');
        setMostrarModalEntrada(false);
        setFormularioEntrada({
          fornecedorId: '',
          numero: '',
          serie: '',
          chaveAcesso: '',
          dataEmissao: '',
          valorTotal: '',
          valorProdutos: '',
          valorFrete: '0',
          valorSeguro: '0',
          valorDesconto: '0',
          valorOutrasDespesas: '0',
          observacoes: '',
          itens: []
        });
        carregarDados();
      } else {
        const erro = await response.json();
        alert(erro.error || 'Erro ao lançar nota');
      }
    } catch (error) {
      console.error('Erro:', error);
      alert('Erro ao lançar nota de entrada');
    }
  };

  const obterStatusBadge = (status) => {
    const badges = {
      autorizada: { class: 'badge-success', label: 'Autorizada' },
      autorizado: { class: 'badge-success', label: 'Autorizada' },
      processando: { class: 'badge-warning', label: 'Processando' },
      processando_autorizacao: { class: 'badge-warning', label: 'Processando' },
      rejeitada: { class: 'badge-danger', label: 'Rejeitada' },
      erro_autorizacao: { class: 'badge-danger', label: 'Erro' },
      cancelada: { class: 'badge-secondary', label: 'Cancelada' },
      cancelado: { class: 'badge-secondary', label: 'Cancelada' }
    };
    const badge = badges[status] || { class: 'badge-secondary', label: status };
    return <span className={`badge ${badge.class}`}>{badge.label}</span>;
  };

  const consultarStatus = async (notaId) => {
    try {
      const response = await fetch(`${apiUrl}/api/notas-fiscais/${notaId}/consultar`, {
        headers: { Authorization: `Bearer ${token}` }
      });

      const data = await response.json();

      if (response.ok) {
        alert(`Status atualizado: ${data.status}`);
        carregarDados();
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao consultar nota:', error);
      alert('Erro ao consultar status da nota');
    }
  };

  const cancelarNota = async (notaId) => {
    const motivo = prompt('Digite o motivo do cancelamento (mínimo 15 caracteres):');
    
    if (!motivo || motivo.length < 15) {
      alert('Motivo deve ter no mínimo 15 caracteres');
      return;
    }

    if (!confirm('Confirma o cancelamento desta nota fiscal?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/notas-fiscais/${notaId}/cancelar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`
        },
        body: JSON.stringify({ motivo })
      });

      const data = await response.json();

      if (response.ok) {
        alert('Nota fiscal cancelada com sucesso!');
        carregarDados();
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao cancelar nota:', error);
      alert('Erro ao cancelar nota fiscal');
    }
  };

  return (
    <div>
      <div className="page-header">
        <h1>📋 Notas Fiscais</h1>
        <div style={{ display: 'flex', gap: '10px' }}>
          <button 
            className="btn btn-secondary" 
            onClick={() => setMostrarModalFornecedor(true)}
          >
            + Novo Fornecedor
          </button>
          {abaAtiva === 'entrada' && (
            <button 
              className="btn btn-primary" 
              onClick={() => setMostrarModalEntrada(true)}
            >
              + Lançar Nota de Entrada
            </button>
          )}
        </div>
      </div>

      <div style={{ borderBottom: '2px solid #ddd', marginBottom: '20px' }}>
        <button
          onClick={() => setAbaAtiva('entrada')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: abaAtiva === 'entrada' ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : 'transparent',
            color: abaAtiva === 'entrada' ? 'white' : '#666',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            marginRight: '5px',
            fontWeight: abaAtiva === 'entrada' ? 'bold' : 'normal',
            boxShadow: abaAtiva === 'entrada' ? '0 2px 8px rgba(37, 99, 235, 0.3)' : 'none',
            transition: 'all 0.3s'
          }}
        >
          📥 Notas de Entrada
        </button>
        <button
          onClick={() => setAbaAtiva('emitidas')}
          style={{
            padding: '10px 20px',
            border: 'none',
            background: abaAtiva === 'emitidas' ? 'linear-gradient(135deg, #2563EB 0%, #1D4ED8 100%)' : 'transparent',
            color: abaAtiva === 'emitidas' ? 'white' : '#666',
            cursor: 'pointer',
            borderRadius: '5px 5px 0 0',
            fontWeight: abaAtiva === 'emitidas' ? 'bold' : 'normal',
            boxShadow: abaAtiva === 'emitidas' ? '0 2px 8px rgba(37, 99, 235, 0.3)' : 'none',
            transition: 'all 0.3s'
          }}
        >
          📤 Notas Emitidas
        </button>
      </div>

      {abaAtiva === 'entrada' && (
        <div className="card">
          <h3>Histórico de Notas de Entrada</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Fornecedor</th>
                <th>Data Emissão</th>
                <th>Data Entrada</th>
                <th>Valor Total</th>
                <th>Itens</th>
              </tr>
            </thead>
            <tbody>
              {notasEntrada.map((nota) => (
                <tr key={nota.id}>
                  <td>
                    <strong>#{nota.numero}</strong>
                    {nota.serie && <span style={{ color: '#2c3e50', fontWeight: '600' }}> / Série {nota.serie}</span>}
                  </td>
                  <td>{nota.fornecedorNome || 'N/A'}</td>
                  <td>{new Date(nota.dataEmissao).toLocaleDateString('pt-BR')}</td>
                  <td>{new Date(nota.dataEntrada).toLocaleDateString('pt-BR')}</td>
                  <td>{formatCurrency(parseFloat(nota.valorTotal))}</td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)',
                      color: '#1E3A8A',
                      fontSize: '14px',
                      fontWeight: '600',
                      border: '1px solid #93C5FD'
                    }}>
                      {nota.totalItens || 0} itens
                    </span>
                  </td>
                </tr>
              ))}
              {notasEntrada.length === 0 && (
                <tr>
                  <td colSpan="6" style={{ textAlign: 'center', padding: '40px', color: '#34495e', fontWeight: '600' }}>
                    Nenhuma nota de entrada lançada
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {abaAtiva === 'emitidas' && (
        <div className="card">
          <h3>Histórico de Notas Emitidas</h3>
          <table className="table">
            <thead>
              <tr>
                <th>Número</th>
                <th>Tipo</th>
                <th>Cliente</th>
                <th>Data</th>
                <th>Valor</th>
                <th>Status</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {notasEmitidas.map((nota) => (
                <tr key={nota.id}>
                  <td>
                    <strong>#{nota.numero || 'Aguardando'}</strong>
                    {nota.serie && <span style={{ color: '#2c3e50', fontWeight: '600' }}> / {nota.serie}</span>}
                  </td>
                  <td>
                    <span style={{
                      padding: '4px 8px',
                      borderRadius: '4px',
                      background: nota.tipo === 'nfe' ? 'linear-gradient(135deg, #DBEAFE 0%, #BFDBFE 100%)' : 'linear-gradient(135deg, #F3E8FF 0%, #E9D5FF 100%)',
                      color: nota.tipo === 'nfe' ? '#1E3A8A' : '#6B21A8',
                      fontSize: '14px',
                      fontWeight: '600',
                      border: nota.tipo === 'nfe' ? '1px solid #93C5FD' : '1px solid #C084FC'
                    }}>
                      {nota.tipo.toUpperCase()}
                    </span>
                  </td>
                  <td>{nota.clienteNome || 'N/A'}</td>
                  <td>{nota.dataEmissao ? new Date(nota.dataEmissao).toLocaleDateString('pt-BR') : '-'}</td>
                  <td>{formatCurrency(parseFloat(nota.valor))}</td>
                  <td>{obterStatusBadge(nota.status)}</td>
                  <td>
                    <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                      <button
                        onClick={() => consultarStatus(nota.id)}
                        className="btn btn-sm btn-secondary"
                        style={{ padding: '4px 8px', fontSize: '11px' }}
                        title="Consultar status"
                      >
                        🔄 Status
                      </button>
                      {nota.linkDanfe && (
                        <a 
                          href={nota.linkDanfe} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-sm btn-info"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                          title="Baixar DANFE"
                        >
                          📄 DANFE
                        </a>
                      )}
                      {nota.linkXml && (
                        <a 
                          href={nota.linkXml} 
                          target="_blank" 
                          rel="noopener noreferrer" 
                          className="btn btn-sm btn-success"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                          title="Baixar XML"
                        >
                          📋 XML
                        </a>
                      )}
                      {(nota.status === 'autorizado' || nota.status === 'autorizada') && (
                        <button
                          onClick={() => cancelarNota(nota.id)}
                          className="btn btn-sm btn-danger"
                          style={{ padding: '4px 8px', fontSize: '11px' }}
                          title="Cancelar nota"
                        >
                          ❌ Cancelar
                        </button>
                      )}
                    </div>
                  </td>
                </tr>
              ))}
              {notasEmitidas.length === 0 && (
                <tr>
                  <td colSpan="7" style={{ textAlign: 'center', padding: '40px', color: '#34495e', fontWeight: '600' }}>
                    Nenhuma nota fiscal emitida
                  </td>
                </tr>
              )}
            </tbody>
          </table>
        </div>
      )}

      {mostrarModalFornecedor && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header">
              <h2>🏭 Novo Fornecedor</h2>
            </div>

            <div className="form-group">
              <label>Nome / Nome Fantasia *</label>
              <input
                type="text"
                value={formularioFornecedor.nome}
                onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, nome: e.target.value })}
              />
            </div>

            <div className="form-group">
              <label>Razão Social</label>
              <input
                type="text"
                value={formularioFornecedor.razaoSocial}
                onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, razaoSocial: e.target.value })}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>CNPJ</label>
                <input
                  type="text"
                  value={formularioFornecedor.cnpj}
                  onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, cnpj: e.target.value })}
                  placeholder="00.000.000/0000-00"
                />
              </div>
              <div className="form-group">
                <label>Inscrição Estadual</label>
                <input
                  type="text"
                  value={formularioFornecedor.inscricaoEstadual}
                  onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, inscricaoEstadual: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Telefone</label>
                <input
                  type="text"
                  value={formularioFornecedor.telefone}
                  onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, telefone: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Email</label>
                <input
                  type="email"
                  value={formularioFornecedor.email}
                  onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, email: e.target.value })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Endereço</label>
              <textarea
                value={formularioFornecedor.endereco}
                onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, endereco: e.target.value })}
                rows="2"
              />
            </div>

            <div className="form-group">
              <label>Observações</label>
              <textarea
                value={formularioFornecedor.observacoes}
                onChange={(e) => setFormularioFornecedor({ ...formularioFornecedor, observacoes: e.target.value })}
                rows="2"
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setMostrarModalFornecedor(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarFornecedor}>
                Salvar Fornecedor
              </button>
            </div>
          </div>
        </div>
      )}

      {mostrarModalEntrada && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '900px', maxHeight: '90vh', overflow: 'auto' }}>
            <div className="modal-header">
              <h2>📥 Lançar Nota Fiscal de Entrada</h2>
            </div>

            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Dados da Nota</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Fornecedor *</label>
                <select
                  value={formularioEntrada.fornecedorId}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, fornecedorId: e.target.value })}
                >
                  <option value="">Selecione o fornecedor</option>
                  {fornecedores.filter(f => f.ativo).map(f => (
                    <option key={f.id} value={f.id}>{f.nome}</option>
                  ))}
                </select>
              </div>
              <div className="form-group">
                <label>Número *</label>
                <input
                  type="text"
                  value={formularioEntrada.numero}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, numero: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Série</label>
                <input
                  type="text"
                  value={formularioEntrada.serie}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, serie: e.target.value })}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label>Chave de Acesso (44 dígitos)</label>
                <input
                  type="text"
                  value={formularioEntrada.chaveAcesso}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, chaveAcesso: e.target.value })}
                  maxLength="44"
                />
              </div>
              <div className="form-group">
                <label>Data de Emissão *</label>
                <input
                  type="date"
                  value={formularioEntrada.dataEmissao}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, dataEmissao: e.target.value })}
                />
              </div>
            </div>

            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>Valores da Nota</h3>
            
            <div style={{ display: 'grid', gridTemplateColumns: 'repeat(3, 1fr)', gap: '15px' }}>
              <div className="form-group">
                <label>Valor Total *</label>
                <input
                  type="number"
                  step="0.01"
                  value={formularioEntrada.valorTotal}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, valorTotal: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Valor Produtos</label>
                <input
                  type="number"
                  step="0.01"
                  value={formularioEntrada.valorProdutos}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, valorProdutos: e.target.value })}
                />
              </div>
              <div className="form-group">
                <label>Valor Frete</label>
                <input
                  type="number"
                  step="0.01"
                  value={formularioEntrada.valorFrete}
                  onChange={(e) => setFormularioEntrada({ ...formularioEntrada, valorFrete: e.target.value })}
                />
              </div>
            </div>

            <h3 style={{ marginTop: '20px', marginBottom: '15px' }}>
              Itens da Nota
              <button 
                className="btn btn-sm btn-primary" 
                onClick={adicionarItem}
                style={{ marginLeft: '15px' }}
              >
                + Adicionar Item
              </button>
            </h3>

            {formularioEntrada.itens.map((item, index) => (
              <div key={index} style={{
                border: '2px solid #e0e0e0',
                borderRadius: '8px',
                padding: '15px',
                marginBottom: '15px',
                position: 'relative'
              }}>
                <button
                  onClick={() => removerItem(index)}
                  style={{
                    position: 'absolute',
                    top: '10px',
                    right: '10px',
                    background: '#ff4444',
                    color: 'white',
                    border: 'none',
                    borderRadius: '4px',
                    padding: '5px 10px',
                    cursor: 'pointer'
                  }}
                >
                  ✕
                </button>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 2fr', gap: '15px', marginBottom: '10px' }}>
                  <div className="form-group">
                    <label>Produto (opcional)</label>
                    <select
                      value={item.produtoId}
                      onChange={(e) => atualizarItem(index, 'produtoId', e.target.value)}
                    >
                      <option value="">Selecione (ou digite descrição)</option>
                      {produtos.map(p => (
                        <option key={p.id} value={p.id}>{p.nome}</option>
                      ))}
                    </select>
                  </div>
                  <div className="form-group">
                    <label>Descrição *</label>
                    <input
                      type="text"
                      value={item.descricao}
                      onChange={(e) => atualizarItem(index, 'descricao', e.target.value)}
                    />
                  </div>
                </div>

                <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr 1fr', gap: '15px' }}>
                  <div className="form-group">
                    <label>Quantidade *</label>
                    <input
                      type="number"
                      step="0.001"
                      value={item.quantidade}
                      onChange={(e) => atualizarItem(index, 'quantidade', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Valor Unit. *</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.valorUnitario}
                      onChange={(e) => atualizarItem(index, 'valorUnitario', e.target.value)}
                    />
                  </div>
                  <div className="form-group">
                    <label>Valor Total</label>
                    <input
                      type="number"
                      step="0.01"
                      value={item.valorTotal}
                      readOnly
                      style={{ backgroundColor: '#f5f5f5' }}
                    />
                  </div>
                  <div className="form-group">
                    <label>Unidade</label>
                    <input
                      type="text"
                      value={item.unidade}
                      onChange={(e) => atualizarItem(index, 'unidade', e.target.value)}
                    />
                  </div>
                </div>
              </div>
            ))}

            {formularioEntrada.itens.length === 0 && (
              <div style={{
                padding: '30px',
                textAlign: 'center',
                color: '#34495e', fontWeight: '600',
                border: '2px dashed #ddd',
                borderRadius: '8px'
              }}>
                Clique em "Adicionar Item" para incluir produtos da nota
              </div>
            )}

            <div className="form-group" style={{ marginTop: '20px' }}>
              <label>Observações</label>
              <textarea
                value={formularioEntrada.observacoes}
                onChange={(e) => setFormularioEntrada({ ...formularioEntrada, observacoes: e.target.value })}
                rows="2"
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-secondary" onClick={() => setMostrarModalEntrada(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarNotaEntrada}>
                💾 Lançar e Dar Entrada no Estoque
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
