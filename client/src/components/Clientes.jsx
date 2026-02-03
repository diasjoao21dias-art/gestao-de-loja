import { useState, useEffect } from 'react';

export default function Clientes({ apiUrl, token, onNavigate }) {
  const [clientes, setClientes] = useState([]);
  const [mostrarModal, setMostrarModal] = useState(false);
  const [clienteEmEdicao, setClienteEmEdicao] = useState(null);
  const [busca, setBusca] = useState('');
  const [filtroTipo, setFiltroTipo] = useState('todos');
  const [formulario, setFormulario] = useState({
    nome: '',
    cpf: '',
    cnpj: '',
    telefone: '',
    email: '',
    dataNascimento: '',
    cep: '',
    endereco: '',
    bairro: '',
    cidade: '',
    estado: ''
  });

  useEffect(() => {
    fetchClientes();
  }, []);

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

  const abrirModalNovo = () => {
    setClienteEmEdicao(null);
    setFormulario({
      nome: '',
      cpf: '',
      cnpj: '',
      telefone: '',
      email: '',
      dataNascimento: '',
      cep: '',
      endereco: '',
      bairro: '',
      cidade: '',
      estado: ''
    });
    setMostrarModal(true);
  };

  const abrirModalEdicao = (cliente) => {
    setClienteEmEdicao(cliente);
    const dataNasc = cliente.dataNascimento ? new Date(cliente.dataNascimento).toISOString().split('T')[0] : '';
    setFormulario({
      nome: cliente.nome || '',
      cpf: cliente.cpf || '',
      cnpj: cliente.cnpj || '',
      telefone: cliente.telefone || '',
      email: cliente.email || '',
      dataNascimento: dataNasc,
      cep: cliente.cep || '',
      endereco: cliente.endereco || '',
      bairro: cliente.bairro || '',
      cidade: cliente.cidade || '',
      estado: cliente.estado || ''
    });
    setMostrarModal(true);
  };

  const formatarCPF = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    return numeros.replace(/(\d{3})(\d{3})(\d{3})(\d{2})/, '$1.$2.$3-$4');
  };

  const formatarCNPJ = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    return numeros.replace(/(\d{2})(\d{3})(\d{3})(\d{4})(\d{2})/, '$1.$2.$3/$4-$5');
  };

  const formatarCEP = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    return numeros.replace(/(\d{5})(\d{3})/, '$1-$2');
  };

  const formatarTelefone = (valor) => {
    const numeros = valor.replace(/\D/g, '');
    if (numeros.length === 11) {
      return numeros.replace(/(\d{2})(\d{5})(\d{4})/, '($1) $2-$3');
    }
    return numeros.replace(/(\d{2})(\d{4})(\d{4})/, '($1) $2-$3');
  };

  const handleCampoChange = (campo, valor) => {
    let valorFormatado = valor;

    if (campo === 'cpf') {
      valorFormatado = formatarCPF(valor);
    } else if (campo === 'cnpj') {
      valorFormatado = formatarCNPJ(valor);
    } else if (campo === 'cep') {
      valorFormatado = formatarCEP(valor);
    } else if (campo === 'telefone') {
      valorFormatado = formatarTelefone(valor);
    }

    setFormulario({ ...formulario, [campo]: valorFormatado });
  };

  const buscarCEP = async () => {
    const cep = formulario.cep.replace(/\D/g, '');
    if (cep.length !== 8) {
      alert('CEP inválido');
      return;
    }

    try {
      const response = await fetch(`https://viacep.com.br/ws/${cep}/json/`);
      const data = await response.json();

      if (data.erro) {
        alert('CEP não encontrado');
        return;
      }

      setFormulario({
        ...formulario,
        endereco: data.logradouro || '',
        bairro: data.bairro || '',
        cidade: data.localidade || '',
        estado: data.uf || ''
      });
    } catch (error) {
      console.error('Erro ao buscar CEP:', error);
      alert('Erro ao buscar CEP');
    }
  };

  const validarFormulario = () => {
    if (!formulario.nome.trim()) {
      alert('Nome é obrigatório');
      return false;
    }

    if (!formulario.cpf && !formulario.cnpj) {
      alert('Informe CPF ou CNPJ');
      return false;
    }

    if (formulario.cpf && formulario.cpf.replace(/\D/g, '').length !== 11) {
      alert('CPF inválido');
      return false;
    }

    if (formulario.cnpj && formulario.cnpj.replace(/\D/g, '').length !== 14) {
      alert('CNPJ inválido');
      return false;
    }

    if (!formulario.telefone) {
      alert('Telefone é obrigatório');
      return false;
    }

    return true;
  };

  const salvarCliente = async () => {
    if (!validarFormulario()) return;

    try {
      const url = clienteEmEdicao 
        ? `${apiUrl}/api/clientes/${clienteEmEdicao.id}`
        : `${apiUrl}/api/clientes`;
      
      const method = clienteEmEdicao ? 'PUT' : 'POST';

      const response = await fetch(url, {
        method,
        headers: {
          'Content-Type': 'application/json',
          Authorization: `Bearer ${token}`,
        },
        body: JSON.stringify(formulario),
      });

      if (response.ok) {
        alert(clienteEmEdicao ? 'Cliente atualizado com sucesso!' : 'Cliente cadastrado com sucesso!');
        setMostrarModal(false);
        fetchClientes();
      } else {
        const data = await response.json();
        alert(`Erro: ${data.error || 'Erro ao salvar cliente'}`);
      }
    } catch (error) {
      console.error('Erro ao salvar cliente:', error);
      alert('Erro ao salvar cliente');
    }
  };

  const clientesFiltrados = clientes.filter(cliente => {
    const termoBusca = busca.toLowerCase();
    const matchBusca = !busca || 
      cliente.nome.toLowerCase().includes(termoBusca) ||
      (cliente.cpf && cliente.cpf.includes(termoBusca)) ||
      (cliente.cnpj && cliente.cnpj.includes(termoBusca)) ||
      (cliente.telefone && cliente.telefone.includes(termoBusca)) ||
      (cliente.email && cliente.email.toLowerCase().includes(termoBusca));

    if (filtroTipo === 'pf') return matchBusca && cliente.cpf;
    if (filtroTipo === 'pj') return matchBusca && cliente.cnpj;
    return matchBusca;
  });

  const contadores = {
    total: clientes.length,
    pf: clientes.filter(c => c.cpf && !c.cnpj).length,
    pj: clientes.filter(c => c.cnpj).length,
    comEmail: clientes.filter(c => c.email).length
  };

  return (
    <div>
      <div style={{ 
        background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
        color: 'white', 
        padding: '25px', 
        borderRadius: '20px', 
        marginBottom: '25px',
        boxShadow: '0 10px 30px rgba(102, 126, 234, 0.3)',
        display: 'flex',
        justifyContent: 'space-between',
        alignItems: 'center'
      }}>
        <div>
          <h1 style={{ margin: '0 0 8px 0', fontSize: '36px', fontWeight: '700' }}>👥 Gestão de Clientes</h1>
          <p style={{ margin: 0, opacity: 0.95, fontSize: '17px', fontWeight: '500' }}>
            Cadastro completo de clientes pessoa física e jurídica
          </p>
        </div>
        <button 
          onClick={abrirModalNovo}
          style={{
            background: 'rgba(255,255,255,0.25)',
            backdropFilter: 'blur(10px)',
            color: 'white',
            border: '2px solid rgba(255,255,255,0.4)',
            padding: '12px 30px',
            borderRadius: '12px',
            fontSize: '16px',
            fontWeight: '600',
            cursor: 'pointer',
            transition: 'all 0.3s',
            boxShadow: '0 4px 15px rgba(0,0,0,0.2)'
          }}
          onMouseOver={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.35)';
            e.target.style.transform = 'translateY(-2px)';
          }}
          onMouseOut={(e) => {
            e.target.style.background = 'rgba(255,255,255,0.25)';
            e.target.style.transform = 'translateY(0)';
          }}
        >
          + Novo Cliente
        </button>
      </div>

      <div style={{ display: 'grid', gridTemplateColumns: 'repeat(4, 1fr)', gap: '20px', marginBottom: '25px' }}>
        <div style={{ 
          background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)', 
          color: 'white', 
          padding: '25px', 
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 8px 20px rgba(102, 126, 234, 0.25)',
          transition: 'all 0.3s'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>👥</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600', opacity: 0.95 }}>Total de Clientes</h3>
          <p style={{ margin: '0', fontSize: '36px', fontWeight: '700' }}>{contadores.total}</p>
        </div>
        
        <div style={{ 
          background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)', 
          color: 'white', 
          padding: '25px', 
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 8px 20px rgba(17, 153, 142, 0.25)',
          transition: 'all 0.3s'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>👤</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600', opacity: 0.95 }}>Pessoa Física</h3>
          <p style={{ margin: '0', fontSize: '36px', fontWeight: '700' }}>{contadores.pf}</p>
        </div>
        
        <div style={{ 
          background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)', 
          color: 'white', 
          padding: '25px', 
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 8px 20px rgba(240, 147, 251, 0.25)',
          transition: 'all 0.3s'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>🏢</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600', opacity: 0.95 }}>Pessoa Jurídica</h3>
          <p style={{ margin: '0', fontSize: '36px', fontWeight: '700' }}>{contadores.pj}</p>
        </div>
        
        <div style={{ 
          background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)', 
          color: 'white', 
          padding: '25px', 
          borderRadius: '20px',
          textAlign: 'center',
          boxShadow: '0 8px 20px rgba(79, 172, 254, 0.25)',
          transition: 'all 0.3s'
        }}>
          <div style={{ fontSize: '48px', marginBottom: '10px' }}>📧</div>
          <h3 style={{ margin: '0 0 10px 0', fontSize: '16px', fontWeight: '600', opacity: 0.95 }}>Com E-mail</h3>
          <p style={{ margin: '0', fontSize: '36px', fontWeight: '700' }}>{contadores.comEmail}</p>
        </div>
      </div>

      <div style={{ 
        background: 'white',
        borderRadius: '20px',
        padding: '25px',
        marginBottom: '25px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
      }}>
        <h3 style={{ marginTop: '0', marginBottom: '20px', fontSize: '20px', fontWeight: '600', color: '#2c3e50' }}>
          🔍 Buscar e Filtrar
        </h3>
        <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '15px' }}>
          <div className="form-group">
            <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>Buscar</label>
            <input
              type="text"
              placeholder="Nome, CPF, CNPJ, telefone ou e-mail..."
              value={busca}
              onChange={(e) => setBusca(e.target.value)}
              style={{ 
                padding: '12px 15px', 
                borderRadius: '10px', 
                border: '2px solid #e0e0e0',
                fontSize: '15px',
                transition: 'all 0.3s'
              }}
            />
          </div>
          <div className="form-group">
            <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>Tipo</label>
            <select 
              value={filtroTipo} 
              onChange={(e) => setFiltroTipo(e.target.value)}
              style={{ 
                padding: '12px 15px', 
                borderRadius: '10px', 
                border: '2px solid #e0e0e0',
                fontSize: '15px',
                transition: 'all 0.3s'
              }}
            >
              <option value="todos">Todos</option>
              <option value="pf">Pessoa Física</option>
              <option value="pj">Pessoa Jurídica</option>
            </select>
          </div>
        </div>
      </div>

      <div style={{ 
        background: 'white',
        borderRadius: '20px',
        padding: '25px',
        boxShadow: '0 4px 15px rgba(0,0,0,0.08)'
      }}>
        <div style={{ marginBottom: '20px', color: '#2c3e50', fontSize: '16px', fontWeight: '600' }}>
          {clientesFiltrados.length} cliente(s) encontrado(s)
        </div>
        
        <div style={{ overflowX: 'auto' }}>
          <table className="table">
            <thead>
              <tr>
                <th>ID</th>
                <th>Nome</th>
                <th>CPF/CNPJ</th>
                <th>Telefone</th>
                <th>E-mail</th>
                <th>Cidade/UF</th>
                <th>Cadastro</th>
                <th>Ações</th>
              </tr>
            </thead>
            <tbody>
              {clientesFiltrados.length === 0 ? (
                <tr>
                  <td colSpan="8" style={{ textAlign: 'center', padding: '40px 20px' }}>
                    <div style={{ fontSize: '64px', marginBottom: '15px' }}>📋</div>
                    <div style={{ fontSize: '18px', fontWeight: '600', color: '#2c3e50', marginBottom: '8px' }}>
                      Nenhum cliente encontrado
                    </div>
                    <div style={{ fontSize: '14px', color: '#7f8c8d' }}>
                      {busca ? 'Tente ajustar os filtros de busca' : 'Clique em "Novo Cliente" para começar'}
                    </div>
                  </td>
                </tr>
              ) : (
                clientesFiltrados.map((cliente) => (
                  <tr key={cliente.id}>
                    <td><span style={{ fontWeight: '600', color: '#667eea' }}>#{cliente.id}</span></td>
                    <td style={{ fontWeight: '600', color: '#2c3e50' }}>{cliente.nome}</td>
                    <td>{cliente.cpf || cliente.cnpj || '-'}</td>
                    <td>{cliente.telefone || '-'}</td>
                    <td>{cliente.email || '-'}</td>
                    <td>{cliente.cidade && cliente.estado ? `${cliente.cidade}/${cliente.estado}` : '-'}</td>
                    <td>{new Date(cliente.criadoEm).toLocaleDateString('pt-BR')}</td>
                    <td>
                      <div style={{ display: 'flex', gap: '5px', flexWrap: 'wrap' }}>
                        <button
                          onClick={() => abrirModalEdicao(cliente)}
                          style={{
                            background: 'linear-gradient(135deg, #667eea 0%, #764ba2 100%)',
                            color: 'white',
                            border: 'none',
                            padding: '6px 12px',
                            borderRadius: '8px',
                            fontSize: '13px',
                            fontWeight: '600',
                            cursor: 'pointer',
                            boxShadow: '0 2px 8px rgba(102, 126, 234, 0.3)'
                          }}
                        >
                          ✏️ Editar
                        </button>
                        {onNavigate && (
                          <>
                            <button
                              onClick={() => onNavigate('vendas', { filtro: { clienteId: cliente.id, clienteNome: cliente.nome } })}
                              style={{
                                background: 'linear-gradient(135deg, #43e97b 0%, #38f9d7 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px rgba(67, 233, 123, 0.3)'
                              }}
                              title="Ver vendas do cliente"
                            >
                              💰 Vendas
                            </button>
                            <button
                              onClick={() => onNavigate('ordens', { filtro: { clienteId: cliente.id, clienteNome: cliente.nome } })}
                              style={{
                                background: 'linear-gradient(135deg, #fa709a 0%, #fee140 100%)',
                                color: 'white',
                                border: 'none',
                                padding: '6px 12px',
                                borderRadius: '8px',
                                fontSize: '13px',
                                fontWeight: '600',
                                cursor: 'pointer',
                                boxShadow: '0 2px 8px rgba(250, 112, 154, 0.3)'
                              }}
                              title="Ver ordens de serviço do cliente"
                            >
                              🔧 OSs
                            </button>
                          </>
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
                {clienteEmEdicao ? '✏️ Editar Cliente' : '➕ Novo Cliente'}
              </h2>
            </div>

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                Nome Completo / Razão Social *
              </label>
              <input
                type="text"
                value={formulario.nome}
                onChange={(e) => handleCampoChange('nome', e.target.value)}
                placeholder="Nome do cliente"
                style={{ 
                  padding: '12px 15px', 
                  borderRadius: '10px', 
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box',
                  transition: 'all 0.3s'
                }}
              />
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  CPF
                </label>
                <input
                  type="text"
                  value={formulario.cpf}
                  onChange={(e) => handleCampoChange('cpf', e.target.value)}
                  placeholder="000.000.000-00"
                  maxLength="14"
                  style={{ 
                    padding: '12px 15px', 
                    borderRadius: '10px', 
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                />
                <small style={{ color: '#7f8c8d', fontSize: '13px', fontWeight: '500', marginTop: '5px', display: 'block' }}>
                  Para pessoa física
                </small>
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  CNPJ
                </label>
                <input
                  type="text"
                  value={formulario.cnpj}
                  onChange={(e) => handleCampoChange('cnpj', e.target.value)}
                  placeholder="00.000.000/0000-00"
                  maxLength="18"
                  style={{ 
                    padding: '12px 15px', 
                    borderRadius: '10px', 
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                />
                <small style={{ color: '#7f8c8d', fontSize: '13px', fontWeight: '500', marginTop: '5px', display: 'block' }}>
                  Para pessoa jurídica
                </small>
              </div>
            </div>

            <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr', gap: '15px' }}>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Telefone *
                </label>
                <input
                  type="text"
                  value={formulario.telefone}
                  onChange={(e) => handleCampoChange('telefone', e.target.value)}
                  placeholder="(00) 00000-0000"
                  maxLength="15"
                  style={{ 
                    padding: '12px 15px', 
                    borderRadius: '10px', 
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                />
              </div>
              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  E-mail
                </label>
                <input
                  type="email"
                  value={formulario.email}
                  onChange={(e) => handleCampoChange('email', e.target.value)}
                  placeholder="cliente@email.com"
                  style={{ 
                    padding: '12px 15px', 
                    borderRadius: '10px', 
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                />
              </div>
            </div>

            <div className="form-group">
              <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'flex', alignItems: 'center', gap: '8px' }}>
                🎂 Data de Nascimento
              </label>
              <input
                type="date"
                value={formulario.dataNascimento}
                onChange={(e) => handleCampoChange('dataNascimento', e.target.value)}
                style={{ 
                  padding: '12px 15px', 
                  borderRadius: '10px', 
                  border: '2px solid #e0e0e0',
                  fontSize: '15px',
                  width: '100%',
                  boxSizing: 'border-box',
                  transition: 'all 0.3s'
                }}
              />
              <small style={{ color: '#7f8c8d', fontSize: '13px', fontWeight: '500', marginTop: '5px', display: 'block' }}>
                💝 Usaremos para criar campanhas especiais de aniversário!
              </small>
            </div>

            <div style={{ border: '1px solid #ddd', borderRadius: '5px', padding: '15px', marginBottom: '20px', backgroundColor: '#f9f9f9' }}>
              <h3 style={{ marginTop: '0', fontSize: '20px', fontWeight: '600', color: '#2c3e50', marginBottom: '15px' }}>📍 Endereço</h3>
              
              <div style={{ display: 'grid', gridTemplateColumns: '2fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    CEP
                  </label>
                  <input
                    type="text"
                    value={formulario.cep}
                    onChange={(e) => handleCampoChange('cep', e.target.value)}
                    placeholder="00000-000"
                    maxLength="9"
                    style={{ 
                      padding: '12px 15px', 
                      borderRadius: '10px', 
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s'
                    }}
                  />
                </div>
                <div className="form-group" style={{ display: 'flex', alignItems: 'flex-end' }}>
                  <button 
                    onClick={buscarCEP}
                    type="button"
                    style={{ 
                      width: '100%',
                      background: 'linear-gradient(135deg, #4facfe 0%, #00f2fe 100%)',
                      color: 'white',
                      border: 'none',
                      padding: '10px 20px',
                      borderRadius: '10px',
                      fontSize: '15px',
                      fontWeight: '600',
                      cursor: 'pointer',
                      transition: 'all 0.3s',
                      boxShadow: '0 4px 15px rgba(79, 172, 254, 0.3)'
                    }}
                    onMouseOver={(e) => {
                      e.target.style.transform = 'translateY(-2px)';
                      e.target.style.boxShadow = '0 6px 20px rgba(79, 172, 254, 0.4)';
                    }}
                    onMouseOut={(e) => {
                      e.target.style.transform = 'translateY(0)';
                      e.target.style.boxShadow = '0 4px 15px rgba(79, 172, 254, 0.3)';
                    }}
                  >
                    🔍 Buscar CEP
                  </button>
                </div>
              </div>

              <div className="form-group">
                <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                  Endereço
                </label>
                <input
                  type="text"
                  value={formulario.endereco}
                  onChange={(e) => handleCampoChange('endereco', e.target.value)}
                  placeholder="Rua, Avenida, Número..."
                  style={{ 
                    padding: '12px 15px', 
                    borderRadius: '10px', 
                    border: '2px solid #e0e0e0',
                    fontSize: '15px',
                    width: '100%',
                    boxSizing: 'border-box',
                    transition: 'all 0.3s'
                  }}
                />
              </div>

              <div style={{ display: 'grid', gridTemplateColumns: '1fr 1fr 1fr', gap: '10px' }}>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    Bairro
                  </label>
                  <input
                    type="text"
                    value={formulario.bairro}
                    onChange={(e) => handleCampoChange('bairro', e.target.value)}
                    placeholder="Bairro"
                    style={{ 
                      padding: '12px 15px', 
                      borderRadius: '10px', 
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s'
                    }}
                  />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    Cidade
                  </label>
                  <input
                    type="text"
                    value={formulario.cidade}
                    onChange={(e) => handleCampoChange('cidade', e.target.value)}
                    placeholder="Cidade"
                    style={{ 
                      padding: '12px 15px', 
                      borderRadius: '10px', 
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s'
                    }}
                  />
                </div>
                <div className="form-group">
                  <label style={{ fontWeight: '600', color: '#2c3e50', fontSize: '16px', marginBottom: '8px', display: 'block' }}>
                    Estado
                  </label>
                  <select
                    value={formulario.estado}
                    onChange={(e) => handleCampoChange('estado', e.target.value)}
                    style={{ 
                      padding: '12px 15px', 
                      borderRadius: '10px', 
                      border: '2px solid #e0e0e0',
                      fontSize: '15px',
                      width: '100%',
                      boxSizing: 'border-box',
                      transition: 'all 0.3s',
                      backgroundColor: 'white'
                    }}
                  >
                    <option value="">Selecione</option>
                    <option value="AC">AC</option>
                    <option value="AL">AL</option>
                    <option value="AP">AP</option>
                    <option value="AM">AM</option>
                    <option value="BA">BA</option>
                    <option value="CE">CE</option>
                    <option value="DF">DF</option>
                    <option value="ES">ES</option>
                    <option value="GO">GO</option>
                    <option value="MA">MA</option>
                    <option value="MT">MT</option>
                    <option value="MS">MS</option>
                    <option value="MG">MG</option>
                    <option value="PA">PA</option>
                    <option value="PB">PB</option>
                    <option value="PR">PR</option>
                    <option value="PE">PE</option>
                    <option value="PI">PI</option>
                    <option value="RJ">RJ</option>
                    <option value="RN">RN</option>
                    <option value="RS">RS</option>
                    <option value="RO">RO</option>
                    <option value="RR">RR</option>
                    <option value="SC">SC</option>
                    <option value="SP">SP</option>
                    <option value="SE">SE</option>
                    <option value="TO">TO</option>
                  </select>
                </div>
              </div>
            </div>

            <div style={{ display: 'flex', justifyContent: 'flex-end', gap: '15px', marginTop: '25px', padding: '20px 25px' }}>
              <button 
                onClick={() => setMostrarModal(false)}
                style={{
                  background: 'linear-gradient(135deg, #f093fb 0%, #f5576c 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 30px',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 4px 15px rgba(245, 87, 108, 0.3)'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(245, 87, 108, 0.4)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(245, 87, 108, 0.3)';
                }}
              >
                Cancelar
              </button>
              <button 
                onClick={salvarCliente}
                style={{
                  background: 'linear-gradient(135deg, #11998e 0%, #38ef7d 100%)',
                  color: 'white',
                  border: 'none',
                  padding: '12px 30px',
                  borderRadius: '10px',
                  fontSize: '16px',
                  fontWeight: '600',
                  cursor: 'pointer',
                  transition: 'all 0.3s',
                  boxShadow: '0 4px 15px rgba(56, 239, 125, 0.3)'
                }}
                onMouseOver={(e) => {
                  e.target.style.transform = 'translateY(-2px)';
                  e.target.style.boxShadow = '0 6px 20px rgba(56, 239, 125, 0.4)';
                }}
                onMouseOut={(e) => {
                  e.target.style.transform = 'translateY(0)';
                  e.target.style.boxShadow = '0 4px 15px rgba(56, 239, 125, 0.3)';
                }}
              >
                💾 {clienteEmEdicao ? 'Atualizar' : 'Cadastrar'}
              </button>
            </div>
          </div>
        </div>
      )}
    </div>
  );
}
