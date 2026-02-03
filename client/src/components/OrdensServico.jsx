import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function OrdensServico({ apiUrl, token, usuario, onNavigate, filtroInicial }) {
  const [ordens, setOrdens] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [clientes, setClientes] = useState([]);
  const [filtroCliente, setFiltroCliente] = useState(filtroInicial?.clienteId || '');
  const [novaOrdem, setNovaOrdem] = useState({
    clienteId: '',
    produtoDescricao: '',
    imei: '',
    checklistEntrada: {
      ligaDesliga: false,
      touchscreen: false,
      botoes: false,
      cameras: false,
      alto_falantes: false,
      microfone: false,
      wifi_bluetooth: false,
      bateria: false,
      carregamento: false,
      biometria: false,
      observacoes_entrada: ''
    },
    checklistSaida: {
      ligaDesliga: false,
      touchscreen: false,
      botoes: false,
      cameras: false,
      alto_falantes: false,
      microfone: false,
      wifi_bluetooth: false,
      bateria: false,
      carregamento: false,
      biometria: false,
      observacoes_saida: ''
    },
    servicosDescricao: '',
    valorServico: 0,
    garantiaMeses: 3,
    garantiaCondicoes: '',
    observacoes: '',
    status: 'aberta'
  });

  useEffect(() => {
    fetchOrdens();
    fetchClientes();
  }, []);

  useEffect(() => {
    if (filtroInicial?.clienteId) {
      setFiltroCliente(filtroInicial.clienteId);
    }
  }, [filtroInicial]);

  const fetchOrdens = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/ordens-servico`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setOrdens(data);
      }
    } catch (error) {
      console.error('Erro ao buscar ordens:', error);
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

  const salvarOrdem = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/ordens-servico`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(novaOrdem),
      });

      if (response.ok) {
        alert('Ordem de serviço criada com sucesso!');
        setMostrarModal(false);
        setNovaOrdem({
          clienteId: '',
          produtoDescricao: '',
          imei: '',
          checklistEntrada: {
            ligaDesliga: false,
            touchscreen: false,
            botoes: false,
            cameras: false,
            alto_falantes: false,
            microfone: false,
            wifi_bluetooth: false,
            bateria: false,
            carregamento: false,
            biometria: false,
            observacoes_entrada: ''
          },
          checklistSaida: {
            ligaDesliga: false,
            touchscreen: false,
            botoes: false,
            cameras: false,
            alto_falantes: false,
            microfone: false,
            wifi_bluetooth: false,
            bateria: false,
            carregamento: false,
            biometria: false,
            observacoes_saida: ''
          },
          servicosDescricao: '',
          valorServico: 0,
          garantiaMeses: 3,
          garantiaCondicoes: '',
          observacoes: '',
          status: 'aberta'
        });
        fetchOrdens();
      }
    } catch (error) {
      console.error('Erro ao criar ordem:', error);
      alert('Erro ao criar ordem de serviço');
    }
  };

  const getStatusBadge = (status) => {
    const statusConfig = {
      'aberta': { 
        gradient: 'linear-gradient(135deg, #C4450B 0%, #8E2600 100%)', 
        color: '#FFFFFF', 
        border: '#8B2800',
        icon: '🔓' 
      },
      'em_andamento': { 
        gradient: 'linear-gradient(135deg, #E3F2FD 0%, #BBDEFB 100%)', 
        color: '#0D47A1', 
        border: '#2196F3',
        icon: '⚙️' 
      },
      'aguardando_peca': { 
        gradient: 'linear-gradient(135deg, #E0E0E0 0%, #BDBDBD 100%)', 
        color: '#212121', 
        border: '#757575',
        icon: '📦' 
      },
      'concluida': { 
        gradient: 'linear-gradient(135deg, #E8F5E9 0%, #C8E6C9 100%)', 
        color: '#1B5E20', 
        border: '#4CAF50',
        icon: '✅' 
      },
      'entregue': { 
        gradient: 'linear-gradient(135deg, #F3E5F5 0%, #E1BEE7 100%)', 
        color: '#4A148C', 
        border: '#9C27B0',
        icon: '🎉' 
      }
    };
    return statusConfig[status] || statusConfig['aberta'];
  };

  const atualizarChecklistEntrada = (campo, valor) => {
    setNovaOrdem({
      ...novaOrdem,
      checklistEntrada: {
        ...novaOrdem.checklistEntrada,
        [campo]: valor
      }
    });
  };

  const atualizarChecklistSaida = (campo, valor) => {
    setNovaOrdem({
      ...novaOrdem,
      checklistSaida: {
        ...novaOrdem.checklistSaida,
        [campo]: valor
      }
    });
  };

  const emitirNFSe = async (ordemServicoId) => {
    if (!confirm('Deseja emitir NFS-e para esta ordem de serviço?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/notas-fiscais/emitir-nfse`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ ordemServicoId }),
      });

      const data = await response.json();

      if (response.ok) {
        alert(`NFS-e enviada para processamento! Status: ${data.focusResponse.status || 'processando'}`);
        fetchOrdens();
      } else {
        alert(`Erro: ${data.error}`);
      }
    } catch (error) {
      console.error('Erro ao emitir NFS-e:', error);
      alert('Erro ao emitir NFS-e');
    }
  };

  const ordensFiltradas = filtroCliente 
    ? ordens.filter(ordem => ordem.clienteId === parseInt(filtroCliente))
    : ordens;

  return (
    <div>
      <div className="page-header">
        <h1 style={{ display: 'flex', alignItems: 'center', gap: '12px' }}>
          <span style={{ fontSize: '32px' }}>🔧</span>
          Ordens de Serviço
        </h1>
        <button 
          className="btn btn-primary" 
          onClick={() => setMostrarModal(true)}
          style={{ 
            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
            border: 'none',
            padding: '12px 24px',
            fontSize: '15px',
            fontWeight: '600',
            boxShadow: '0 4px 15px rgba(102, 126, 234, 0.4)'
          }}
        >
          ✨ + Nova Ordem
        </button>
      </div>

      {filtroCliente && (
        <div style={{
          background: 'linear-gradient(135deg, #E0F2FE 0%, #BAE6FD 100%)',
          border: '2px solid #0EA5E9',
          borderRadius: '10px',
          padding: '15px 20px',
          margin: '15px 0',
          display: 'flex',
          alignItems: 'center',
          justifyContent: 'space-between'
        }}>
          <div style={{ display: 'flex', alignItems: 'center', gap: '10px' }}>
            <span style={{ fontSize: '20px' }}>🔍</span>
            <span style={{ fontWeight: '600', color: '#0C4A6E' }}>
              Filtrando por: {filtroInicial?.clienteNome || `Cliente #${filtroCliente}`}
            </span>
          </div>
          <button
            onClick={() => setFiltroCliente('')}
            style={{
              background: '#0EA5E9',
              color: 'white',
              border: 'none',
              padding: '8px 16px',
              borderRadius: '6px',
              fontWeight: '600',
              cursor: 'pointer'
            }}
          >
            ✖ Limpar Filtro
          </button>
        </div>
      )}

      <div className="card">
        <table className="table">
          <thead>
            <tr>
              <th>ID</th>
              <th>Cliente</th>
              <th>Produto</th>
              <th>Valor</th>
              <th>Status</th>
              <th>Data Entrada</th>
              <th>Ações</th>
            </tr>
          </thead>
          <tbody>
            {ordensFiltradas.map((ordem) => (
              <tr key={ordem.id}>
                <td>#{ordem.id}</td>
                <td>{ordem.clienteNome}</td>
                <td>{ordem.produtoDescricao}</td>
                <td>{formatCurrency(parseFloat(ordem.valorServico || 0))}</td>
                <td>
                  <span 
                    style={{ 
                      display: 'inline-flex',
                      alignItems: 'center',
                      gap: '6px',
                      padding: '6px 14px', 
                      borderRadius: '20px',
                      fontSize: '13px',
                      fontWeight: '700',
                      color: getStatusBadge(ordem.status).color,
                      background: getStatusBadge(ordem.status).gradient,
                      border: `2px solid ${getStatusBadge(ordem.status).border}`,
                      boxShadow: `0 2px 8px ${getStatusBadge(ordem.status).border}30`
                    }}
                  >
                    {getStatusBadge(ordem.status).icon} {ordem.status.replace(/_/g, ' ').toUpperCase()}
                  </span>
                </td>
                <td>{new Date(ordem.dataEntrada).toLocaleDateString('pt-BR')}</td>
                <td>
                  <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                    {ordem.status === 'concluida' && onNavigate && (
                      <button
                        onClick={() => {
                          if (confirm('Deseja abrir o módulo de Vendas para criar uma venda relacionada a esta OS?')) {
                            onNavigate('vendas');
                          }
                        }}
                        className="btn btn-sm btn-success"
                        style={{ 
                          padding: '5px 10px', 
                          fontSize: '13px',
                          background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                          border: 'none',
                          color: 'white'
                        }}
                      >
                        💰 Criar Venda
                      </button>
                    )}
                    <button
                      onClick={() => emitirNFSe(ordem.id)}
                      className="btn btn-sm btn-primary"
                      style={{ padding: '5px 10px', fontSize: '13px' }}
                    >
                      📄 NFS-e
                    </button>
                    {onNavigate && (
                      <button
                        onClick={() => onNavigate('clientes')}
                        className="btn btn-sm btn-secondary"
                        style={{ padding: '5px 10px', fontSize: '13px' }}
                      >
                        👤 Cliente
                      </button>
                    )}
                  </div>
                </td>
              </tr>
            ))}
          </tbody>
        </table>
      </div>

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '800px' }}>
            <div className="modal-header">
              <h2>Nova Ordem de Serviço</h2>
            </div>

            <div className="form-group">
              <label>Cliente</label>
              <select
                value={novaOrdem.clienteId}
                onChange={(e) => setNovaOrdem({ ...novaOrdem, clienteId: e.target.value })}
              >
                <option value="">Selecione um cliente</option>
                {clientes.map((cliente) => (
                  <option key={cliente.id} value={cliente.id}>
                    {cliente.nome}
                  </option>
                ))}
              </select>
            </div>

            <div className="form-group">
              <label>Descrição do Produto</label>
              <input
                type="text"
                value={novaOrdem.produtoDescricao}
                onChange={(e) => setNovaOrdem({ ...novaOrdem, produtoDescricao: e.target.value })}
                placeholder="Ex: iPhone 12 Pro Max 128GB Azul"
              />
            </div>

            <div className="form-group">
              <label>IMEI</label>
              <input
                type="text"
                value={novaOrdem.imei}
                onChange={(e) => setNovaOrdem({ ...novaOrdem, imei: e.target.value })}
              />
            </div>

            <h3 style={{ marginTop: '25px', marginBottom: '15px', borderBottom: '2px solid #3498db', paddingBottom: '10px' }}>
              ✅ Checklist de Entrada
            </h3>
            <div className="grid-2">
              {Object.keys(novaOrdem.checklistEntrada).filter(k => k !== 'observacoes_entrada').map((item) => (
                <div key={item} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={novaOrdem.checklistEntrada[item]}
                      onChange={(e) => atualizarChecklistEntrada(item, e.target.checked)}
                      style={{ marginRight: '10px' }}
                    />
                    {item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </label>
                </div>
              ))}
            </div>
            <div className="form-group">
              <label>Observações da Entrada</label>
              <textarea
                value={novaOrdem.checklistEntrada.observacoes_entrada}
                onChange={(e) => atualizarChecklistEntrada('observacoes_entrada', e.target.value)}
                rows="2"
                placeholder="Riscos, manchas, defeitos visuais, etc."
              />
            </div>

            <h3 style={{ marginTop: '25px', marginBottom: '15px', borderBottom: '2px solid #27ae60', paddingBottom: '10px' }}>
              ✅ Checklist de Saída
            </h3>
            <div className="grid-2">
              {Object.keys(novaOrdem.checklistSaida).filter(k => k !== 'observacoes_saida').map((item) => (
                <div key={item} style={{ marginBottom: '10px' }}>
                  <label style={{ display: 'flex', alignItems: 'center', cursor: 'pointer' }}>
                    <input
                      type="checkbox"
                      checked={novaOrdem.checklistSaida[item]}
                      onChange={(e) => atualizarChecklistSaida(item, e.target.checked)}
                      style={{ marginRight: '10px' }}
                    />
                    {item.replace(/_/g, ' ').replace(/\b\w/g, l => l.toUpperCase())}
                  </label>
                </div>
              ))}
            </div>
            <div className="form-group">
              <label>Observações da Saída</label>
              <textarea
                value={novaOrdem.checklistSaida.observacoes_saida}
                onChange={(e) => atualizarChecklistSaida('observacoes_saida', e.target.value)}
                rows="2"
                placeholder="Testes realizados, funcionalidades verificadas, etc."
              />
            </div>

            <div className="form-group">
              <label>Serviços a Realizar</label>
              <textarea
                value={novaOrdem.servicosDescricao}
                onChange={(e) => setNovaOrdem({ ...novaOrdem, servicosDescricao: e.target.value })}
                rows="3"
              />
            </div>

            <div className="grid-2">
              <div className="form-group">
                <label>Valor do Serviço</label>
                <input
                  type="number"
                  step="0.01"
                  value={novaOrdem.valorServico}
                  onChange={(e) => setNovaOrdem({ ...novaOrdem, valorServico: parseFloat(e.target.value) })}
                />
              </div>

              <div className="form-group">
                <label>Garantia (meses)</label>
                <input
                  type="number"
                  value={novaOrdem.garantiaMeses}
                  onChange={(e) => setNovaOrdem({ ...novaOrdem, garantiaMeses: parseInt(e.target.value) })}
                />
              </div>
            </div>

            <div className="form-group">
              <label>Condições da Garantia</label>
              <textarea
                value={novaOrdem.garantiaCondicoes}
                onChange={(e) => setNovaOrdem({ ...novaOrdem, garantiaCondicoes: e.target.value })}
                rows="2"
              />
            </div>

            <div className="modal-footer">
              <button className="btn btn-danger" onClick={() => setMostrarModal(false)}>
                Cancelar
              </button>
              <button className="btn btn-success" onClick={salvarOrdem}>
                Salvar Ordem
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
