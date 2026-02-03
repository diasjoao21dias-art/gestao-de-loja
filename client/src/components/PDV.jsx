import { useState, useEffect } from 'react';
import { formatCurrency } from '../utils/formatters';

export default function PDV() {
  const [caixaAberto, setCaixaAberto] = useState(null);
  const [historico, setHistorico] = useState([]);
  const [modalAbrir, setModalAbrir] = useState(false);
  const [modalFechar, setModalFechar] = useState(false);
  const [modalMovimentacao, setModalMovimentacao] = useState(false);
  const [modalDetalhes, setModalDetalhes] = useState(false);
  const [caixaSelecionado, setCaixaSelecionado] = useState(null);
  const [loading, setLoading] = useState(true);

  const [dadosAbertura, setDadosAbertura] = useState({
    observacoes: ''
  });

  const [valorInicialSugerido, setValorInicialSugerido] = useState(null);
  const [ultimoCaixaInfo, setUltimoCaixaInfo] = useState(null);

  const [dadosFechamento, setDadosFechamento] = useState({
    valorFinal: '',
    observacoes: ''
  });

  const [dadosMovimentacao, setDadosMovimentacao] = useState({
    tipo: 'sangria',
    valor: '',
    descricao: ''
  });

  useEffect(() => {
    carregarDados();
  }, []);

  const carregarDados = async () => {
    try {
      const token = localStorage.getItem('token');
      
      const resCaixaAberto = await fetch('/api/pdv/caixa-aberto', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataCaixaAberto = await resCaixaAberto.json();
      setCaixaAberto(dataCaixaAberto.caixaAberto);

      const resHistorico = await fetch('/api/pdv/caixas', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const dataHistorico = await resHistorico.json();
      setHistorico(dataHistorico);

      setLoading(false);
    } catch (error) {
      console.error('Erro ao carregar dados:', error);
      setLoading(false);
    }
  };

  const buscarValorInicialSugerido = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/pdv/saldo-inicial-sugerido', {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setValorInicialSugerido(data.valorSugerido);
      setUltimoCaixaInfo(data.ultimoCaixa);
    } catch (error) {
      console.error('Erro ao buscar valor inicial sugerido:', error);
      setValorInicialSugerido('0.00');
    }
  };

  const abrirCaixa = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/pdv/abrir-caixa', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(dadosAbertura)
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || 'Erro ao abrir caixa');
        return;
      }

      alert('Caixa aberto com sucesso!');
      setModalAbrir(false);
      setDadosAbertura({ observacoes: '' });
      setValorInicialSugerido(null);
      setUltimoCaixaInfo(null);
      carregarDados();
    } catch (error) {
      console.error('Erro ao abrir caixa:', error);
      alert('Erro ao abrir caixa');
    }
  };

  const fecharCaixa = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pdv/fechar-caixa/${caixaAberto.id}`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify(dadosFechamento)
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || 'Erro ao fechar caixa');
        return;
      }

      alert('Caixa fechado com sucesso!');
      setModalFechar(false);
      setDadosFechamento({ valorFinal: '', observacoes: '' });
      carregarDados();
    } catch (error) {
      console.error('Erro ao fechar caixa:', error);
      alert('Erro ao fechar caixa');
    }
  };

  const adicionarMovimentacao = async () => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch('/api/pdv/movimentacao', {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          'Authorization': `Bearer ${token}`
        },
        body: JSON.stringify({
          caixaId: caixaAberto.id,
          ...dadosMovimentacao
        })
      });

      if (!res.ok) {
        const error = await res.json();
        alert(error.error || 'Erro ao adicionar movimentação');
        return;
      }

      alert('Movimentação adicionada com sucesso!');
      setModalMovimentacao(false);
      setDadosMovimentacao({ tipo: 'sangria', valor: '', descricao: '' });
      carregarDados();
    } catch (error) {
      console.error('Erro ao adicionar movimentação:', error);
      alert('Erro ao adicionar movimentação');
    }
  };

  const visualizarDetalhes = async (caixa) => {
    try {
      const token = localStorage.getItem('token');
      const res = await fetch(`/api/pdv/caixas/${caixa.id}`, {
        headers: { 'Authorization': `Bearer ${token}` }
      });
      const data = await res.json();
      setCaixaSelecionado(data);
      setModalDetalhes(true);
    } catch (error) {
      console.error('Erro ao buscar detalhes:', error);
      alert('Erro ao buscar detalhes do caixa');
    }
  };

  const calcularSaldoCaixa = () => {
    if (!caixaSelecionado) return 0;
    
    let saldo = parseFloat(caixaSelecionado.valorInicial || 0);
    
    caixaSelecionado.movimentacoes?.forEach(mov => {
      const valor = parseFloat(mov.valor || 0);
      if (mov.tipo === 'venda' || mov.tipo === 'suprimento') {
        saldo += valor;
      } else if (mov.tipo === 'sangria') {
        saldo -= valor;
      }
    });

    return saldo;
  };

  if (loading) {
    return <div className="loading">Carregando...</div>;
  }

  return (
    <div className="content">
      <div className="page-header">
        <h1>💰 PDV - Ponto de Venda</h1>
        <p>Controle completo de caixa, abertura, fechamento e movimentações</p>
      </div>

      {!caixaAberto ? (
        <div style={{ textAlign: 'center', padding: '60px 20px' }}>
          <div style={{ fontSize: '80px', marginBottom: '20px' }}>🔒</div>
          <h2 style={{ color: '#2c3e50', fontWeight: '600', marginBottom: '10px' }}>Nenhum Caixa Aberto</h2>
          <p style={{ color: '#34495e', fontWeight: '600', marginBottom: '30px' }}>Para começar a usar o PDV, é necessário abrir um caixa</p>
          <button 
            className="btn btn-success" 
            onClick={() => {
              buscarValorInicialSugerido();
              setModalAbrir(true);
            }}
            style={{ fontSize: '18px', padding: '15px 40px', background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' }}
          >
            🔓 Abrir Caixa
          </button>
        </div>
      ) : (
        <div>
          <div style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '25px', borderRadius: '12px', marginBottom: '25px' }}>
            <div style={{ display: 'flex', justifyContent: 'space-between', alignItems: 'center' }}>
              <div>
                <h2 style={{ margin: '0 0 10px 0', fontSize: '24px' }}>✅ Caixa Aberto</h2>
                <p style={{ margin: '0', opacity: 0.9, fontSize: '15px' }}>
                  Operador: <strong>{caixaAberto.usuario?.nome || 'Desconhecido'}</strong> | 
                  Abertura: <strong>{new Date(caixaAberto.dataAbertura).toLocaleString('pt-BR')}</strong>
                </p>
              </div>
              <div style={{ textAlign: 'right' }}>
                <div style={{ fontSize: '14px', opacity: 0.9, marginBottom: '5px' }}>Valor Inicial</div>
                <div style={{ fontSize: '32px', fontWeight: '700' }}>{formatCurrency(parseFloat(caixaAberto.valorInicial || 0))}</div>
              </div>
            </div>
          </div>

          <div style={{ display: 'grid', gridTemplateColumns: 'repeat(auto-fit, minmax(250px, 1fr))', gap: '20px', marginBottom: '30px' }}>
            <button
              className="btn"
              onClick={() => setModalMovimentacao(true)}
              style={{ padding: '20px', background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white', fontSize: '16px', fontWeight: '600', borderRadius: '10px', border: 'none' }}
            >
              💸 Sangria / Suprimento
            </button>
            <button
              className="btn"
              onClick={() => setModalFechar(true)}
              style={{ padding: '20px', background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white', fontSize: '16px', fontWeight: '600', borderRadius: '10px', border: 'none' }}
            >
              🔐 Fechar Caixa
            </button>
          </div>
        </div>
      )}

      <div style={{ background: 'white', borderRadius: '12px', padding: '20px', boxShadow: '0 2px 8px rgba(0,0,0,0.1)' }}>
        <h2 style={{ margin: '0 0 20px 0', fontSize: '20px', color: '#333' }}>📊 Histórico de Caixas</h2>
        
        {historico.length === 0 ? (
          <p style={{ textAlign: 'center', color: '#34495e', fontWeight: '600', padding: '40px 0' }}>Nenhum caixa registrado</p>
        ) : (
          <div style={{ overflowX: 'auto' }}>
            <table>
              <thead>
                <tr>
                  <th>ID</th>
                  <th>Operador</th>
                  <th>Abertura</th>
                  <th>Fechamento</th>
                  <th>Valor Inicial</th>
                  <th>Valor Final</th>
                  <th>Status</th>
                  <th>Ações</th>
                </tr>
              </thead>
              <tbody>
                {historico.map((caixa) => (
                  <tr key={caixa.id}>
                    <td>#{caixa.id}</td>
                    <td>{caixa.usuario?.nome || 'N/A'}</td>
                    <td>{new Date(caixa.dataAbertura).toLocaleString('pt-BR')}</td>
                    <td>{caixa.dataFechamento ? new Date(caixa.dataFechamento).toLocaleString('pt-BR') : '-'}</td>
                    <td>{formatCurrency(parseFloat(caixa.valorInicial || 0))}</td>
                    <td>{caixa.valorFinal ? formatCurrency(parseFloat(caixa.valorFinal)) : '-'}</td>
                    <td>
                      <span style={{
                        padding: '4px 12px',
                        borderRadius: '12px',
                        fontSize: '14px',
                        fontWeight: '600',
                        background: caixa.status === 'aberto' ? '#4CAF50' : '#999',
                        color: 'white'
                      }}>
                        {caixa.status === 'aberto' ? '🟢 ABERTO' : '🔴 FECHADO'}
                      </span>
                    </td>
                    <td>
                      <button className="btn btn-info" onClick={() => visualizarDetalhes(caixa)}>
                        👁️ Detalhes
                      </button>
                    </td>
                  </tr>
                ))}
              </tbody>
            </table>
          </div>
        )}
      </div>

      {modalAbrir && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', color: 'white', padding: '20px', borderRadius: '8px 8px 0 0' }}>
              <h2 style={{ margin: 0, fontSize: '24px' }}>🔓 Abrir Caixa</h2>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ 
                background: '#f0f9ff', 
                border: '2px solid #3b82f6', 
                borderRadius: '8px', 
                padding: '20px', 
                marginBottom: '20px' 
              }}>
                <div style={{ display: 'flex', alignItems: 'center', gap: '10px', marginBottom: '10px' }}>
                  <span style={{ fontSize: '24px' }}>💰</span>
                  <div>
                    <div style={{ fontSize: '14px', color: '#64748b', fontWeight: '600' }}>
                      Valor Inicial Automático
                    </div>
                    <div style={{ fontSize: '28px', color: '#1e40af', fontWeight: '700' }}>
                      R$ {valorInicialSugerido ? parseFloat(valorInicialSugerido).toFixed(2) : '0.00'}
                    </div>
                  </div>
                </div>
                {ultimoCaixaInfo ? (
                  <div style={{ 
                    fontSize: '13px', 
                    color: '#475569', 
                    background: 'white', 
                    padding: '10px', 
                    borderRadius: '6px',
                    marginTop: '10px'
                  }}>
                    <strong>ℹ️ Origem:</strong> Saldo final do caixa #{ultimoCaixaInfo.id}<br />
                    <strong>Fechado em:</strong> {new Date(ultimoCaixaInfo.dataFechamento).toLocaleString('pt-BR')}
                  </div>
                ) : (
                  <div style={{ fontSize: '13px', color: '#475569', marginTop: '5px' }}>
                    🆕 Primeiro caixa do sistema
                  </div>
                )}
                <div style={{ 
                  fontSize: '12px', 
                  color: '#059669', 
                  marginTop: '10px', 
                  fontWeight: '600',
                  display: 'flex',
                  alignItems: 'center',
                  gap: '5px'
                }}>
                  <span>✅</span> Este valor garante continuidade e rastreabilidade do fluxo de caixa
                </div>
              </div>

              <div className="form-group">
                <label>Observações</label>
                <textarea
                  value={dadosAbertura.observacoes}
                  onChange={(e) => setDadosAbertura({ ...dadosAbertura, observacoes: e.target.value })}
                  rows="3"
                  placeholder="Informações sobre a abertura do caixa..."
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-danger" onClick={() => setModalAbrir(false)} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button className="btn btn-success" onClick={abrirCaixa} style={{ flex: 1 }}>
                  ✓ Abrir Caixa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalFechar && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)', color: 'white', padding: '20px', borderRadius: '8px 8px 0 0' }}>
              <h2 style={{ margin: 0, fontSize: '24px' }}>🔐 Fechar Caixa</h2>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ background: '#f0f7ff', padding: '15px', borderRadius: '8px', marginBottom: '20px' }}>
                <p style={{ margin: '0 0 10px 0', fontSize: '14px', color: '#2c3e50', fontWeight: '600' }}>Valor Inicial:</p>
                <p style={{ margin: '0', fontSize: '24px', fontWeight: '700', color: '#333' }}>
                  {formatCurrency(parseFloat(caixaAberto?.valorInicial || 0))}
                </p>
              </div>

              <div className="form-group">
                <label>Valor Final (Contagem) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={dadosFechamento.valorFinal}
                  onChange={(e) => setDadosFechamento({ ...dadosFechamento, valorFinal: e.target.value })}
                  placeholder="0.00"
                  style={{ fontSize: '18px', padding: '12px' }}
                />
              </div>

              <div className="form-group">
                <label>Observações</label>
                <textarea
                  value={dadosFechamento.observacoes}
                  onChange={(e) => setDadosFechamento({ ...dadosFechamento, observacoes: e.target.value })}
                  rows="3"
                  placeholder="Informações sobre o fechamento..."
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-danger" onClick={() => setModalFechar(false)} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button className="btn btn-success" onClick={fecharCaixa} style={{ flex: 1 }}>
                  ✓ Fechar Caixa
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalMovimentacao && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '600px' }}>
            <div className="modal-header" style={{ background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', color: 'white', padding: '20px', borderRadius: '8px 8px 0 0' }}>
              <h2 style={{ margin: 0, fontSize: '24px' }}>💸 Nova Movimentação</h2>
            </div>

            <div style={{ padding: '20px' }}>
              <div className="form-group">
                <label>Tipo de Movimentação *</label>
                <select
                  value={dadosMovimentacao.tipo}
                  onChange={(e) => setDadosMovimentacao({ ...dadosMovimentacao, tipo: e.target.value })}
                  style={{ fontSize: '16px', padding: '12px' }}
                >
                  <option value="sangria">💸 Sangria (Retirada)</option>
                  <option value="suprimento">💰 Suprimento (Entrada)</option>
                </select>
              </div>

              <div className="form-group">
                <label>Valor (R$) *</label>
                <input
                  type="number"
                  step="0.01"
                  min="0"
                  value={dadosMovimentacao.valor}
                  onChange={(e) => setDadosMovimentacao({ ...dadosMovimentacao, valor: e.target.value })}
                  placeholder="0.00"
                  style={{ fontSize: '18px', padding: '12px' }}
                />
              </div>

              <div className="form-group">
                <label>Descrição *</label>
                <textarea
                  value={dadosMovimentacao.descricao}
                  onChange={(e) => setDadosMovimentacao({ ...dadosMovimentacao, descricao: e.target.value })}
                  rows="3"
                  placeholder="Motivo da movimentação..."
                  required
                />
              </div>

              <div style={{ display: 'flex', gap: '10px', marginTop: '20px' }}>
                <button className="btn btn-danger" onClick={() => setModalMovimentacao(false)} style={{ flex: 1 }}>
                  Cancelar
                </button>
                <button className="btn btn-success" onClick={adicionarMovimentacao} style={{ flex: 1 }}>
                  ✓ Registrar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}

      {modalDetalhes && caixaSelecionado && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '900px' }}>
            <div className="modal-header">
              <h2>📊 Detalhes do Caixa #{caixaSelecionado.id}</h2>
            </div>

            <div style={{ padding: '20px' }}>
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '20px', marginBottom: '20px' }}>
                <div>
                  <p><strong>Operador:</strong> {caixaSelecionado.usuario?.nome || 'N/A'}</p>
                  <p><strong>Abertura:</strong> {new Date(caixaSelecionado.dataAbertura).toLocaleString('pt-BR')}</p>
                  <p><strong>Fechamento:</strong> {caixaSelecionado.dataFechamento ? new Date(caixaSelecionado.dataFechamento).toLocaleString('pt-BR') : 'Ainda aberto'}</p>
                </div>
                <div>
                  <p><strong>Valor Inicial:</strong> {formatCurrency(parseFloat(caixaSelecionado.valorInicial || 0))}</p>
                  <p><strong>Valor Final:</strong> {caixaSelecionado.valorFinal ? formatCurrency(parseFloat(caixaSelecionado.valorFinal)) : '-'}</p>
                  <p><strong>Saldo Calculado:</strong> {formatCurrency(calcularSaldoCaixa())}</p>
                </div>
              </div>

              <h3 style={{ marginBottom: '15px' }}>💸 Movimentações</h3>
              {!caixaSelecionado.movimentacoes || caixaSelecionado.movimentacoes.length === 0 ? (
                <p style={{ color: '#34495e', fontWeight: '600', textAlign: 'center', padding: '20px' }}>Nenhuma movimentação registrada</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>Data</th>
                      <th>Tipo</th>
                      <th>Valor</th>
                      <th>Descrição</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caixaSelecionado.movimentacoes.map((mov) => (
                      <tr key={mov.id}>
                        <td>{new Date(mov.criadoEm).toLocaleString('pt-BR')}</td>
                        <td>
                          {mov.tipo === 'venda' && '💵 Venda'}
                          {mov.tipo === 'sangria' && '💸 Sangria'}
                          {mov.tipo === 'suprimento' && '💰 Suprimento'}
                        </td>
                        <td style={{ 
                          color: mov.tipo === 'sangria' ? '#f44336' : '#4CAF50',
                          fontWeight: '600'
                        }}>
                          {mov.tipo === 'sangria' ? '-' : '+'}{formatCurrency(parseFloat(mov.valor || 0))}
                        </td>
                        <td>{mov.descricao || '-'}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <h3 style={{ marginBottom: '15px', marginTop: '30px' }}>🛒 Vendas</h3>
              {!caixaSelecionado.vendas || caixaSelecionado.vendas.length === 0 ? (
                <p style={{ color: '#34495e', fontWeight: '600', textAlign: 'center', padding: '20px' }}>Nenhuma venda registrada</p>
              ) : (
                <table>
                  <thead>
                    <tr>
                      <th>ID</th>
                      <th>Cliente</th>
                      <th>Valor</th>
                      <th>Data</th>
                    </tr>
                  </thead>
                  <tbody>
                    {caixaSelecionado.vendas.map((venda) => (
                      <tr key={venda.id}>
                        <td>#{venda.id}</td>
                        <td>Cliente #{venda.clienteId}</td>
                        <td style={{ fontWeight: '600', color: '#4CAF50' }}>{formatCurrency(parseFloat(venda.valorFinal || 0))}</td>
                        <td>{new Date(venda.criadoEm).toLocaleString('pt-BR')}</td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              )}

              <div style={{ marginTop: '20px' }}>
                <button className="btn btn-secondary" onClick={() => setModalDetalhes(false)} style={{ width: '100%' }}>
                  Fechar
                </button>
              </div>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
