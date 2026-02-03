import { useState, useEffect } from 'react';

export default function Campanhas({ apiUrl, token }) {
  const [campanhas, setCampanhas] = useState([]);
  const [aniversariantes, setAniversariantes] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [campanhaEmEdicao, setCampanhaEmEdicao] = useState(null);
  const [abaAtiva, setAbaAtiva] = useState('campanhas');
  const [formulario, setFormulario] = useState({
    nome: '',
    tipo: 'aniversario',
    descricao: '',
    descontoPercentual: '',
    descontoValor: '',
    cupomCodigo: '',
    dataInicio: '',
    dataFim: '',
    diasAntesAniversario: '0',
    diasDepoisAniversario: '7',
    mensagem: '',
    ativo: true
  });

  useEffect(() => {
    fetchCampanhas();
    fetchAniversariantes();
  }, []);

  const fetchCampanhas = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/campanhas`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setCampanhas(data);
      }
    } catch (error) {
      console.error('Erro ao buscar campanhas:', error);
    }
  };

  const fetchAniversariantes = async () => {
    try {
      const response = await fetch(`${apiUrl}/api/campanhas/aniversariantes/proximos?dias=30`, {
        headers: { Authorization: `Bearer ${token}` },
      });
      if (response.ok) {
        const data = await response.json();
        setAniversariantes(data);
      }
    } catch (error) {
      console.error('Erro ao buscar aniversariantes:', error);
    }
  };

  const abrirModalNovo = () => {
    setCampanhaEmEdicao(null);
    setFormulario({
      nome: '',
      tipo: 'aniversario',
      descricao: '',
      descontoPercentual: '',
      descontoValor: '',
      cupomCodigo: '',
      dataInicio: new Date().toISOString().split('T')[0],
      dataFim: '',
      diasAntesAniversario: '0',
      diasDepoisAniversario: '7',
      mensagem: '',
      ativo: true
    });
    setMostrarModal(true);
  };

  const abrirModalEdicao = (campanha) => {
    setCampanhaEmEdicao(campanha);
    setFormulario({
      nome: campanha.nome || '',
      tipo: campanha.tipo || 'aniversario',
      descricao: campanha.descricao || '',
      descontoPercentual: campanha.descontoPercentual || '',
      descontoValor: campanha.descontoValor || '',
      cupomCodigo: campanha.cupomCodigo || '',
      dataInicio: campanha.dataInicio ? new Date(campanha.dataInicio).toISOString().split('T')[0] : '',
      dataFim: campanha.dataFim ? new Date(campanha.dataFim).toISOString().split('T')[0] : '',
      diasAntesAniversario: campanha.diasAntesAniversario || '0',
      diasDepoisAniversario: campanha.diasDepoisAniversario || '7',
      mensagem: campanha.mensagem || '',
      ativo: campanha.ativo !== undefined ? campanha.ativo : true
    });
    setMostrarModal(true);
  };

  const salvarCampanha = async () => {
    if (!formulario.nome || !formulario.dataInicio || !formulario.dataFim) {
      alert('Preencha todos os campos obrigatórios');
      return;
    }

    try {
      const url = campanhaEmEdicao
        ? `${apiUrl}/api/campanhas/${campanhaEmEdicao.id}`
        : `${apiUrl}/api/campanhas`;
      
      const method = campanhaEmEdicao ? 'PUT' : 'POST';
      
      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formulario),
      });

      if (response.ok) {
        setMostrarModal(false);
        fetchCampanhas();
        alert('Campanha salva com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao salvar campanha:', error);
      alert('Erro ao salvar campanha');
    }
  };

  const excluirCampanha = async (id) => {
    if (!confirm('Deseja realmente excluir esta campanha?')) return;

    try {
      const response = await fetch(`${apiUrl}/api/campanhas/${id}`, {
        method: 'DELETE',
        headers: { Authorization: `Bearer ${token}` },
      });

      if (response.ok) {
        fetchCampanhas();
        alert('Campanha excluída com sucesso!');
      }
    } catch (error) {
      console.error('Erro ao excluir campanha:', error);
      alert('Erro ao excluir campanha');
    }
  };

  const enviarCampanha = async (campanhaId, clienteId) => {
    try {
      const response = await fetch(`${apiUrl}/api/campanhas/${campanhaId}/enviar`, {
        method: 'POST',
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify({ clienteId }),
      });

      if (response.ok) {
        alert('Campanha registrada como enviada!');
        fetchCampanhas();
      }
    } catch (error) {
      console.error('Erro ao enviar campanha:', error);
      alert('Erro ao enviar campanha');
    }
  };

  const calcularIdade = (dataNascimento) => {
    if (!dataNascimento) return null;
    const hoje = new Date();
    const dateString = dataNascimento.split('T')[0];
    const [ano, mes, dia] = dateString.split('-').map(Number);
    const nascimento = new Date(ano, mes - 1, dia);
    let idade = hoje.getFullYear() - nascimento.getFullYear();
    const mesAtual = hoje.getMonth() - nascimento.getMonth();
    if (mesAtual < 0 || (mesAtual === 0 && hoje.getDate() < nascimento.getDate())) {
      idade--;
    }
    return idade;
  };

  const formatarData = (data) => {
    if (!data) return '-';
    return new Date(data).toLocaleDateString('pt-BR');
  };

  const campanhasAtivas = campanhas.filter(c => c.ativo);
  const campanhasInativas = campanhas.filter(c => !c.ativo);

  return (
    <div style={{ padding: '20px' }}>
      <div style={{
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
        color: 'white',
        padding: '30px',
        borderRadius: '20px',
        marginBottom: '25px',
        boxShadow: '0 8px 25px rgba(102, 126, 234, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: '0 0 10px 0', fontSize: '32px', fontWeight: '700' }}>🎯 Campanhas de Marketing</h1>
          <p style={{ margin: 0, fontSize: '16px', opacity: 0.95 }}>
            Crie e gerencie campanhas promocionais e de aniversário para seus clientes
          </p>
        </div>
        <button
          onClick={abrirModalNovo}
          style={{
            background: 'rgba(255, 255, 255, 0.2)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            border: '2px solid rgba(255, 255, 255, 0.3)',
            padding: '14px 28px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 15px rgba(0, 0, 0, 0.1)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.3)';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255, 255, 255, 0.2)';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          ➕ Nova Campanha
        </button>
      </div>

      <div style={{
        display: 'flex',
        gap: '15px',
        marginBottom: '25px',
        borderBottom: '2px solid #e0e0e0',
        paddingBottom: '10px'
      }}>
        <button
          onClick={() => setAbaAtiva('campanhas')}
          style={{
            background: abaAtiva === 'campanhas' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
            color: abaAtiva === 'campanhas' ? 'white' : '#2c3e50',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
        >
          📊 Minhas Campanhas
        </button>
        <button
          onClick={() => setAbaAtiva('aniversariantes')}
          style={{
            background: abaAtiva === 'aniversariantes' ? 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)' : 'transparent',
            color: abaAtiva === 'aniversariantes' ? 'white' : '#2c3e50',
            border: 'none',
            padding: '12px 24px',
            borderRadius: '10px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s'
          }}
        >
          🎂 Aniversariantes
        </button>
      </div>

      {abaAtiva === 'campanhas' && (
        <>
          <div style={{
            background: 'white',
            borderRadius: '20px',
            padding: '25px',
            marginBottom: '25px',
            boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
          }}>
            <h3 style={{ marginTop: 0, fontSize: '20px', fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>
              ✅ Campanhas Ativas ({campanhasAtivas.length})
            </h3>
            {campanhasAtivas.length === 0 ? (
              <div style={{ textAlign: 'center', padding: '40px' }}>
                <div style={{ fontSize: '64px', marginBottom: '15px' }}>🎯</div>
                <p style={{ fontSize: '16px', color: '#7f8c8d' }}>Nenhuma campanha ativa no momento</p>
              </div>
            ) : (
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Tipo</th>
                      <th>Desconto</th>
                      <th>Período</th>
                      <th>Enviados</th>
                      <th>Utilizados</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campanhasAtivas.map((campanha) => (
                      <tr key={campanha.id}>
                        <td style={{ fontWeight: '600', color: '#2c3e50' }}>{campanha.nome}</td>
                        <td>
                          <span style={{
                            background: campanha.tipo === 'aniversario' ? '#e3f2fd' : '#f3e5f5',
                            color: campanha.tipo === 'aniversario' ? '#1976d2' : '#7b1fa2',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '14px',
                            fontWeight: '600'
                          }}>
                            {campanha.tipo === 'aniversario' ? '🎂 Aniversário' : '🎁 Promocional'}
                          </span>
                        </td>
                        <td>
                          {campanha.descontoPercentual ? `${campanha.descontoPercentual}%` : ''}
                          {campanha.descontoValor ? `R$ ${campanha.descontoValor}` : ''}
                          {!campanha.descontoPercentual && !campanha.descontoValor ? '-' : ''}
                        </td>
                        <td>{formatarData(campanha.dataInicio)} até {formatarData(campanha.dataFim)}</td>
                        <td><span style={{ color: '#667eea', fontWeight: '600' }}>{campanha.enviados || 0}</span></td>
                        <td><span style={{ color: '#11998e', fontWeight: '600' }}>{campanha.utilizados || 0}</span></td>
                        <td>
                          <button
                            onClick={() => abrirModalEdicao(campanha)}
                            style={{
                              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                              color: 'white',
                              border: 'none',
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer',
                              marginRight: '8px'
                            }}
                          >
                            ✏️ Editar
                          </button>
                          <button
                            onClick={() => excluirCampanha(campanha.id)}
                            style={{
                              background: '#ff6b6b',
                              color: 'white',
                              border: 'none',
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            🗑️ Excluir
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            )}
          </div>

          {campanhasInativas.length > 0 && (
            <div style={{
              background: 'white',
              borderRadius: '20px',
              padding: '25px',
              boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
            }}>
              <h3 style={{ marginTop: 0, fontSize: '20px', fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>
                ⏸️ Campanhas Inativas ({campanhasInativas.length})
              </h3>
              <div style={{ overflowX: 'auto' }}>
                <table className="table">
                  <thead>
                    <tr>
                      <th>Nome</th>
                      <th>Tipo</th>
                      <th>Período</th>
                      <th>Enviados</th>
                      <th>Ações</th>
                    </tr>
                  </thead>
                  <tbody>
                    {campanhasInativas.map((campanha) => (
                      <tr key={campanha.id} style={{ opacity: 0.6 }}>
                        <td style={{ fontWeight: '600', color: '#2c3e50' }}>{campanha.nome}</td>
                        <td>{campanha.tipo === 'aniversario' ? '🎂 Aniversário' : '🎁 Promocional'}</td>
                        <td>{formatarData(campanha.dataInicio)} até {formatarData(campanha.dataFim)}</td>
                        <td>{campanha.enviados || 0}</td>
                        <td>
                          <button
                            onClick={() => abrirModalEdicao(campanha)}
                            style={{
                              background: '#7f8c8d',
                              color: 'white',
                              border: 'none',
                              padding: '8px 16px',
                              borderRadius: '8px',
                              fontSize: '14px',
                              fontWeight: '600',
                              cursor: 'pointer'
                            }}
                          >
                            👁️ Ver
                          </button>
                        </td>
                      </tr>
                    ))}
                  </tbody>
                </table>
              </div>
            </div>
          )}
        </>
      )}

      {abaAtiva === 'aniversariantes' && (
        <div style={{
          background: 'white',
          borderRadius: '20px',
          padding: '25px',
          boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
        }}>
          <h3 style={{ marginTop: 0, fontSize: '20px', fontWeight: '600', color: '#2c3e50', marginBottom: '20px' }}>
            🎂 Aniversariantes dos Próximos 30 Dias
          </h3>
          {aniversariantes.length === 0 ? (
            <div style={{ textAlign: 'center', padding: '40px' }}>
              <div style={{ fontSize: '64px', marginBottom: '15px' }}>🎂</div>
              <p style={{ fontSize: '16px', color: '#7f8c8d' }}>Nenhum aniversariante nos próximos 30 dias</p>
              <p style={{ fontSize: '14px', color: '#bdc3c7' }}>Adicione a data de nascimento dos clientes para criar campanhas!</p>
            </div>
          ) : (
            <div style={{ overflowX: 'auto' }}>
              <table className="table">
                <thead>
                  <tr>
                    <th>Nome</th>
                    <th>Telefone</th>
                    <th>E-mail</th>
                    <th>Aniversário</th>
                    <th>Idade</th>
                    <th>Ações</th>
                  </tr>
                </thead>
                <tbody>
                  {aniversariantes.map((cliente) => {
                    const dateString = cliente.dataNascimento.split('T')[0];
                    const [ano, mes, dia] = dateString.split('-').map(Number);
                    const dataNasc = new Date(ano, mes - 1, dia);
                    const hoje = new Date();
                    const aniversarioEsteAno = new Date(hoje.getFullYear(), dataNasc.getMonth(), dataNasc.getDate());
                    const diasRestantes = Math.ceil((aniversarioEsteAno - hoje) / (1000 * 60 * 60 * 24));
                    const isHoje = diasRestantes === 0;

                    return (
                      <tr key={cliente.id} style={{ background: isHoje ? '#fff3e0' : 'transparent' }}>
                        <td style={{ fontWeight: '600', color: '#2c3e50' }}>
                          {cliente.nome}
                          {isHoje && <span style={{ marginLeft: '8px', fontSize: '20px' }}>🎉</span>}
                        </td>
                        <td>{cliente.telefone || '-'}</td>
                        <td>{cliente.email || '-'}</td>
                        <td>
                          {dataNasc.toLocaleDateString('pt-BR', { day: '2-digit', month: 'long' })}
                          {isHoje && (
                            <div style={{ fontSize: '12px', color: '#e67e22', fontWeight: '600', marginTop: '4px' }}>
                              🎂 Hoje!
                            </div>
                          )}
                          {!isHoje && diasRestantes > 0 && (
                            <div style={{ fontSize: '12px', color: '#7f8c8d', marginTop: '4px' }}>
                              Em {diasRestantes} dia{diasRestantes > 1 ? 's' : ''}
                            </div>
                          )}
                        </td>
                        <td>{calcularIdade(cliente.dataNascimento)} anos</td>
                        <td>
                          {campanhasAtivas.filter(c => c.tipo === 'aniversario').map(campanha => (
                            <button
                              key={campanha.id}
                              onClick={() => enviarCampanha(campanha.id, cliente.id)}
                              style={{
                                background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '8px 16px',
                                borderRadius: '8px',
                                fontSize: '14px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                marginRight: '8px',
                                marginBottom: '4px'
                              }}
                            >
                              🎁 Enviar "{campanha.nome}"
                            </button>
                          ))}
                        </td>
                      </tr>
                    );
                  })}
                </tbody>
              </table>
            </div>
          )}
        </div>
      )}

      {mostrarModal && (
        <div className="modal">
          <div className="modal-content" style={{ maxWidth: '800px', maxHeight: '90vh', overflowY: 'auto', borderRadius: '20px' }}>
            <div style={{
              background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
              color: 'white',
              padding: '25px',
              borderRadius: '20px 20px 0 0',
              marginBottom: '25px'
            }}>
              <h2 style={{ margin: 0, fontSize: '24px', fontWeight: '700' }}>
                {campanhaEmEdicao ? '✏️ Editar Campanha' : '➕ Nova Campanha'}
              </h2>
            </div>

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                Nome da Campanha *
              </label>
              <input
                type="text"
                value={formulario.nome}
                onChange={(e) => setFormulario({ ...formulario, nome: e.target.value })}
                placeholder="Ex: Promoção de Aniversário 2025"
                style={{
                  padding: '12px 15px',
                  borderRadius: '10px',
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
              />
            </div>

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                Tipo de Campanha *
              </label>
              <select
                value={formulario.tipo}
                onChange={(e) => setFormulario({ ...formulario, tipo: e.target.value })}
                style={{
                  padding: '12px 15px',
                  borderRadius: '10px',
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box'
                }}
              >
                <option value="aniversario">🎂 Aniversário</option>
                <option value="promocional">🎁 Promocional</option>
                <option value="fidelidade">💎 Fidelidade</option>
                <option value="black_friday">🛍️ Black Friday</option>
                <option value="natal">🎄 Natal</option>
              </select>
            </div>

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                Descrição
              </label>
              <textarea
                value={formulario.descricao}
                onChange={(e) => setFormulario({ ...formulario, descricao: e.target.value })}
                placeholder="Descreva a campanha..."
                rows="3"
                style={{
                  padding: '12px 15px',
                  borderRadius: '10px',
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Desconto (%)
                </label>
                <input
                  type="number"
                  value={formulario.descontoPercentual}
                  onChange={(e) => setFormulario({ ...formulario, descontoPercentual: e.target.value })}
                  placeholder="10"
                  style={{
                    padding: '12px 15px',
                    borderRadius: '10px',
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Desconto (R$)
                </label>
                <input
                  type="number"
                  value={formulario.descontoValor}
                  onChange={(e) => setFormulario({ ...formulario, descontoValor: e.target.value })}
                  placeholder="50.00"
                  step="0.01"
                  style={{
                    padding: '12px 15px',
                    borderRadius: '10px',
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Código Cupom
                </label>
                <input
                  type="text"
                  value={formulario.cupomCodigo}
                  onChange={(e) => setFormulario({ ...formulario, cupomCodigo: e.target.value })}
                  placeholder="ANIVER2025"
                  style={{
                    padding: '12px 15px',
                    borderRadius: '10px',
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    textTransform: 'uppercase'
                  }}
                />
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Data de Início *
                </label>
                <input
                  type="date"
                  value={formulario.dataInicio}
                  onChange={(e) => setFormulario({ ...formulario, dataInicio: e.target.value })}
                  style={{
                    padding: '12px 15px',
                    borderRadius: '10px',
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Data de Término *
                </label>
                <input
                  type="date"
                  value={formulario.dataFim}
                  onChange={(e) => setFormulario({ ...formulario, dataFim: e.target.value })}
                  style={{
                    padding: '12px 15px',
                    borderRadius: '10px',
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box'
                  }}
                />
              </div>
            </div>

            {formulario.tipo === 'aniversario' && (
              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px', background: '#f8f9fa', padding: '15px', borderRadius: '10px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    Dias Antes do Aniversário
                  </label>
                  <input
                    type="number"
                    value={formulario.diasAntesAniversario}
                    onChange={(e) => setFormulario({ ...formulario, diasAntesAniversario: e.target.value })}
                    min="0"
                    style={{
                      padding: '12px 15px',
                      borderRadius: '10px',
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  />
                  <small style={{ color: '#7f8c8d', fontSize: '13px' }}>Quando enviar a campanha</small>
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    Dias Válidos Após Aniversário
                  </label>
                  <input
                    type="number"
                    value={formulario.diasDepoisAniversario}
                    onChange={(e) => setFormulario({ ...formulario, diasDepoisAniversario: e.target.value })}
                    min="1"
                    style={{
                      padding: '12px 15px',
                      borderRadius: '10px',
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box'
                    }}
                  />
                  <small style={{ color: '#7f8c8d', fontSize: '13px' }}>Por quantos dias o cupom é válido</small>
                </div>
              </div>
            )}

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                Mensagem Personalizada
              </label>
              <textarea
                value={formulario.mensagem}
                onChange={(e) => setFormulario({ ...formulario, mensagem: e.target.value })}
                placeholder="Ex: Parabéns pelo seu aniversário! Aproveite 10% de desconto em toda a loja!"
                rows="3"
                style={{
                  padding: '12px 15px',
                  borderRadius: '10px',
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box',
                  fontFamily: 'inherit'
                }}
              />
            </div>

            <div className="form-group">
              <label style={{ display: 'flex', alignItems: 'center', gap: '10px', cursor: 'pointer' }}>
                <input
                  type="checkbox"
                  checked={formulario.ativo}
                  onChange={(e) => setFormulario({ ...formulario, ativo: e.target.checked })}
                  style={{ width: '20px', height: '20px', cursor: 'pointer' }}
                />
                <span style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px' }}>Campanha Ativa</span>
              </label>
            </div>

            <div style={{ display: 'flex', gap: '12px', marginTop: '25px' }}>
              <button
                onClick={salvarCampanha}
                style={{
                  flex: 1,
                  background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  boxShadow: '0 4px 15px rgba(102, 126, 234, 0.3)'
                }}
              >
                💾 Salvar Campanha
              </button>
              <button
                onClick={() => setMostrarModal(false)}
                style={{
                  background: '#e0e0e0',
                  color: '#2c3e50',
                  border: 'none',
                  padding: '14px 28px',
                  borderRadius: '12px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer'
                }}
              >
                ✖️ Cancelar
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
